export default function XpBar({ label, level, xpIntoLevel, xpForNextLevel, totalXp }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-display font-semibold">{label}</span>
        <span className="font-display text-sm text-blood-300">Level {level}</span>
      </div>
      <div
        role="progressbar"
        aria-label={`${label} XP`}
        aria-valuemin={0}
        aria-valuemax={xpForNextLevel}
        aria-valuenow={xpIntoLevel}
        className="xp-track"
      >
        <div
          className="xp-fill"
          style={{ width: `${(xpIntoLevel / xpForNextLevel) * 100}%` }}
        />
      </div>
      <p className="mt-1 text-sm text-bone-500">
        {xpIntoLevel} / {xpForNextLevel} XP to next level · {totalXp} total
      </p>
    </div>
  );
}
