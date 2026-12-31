# LifeOS

Turn real tasks into quests, earn XP and level up your character.

## Setup

Requires Node 22.12 or newer and a MongoDB Atlas cluster (the free tier works).

1. `npm run install-all`
2. In Atlas, create a cluster and a database user, and allow your IP address under Network Access.
3. Put the connection string in `backend/.env` as `MONGODB_URI`, with `LifeOS` as the database name:
   `mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/LifeOS?retryWrites=true&w=majority`
   Database names are case sensitive: match an existing one exactly.
   If there is no `backend/.env`, copy `backend/.env.example` and set `JWT_SECRET` too.
4. `npm run dev`, then open http://localhost:5173

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | API on port 5000 and web app on port 5173 |
| `npm test` | Backend and frontend tests. No Atlas needed; the first run downloads a temporary MongoDB. |
| `npm run build` | Production build of the frontend |

## Game rules

| Difficulty | XP |
|---|---|
| Easy | 10 |
| Medium | 25 |
| Hard | 60 |
| Epic | 150 |

Going from level L to L+1 costs 100 × L XP. Each quest awards its XP to the player and to one attribute.

A quest can repeat daily or weekly. Completing it creates the next one, and it cannot be completed before its due date. Missed days do not pile up, and deleting the open quest ends the series.

A streak counts consecutive days with at least one completed quest, using your time zone. Achievements pay bonus XP to the player, not to an attribute; they are defined in `backend/src/game/achievements.js`.

## Status

Working: accounts, quests with optional due dates and daily or weekly repeats, XP and levels, five attributes, XP history, dashboard, settings, daily streaks, achievements with unlock notifications.

Not built yet: richer level-up animations, deployment.
