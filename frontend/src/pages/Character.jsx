import { useDashboard } from '../api/hooks.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import XpBar from '../components/XpBar.jsx';

export default function Character() {
  const { data, error, isPending } = useDashboard();
  if (isPending) return <p className="text-bone-500">Loading…</p>;
  if (error) return <ErrorMessage error={error} />;

  return (
    <>
      <section className="card card-glow">
        <XpBar label={data.user.username} {...data.user} />
      </section>
      <section className="stagger grid gap-4 sm:grid-cols-2">
        {data.attributes.map((attribute) => (
          <div key={attribute.name} className="card">
            <XpBar label={attribute.name} {...attribute} />
          </div>
        ))}
      </section>
      <p className="text-sm text-bone-500">
        Levels show XP earned from quests. They are not a measure of skill proficiency.
      </p>
    </>
  );
}
