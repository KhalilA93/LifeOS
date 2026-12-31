import { useDashboard } from '../api/hooks.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import XpBar from '../components/XpBar.jsx';

export default function Character() {
  const { data, error, isPending } = useDashboard();
  if (isPending) return <p className="text-slate-400">Loading…</p>;
  if (error) return <ErrorMessage error={error} />;

  return (
    <>
      <section className="card">
        <XpBar label={data.user.username} {...data.user} />
      </section>
      <section className="grid gap-4 sm:grid-cols-2">
        {data.attributes.map((attribute) => (
          <div key={attribute.name} className="card">
            <XpBar label={attribute.name} {...attribute} />
          </div>
        ))}
      </section>
      <p className="text-xs text-slate-500">
        Levels show XP earned from quests. They are not a measure of skill proficiency.
      </p>
    </>
  );
}
