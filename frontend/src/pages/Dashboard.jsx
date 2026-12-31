import { Link } from 'react-router';
import { useDashboard } from '../api/hooks.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import QuestItem from '../components/QuestItem.jsx';
import XpBar from '../components/XpBar.jsx';

export default function Dashboard() {
  const { data, error, isPending } = useDashboard();
  if (isPending) return <p className="text-slate-400">Loading…</p>;
  if (error) return <ErrorMessage error={error} />;

  const { user, attributes, dueQuests, completedToday, recentAchievements, recentActivity } = data;
  return (
    <>
      <section className="card">
        <XpBar label={user.username} {...user} />
        <p className="mt-3 text-sm">
          🔥 {user.currentStreak} day streak
          <span className="text-slate-400"> · longest {user.longestStreak}</span>
        </p>
      </section>

      {recentAchievements.length > 0 && (
        <section className="card">
          <div className="flex items-baseline justify-between">
            <h2 className="text-lg font-semibold">Recent achievements</h2>
            <Link className="text-sm text-indigo-300 underline" to="/achievements">
              View all
            </Link>
          </div>
          <ul className="mt-2 flex flex-wrap gap-2 text-sm">
            {recentAchievements.map((a) => (
              <li key={a.key} title={a.description} className="rounded-lg border border-indigo-500 px-3 py-1">
                🏆 {a.name}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="mb-2 text-lg font-semibold">Due today</h2>
        {dueQuests.length === 0 ? (
          <p className="text-sm text-slate-400">
            Nothing due.{' '}
            <Link className="text-indigo-300 underline" to="/quests">
              Add a quest
            </Link>
          </p>
        ) : (
          <ul className="space-y-2">
            {dueQuests.map((quest) => (
              <QuestItem key={quest.id} quest={quest} />
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-2 text-lg font-semibold">Completed today ({completedToday.length})</h2>
        <ul className="space-y-2">
          {completedToday.map((quest) => (
            <QuestItem key={quest.id} quest={quest} />
          ))}
        </ul>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="card space-y-3">
          <h2 className="text-lg font-semibold">Attributes</h2>
          {attributes.map((attribute) => (
            <XpBar key={attribute.name} label={attribute.name} {...attribute} />
          ))}
        </div>
        <div className="card">
          <h2 className="mb-2 text-lg font-semibold">Recent activity</h2>
          {recentActivity.length === 0 && <p className="text-sm text-slate-400">No XP earned yet.</p>}
          <ul className="space-y-2 text-sm">
            {recentActivity.map((entry) => (
              <li key={entry.id} className="flex justify-between gap-2">
                <span className="min-w-0 break-words">
                  {entry.title}
                  <span className="block text-xs text-slate-400">
                    {entry.attribute ?? 'Achievement'} ·{' '}
                    {new Date(entry.createdAt).toLocaleString(undefined, {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                      timeZone: user.timeZone,
                    })}
                  </span>
                </span>
                <span className="whitespace-nowrap text-emerald-400">+{entry.amount} XP</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
