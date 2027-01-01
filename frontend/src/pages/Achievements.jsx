import { useAchievements } from '../api/hooks.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { Crown, Lock } from '../components/Icons.jsx';

export default function Achievements() {
  const { data: achievements, error, isPending } = useAchievements();
  if (isPending) return <p className="text-bone-500">Loading…</p>;
  if (error) return <ErrorMessage error={error} />;

  const unlockedCount = achievements.filter((a) => a.unlockedAt).length;
  return (
    <>
      <h2 className="title">
        Achievements ({unlockedCount} of {achievements.length})
      </h2>
      <ul className="stagger grid gap-3 sm:grid-cols-2">
        {achievements.map((a) => (
          <li key={a.key} className={`card ${a.unlockedAt ? 'card-glow' : ''}`}>
            <p className={`flex items-center gap-2 font-display font-semibold ${a.unlockedAt ? '' : 'text-bone-500'}`}>
              {a.unlockedAt ? <Crown className="size-6 text-blood-500" /> : <Lock />}
              {a.name}
            </p>
            <p className="text-sm text-bone-500">{a.description}</p>
            <p className="mt-2 text-xs text-bone-500">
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
