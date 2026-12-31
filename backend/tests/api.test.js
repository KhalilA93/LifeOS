import { MongoMemoryReplSet } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import app from '../src/app.js';
import { dateInTimeZone } from '../src/game/dates.js';
import User from '../src/models/User.js';
import XPTransaction from '../src/models/XPTransaction.js';

let replSet;

beforeAll(async () => {
  // Transactions need a replica set, the same as Atlas.
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  await mongoose.connect(replSet.getUri());
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
});

beforeEach(async () => {
  await Promise.all(Object.values(mongoose.models).map((model) => model.deleteMany({})));
});

afterAll(async () => {
  await mongoose.disconnect();
  await replSet?.stop();
});

async function signUp(email = 'hero@example.com', timeZone = 'UTC') {
  const agent = request.agent(app);
  await agent
    .post('/api/auth/register')
    .send({ email, password: 'password123', username: 'Hero', timeZone })
    .expect(201);
  return agent;
}

async function addQuest(agent, overrides = {}) {
  const res = await agent
    .post('/api/quests')
    .send({ title: 'Ship it', difficulty: 'hard', attribute: 'Programming', ...overrides })
    .expect(201);
  return res.body.quest;
}

describe('authentication', () => {
  it('registers, logs out and logs back in', async () => {
    const agent = await signUp();
    await agent.get('/api/me').expect(200);
    await agent.post('/api/auth/logout').expect(204);
    await agent.get('/api/me').expect(401);
    await agent.post('/api/auth/login').send({ email: 'HERO@example.com', password: 'password123' }).expect(200);
    await agent.get('/api/me').expect(200);
  });

  it('rejects duplicate emails, wrong passwords and short passwords', async () => {
    await signUp();
    const body = { email: 'hero@example.com', password: 'password123', username: 'Two' };
    await request(app).post('/api/auth/register').send(body).expect(409);
    await request(app).post('/api/auth/login').send({ email: body.email, password: 'wrong-password' }).expect(401);
    await request(app)
      .post('/api/auth/register')
      .send({ ...body, email: 'new@example.com', password: 'short' })
      .expect(400);
  });

  it('never returns the password hash and ignores XP sent by the client', async () => {
    const agent = await signUp();
    const res = await agent.patch('/api/me').send({ totalXp: 99999, username: 'Renamed' }).expect(200);
    expect(res.body.user).toMatchObject({ username: 'Renamed', totalXp: 0 });
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it('protects quest and dashboard routes', async () => {
    await request(app).get('/api/quests').expect(401);
    await request(app).get('/api/dashboard').expect(401);
  });
});

describe('quests and XP', () => {
  it('sets the reward from the difficulty, not from the client', async () => {
    const agent = await signUp();
    const quest = await addQuest(agent, { difficulty: 'easy', xpReward: 5000 });
    expect(quest.xpReward).toBe(10);
    const res = await agent.patch(`/api/quests/${quest.id}`).send({ difficulty: 'epic' }).expect(200);
    expect(res.body.quest.xpReward).toBe(150);
  });

  it('awards XP to the player and the attribute, and levels up', async () => {
    const agent = await signUp();
    const quest = await addQuest(agent, { difficulty: 'epic' });
    const res = await agent.post(`/api/quests/${quest.id}/complete`).expect(200);
    expect(res.body.user).toMatchObject({ totalXp: 185, level: 2, xpIntoLevel: 85, currentStreak: 1 });
    expect(res.body.unlocked.map((a) => a.key)).toEqual(['first_quest', 'epic_win']);

    const { body } = await agent.get('/api/dashboard').expect(200);
    expect(body.attributes.find((a) => a.name === 'Programming')).toMatchObject({ totalXp: 150, level: 2 });
    expect(body.attributes.find((a) => a.name === 'Fitness')).toMatchObject({ totalXp: 0, level: 1 });
    expect(body.completedToday).toHaveLength(1);
    expect(body.recentActivity).toContainEqual(expect.objectContaining({ title: 'Ship it', amount: 150 }));
    expect(body.recentAchievements).toHaveLength(2);
  });

  it('rewards only once when completion requests race', async () => {
    const agent = await signUp();
    const quest = await addQuest(agent);
    const results = await Promise.all(
      [1, 2, 3].map(() => agent.post(`/api/quests/${quest.id}/complete`)),
    );
    expect(results.map((r) => r.status).sort()).toEqual([200, 409, 409]);
    expect(await XPTransaction.countDocuments({ type: 'quest_completion' })).toBe(1);
    expect(await XPTransaction.countDocuments({ type: 'achievement_bonus' })).toBe(1);
    const me = await agent.get('/api/me');
    expect(me.body.user.totalXp).toBe(70);
  });

  it('locks completed quests and keeps XP after deletion', async () => {
    const agent = await signUp();
    const quest = await addQuest(agent);
    await agent.post(`/api/quests/${quest.id}/complete`).expect(200);
    await agent.patch(`/api/quests/${quest.id}`).send({ title: 'Changed' }).expect(409);
    await agent.delete(`/api/quests/${quest.id}`).expect(204);
    expect((await agent.get('/api/me')).body.user.totalXp).toBe(70);
    expect(await XPTransaction.countDocuments()).toBe(2);
  });

  it('keeps users away from each other’s quests', async () => {
    const owner = await signUp();
    const other = await signUp('other@example.com');
    const quest = await addQuest(owner);
    await other.patch(`/api/quests/${quest.id}`).send({ title: 'Mine now' }).expect(404);
    await other.post(`/api/quests/${quest.id}/complete`).expect(404);
    await other.delete(`/api/quests/${quest.id}`).expect(404);
    expect((await other.get('/api/quests')).body.quests).toEqual([]);
  });

  it('validates input and ids', async () => {
    const agent = await signUp();
    await agent.post('/api/quests').send({ title: '', difficulty: 'hard', attribute: 'Focus' }).expect(400);
    await agent.post('/api/quests').send({ title: 'x', difficulty: 'mythic', attribute: 'Focus' }).expect(400);
    await agent.post('/api/quests/not-an-id/complete').expect(404);
  });

  it('lists due quests by the user’s own date', async () => {
    const timeZone = 'Pacific/Kiritimati'; // UTC+14, often a day ahead of the server
    const agent = await signUp('far@example.com', timeZone);
    const today = dateInTimeZone(new Date(), timeZone);
    await addQuest(agent, { title: 'Due today', dueDate: today });
    await addQuest(agent, { title: 'Far future', dueDate: '2999-01-01' });
    await addQuest(agent, { title: 'No date' });

    const { body } = await agent.get('/api/dashboard').expect(200);
    expect(body.today).toBe(today);
    expect(body.dueQuests.map((q) => q.title)).toEqual(['Due today']);
  });
});

describe('streaks and achievements', () => {
  const complete = (agent, quest) => agent.post(`/api/quests/${quest.id}/complete`).expect(200);

  it('counts a day once, then grows on the next day', async () => {
    const agent = await signUp();
    await complete(agent, await addQuest(agent));
    const second = await complete(agent, await addQuest(agent));
    expect(second.body.user.currentStreak).toBe(1);
    expect(second.body.unlocked).toEqual([]);

    const yesterday = dateInTimeZone(new Date(Date.now() - 86_400_000), 'UTC');
    await User.updateOne({}, { lastActiveDate: yesterday, currentStreak: 2, longestStreak: 2 });
    const third = await complete(agent, await addQuest(agent));
    expect(third.body.user).toMatchObject({ currentStreak: 3, longestStreak: 3 });
    expect(third.body.unlocked.map((a) => a.key)).toContain('streak_3');
  });

  it('shows a lapsed streak as zero and keeps the longest', async () => {
    const agent = await signUp();
    await User.updateOne({}, { lastActiveDate: '2000-01-01', currentStreak: 5, longestStreak: 9 });
    const { body } = await agent.get('/api/me').expect(200);
    expect(body.user).toMatchObject({ currentStreak: 0, longestStreak: 9 });
  });

  it('lists progress for locked and unlocked achievements', async () => {
    const agent = await signUp();
    await complete(agent, await addQuest(agent));
    const { body } = await agent.get('/api/achievements').expect(200);
    const byKey = Object.fromEntries(body.achievements.map((a) => [a.key, a]));
    expect(byKey.first_quest.unlockedAt).toBeTruthy();
    expect(byKey.ten_quests).toMatchObject({ progress: 1, target: 10, unlockedAt: null });
  });

  it('pays each bonus once when different quests finish together', async () => {
    const agent = await signUp();
    const quests = [await addQuest(agent), await addQuest(agent)];
    await Promise.all(quests.map((quest) => complete(agent, quest)));
    expect(await XPTransaction.countDocuments({ type: 'achievement_bonus' })).toBe(1);
    expect((await agent.get('/api/me')).body.user.totalXp).toBe(130);
  });
});

describe('recurring quests', () => {
  const today = () => dateInTimeZone(new Date(), 'UTC');
  const tomorrow = () => dateInTimeZone(new Date(Date.now() + 86_400_000), 'UTC');

  it('starts today and creates one next occurrence', async () => {
    const agent = await signUp();
    const quest = await addQuest(agent, { recurrence: 'daily' });
    expect(quest.dueDate).toBe(today());

    const results = await Promise.all([1, 2].map(() => agent.post(`/api/quests/${quest.id}/complete`)));
    expect(results.map((r) => r.status).sort()).toEqual([200, 409]);

    const { body } = await agent.get('/api/quests?status=active');
    expect(body.quests).toHaveLength(1);
    expect(body.quests[0]).toMatchObject({ title: 'Ship it', recurrence: 'daily', dueDate: tomorrow() });
  });

  it('cannot be completed early, and nothing is awarded', async () => {
    const agent = await signUp();
    const quest = await addQuest(agent, { recurrence: 'weekly', dueDate: tomorrow() });
    await agent.post(`/api/quests/${quest.id}/complete`).expect(409);
    expect(await XPTransaction.countDocuments()).toBe(0);
    const { body } = await agent.get('/api/quests');
    expect(body.quests).toEqual([expect.objectContaining({ status: 'active' })]);
  });

  it('gets a start date when an existing quest is made repeating', async () => {
    const agent = await signUp();
    const quest = await addQuest(agent);
    const { body } = await agent.patch(`/api/quests/${quest.id}`).send({ recurrence: 'daily' }).expect(200);
    expect(body.quest.dueDate).toBe(today());
  });
});
