import { Link } from 'react-router';
import { useDashboard } from '../api/hooks.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import QuestItem from '../components/QuestItem.jsx';
import XpBar from '../components/XpBar.jsx';
import { Crown, Flame } from '../components/Icons.jsx';

export default function Dashboard() {
  const { data, error, isPending } = useDashboard();
  if (isPending) return <p className="text-bone-500">Loading…</p>;
  if (error) return <ErrorMessage error={error} />;

  const { user, attributes, dueQuests, completedToday, recentAchievements, recentActivity } = data;
  return (
    <>
      <section className="card">
        <XpBar label={user.username} {...user} />
        <p className="mt-3">
          <Flame className="mr-1 size-5 align-text-bottom text-blood-500" />
          {user.currentStreak} day streak
          <span className="text-bone-500"> · longest {user.longestStreak}</span>
        </p>
      </section>

      {recentAchievements.length > 0 && (
        <section className="card">
          <div className="flex items-center justify-between gap-3">
            <h2 className="title flex-1">Recent achievements</h2>
            <Link className="link text-base" to="/achievements">
              View all
            </Link>
          </div>
          <ul className="mt-2 flex flex-wrap gap-2">
            {recentAchievements.map((a) => (
              <li key={a.key} title={a.description} className="border border-blood-600 bg-blood-950 px-3 py-1">
                <Crown className="mr-2 size-4 align-text-bottom text-blood-300" />
                {a.name}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="title mb-2">Due today</h2>
        {dueQuests.length === 0 ? (
          <p className="text-sm text-bone-500">
            Nothing due.{' '}
            <Link className="link" to="/quests">
              Add a quest
            </Link>
          </p>
        ) : (
          <ul className="stagger space-y-2">
            {dueQuests.map((quest) => (
              <QuestItem key={quest.id} quest={quest} />
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="title mb-2">Completed today ({completedToday.length})</h2>
        <ul className="stagger space-y-2">
          {completedToday.map((quest) => (
            <QuestItem key={quest.id} quest={quest} />
          ))}
        </ul>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="card space-y-3">
          <h2 className="title">Attributes</h2>
          {attributes.map((attribute) => (
            <XpBar key={attribute.name} label={attribute.name} {...attribute} />
          ))}
        </div>
        <div className="card">
          <h2 className="title mb-2">Recent activity</h2>
          {recentActivity.length === 0 && <p className="text-sm text-bone-500">No XP earned yet.</p>}
          <ul className="stagger space-y-2 text-base">
            {recentActivity.map((entry) => (
              <li key={entry.id} className="flex justify-between gap-2">
                <span className="min-w-0 break-words">
                  {entry.title}
                  <span className="block text-xs text-bone-500">
                    {entry.attribute ?? 'Achievement'} ·{' '}
                    {new Date(entry.createdAt).toLocaleString(undefined, {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                      timeZone: user.timeZone,
                    })}
                  </span>
                </span>
                <span className="whitespace-nowrap font-display font-semibold text-blood-300">+{entry.amount} XP</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
