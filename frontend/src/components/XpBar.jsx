export default function XpBar({ label, level, xpIntoLevel, xpForNextLevel, totalXp }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-semibold">{label}</span>
        <span className="text-sm text-indigo-300">Level {level}</span>
      </div>
      <div
        role="progressbar"
        aria-label={`${label} XP`}
        aria-valuemin={0}
        aria-valuemax={xpForNextLevel}
        aria-valuenow={xpIntoLevel}
        className="mt-1 h-3 overflow-hidden rounded-full bg-slate-800"
      >
        <div
          className="h-full rounded-full bg-indigo-500 transition-all duration-500"
          style={{ width: `${(xpIntoLevel / xpForNextLevel) * 100}%` }}
        />
      </div>
      <p className="mt-1 text-xs text-slate-400">
        {xpIntoLevel} / {xpForNextLevel} XP to next level · {totalXp} total
      </p>
    </div>
  );
}
