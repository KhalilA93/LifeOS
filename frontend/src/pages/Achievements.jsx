import { useAchievements } from '../api/hooks.js';
import ErrorMessage from '../components/ErrorMessage.jsx';

export default function Achievements() {
  const { data: achievements, error, isPending } = useAchievements();
  if (isPending) return <p className="text-slate-400">Loading…</p>;
  if (error) return <ErrorMessage error={error} />;

  const unlockedCount = achievements.filter((a) => a.unlockedAt).length;
  return (
    <>
      <h2 className="text-lg font-semibold">
        Achievements ({unlockedCount} of {achievements.length})
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {achievements.map((a) => (
          <li key={a.key} className={`card ${a.unlockedAt ? 'border-indigo-500' : ''}`}>
            <p className="font-semibold">
              {a.unlockedAt ? '🏆' : '🔒'} {a.name}
            </p>
            <p className="text-sm text-slate-400">{a.description}</p>
            <p className="mt-2 text-xs text-slate-400">
              {a.unlockedAt
                ? `Unlocked ${new Date(a.unlockedAt).toLocaleDateString()}`
                : `${a.progress} / ${a.target}`}{' '}
              · +{a.bonusXp} XP
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
