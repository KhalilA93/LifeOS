import { useState } from 'react';
import { api } from '../api/client.js';
import { useApiMutation, useMe } from '../api/hooks.js';
import ErrorMessage from '../components/ErrorMessage.jsx';

export default function Settings() {
  const { data: user } = useMe();
  const [form, setForm] = useState({ username: user.username, timeZone: user.timeZone });
  const save = useApiMutation((body) => api('/me', { method: 'PATCH', body }));
  // The saved zone may be an alias (such as UTC) that the browser does not list.
  const zones = [...new Set([user.timeZone, ...Intl.supportedValuesOf('timeZone')])];

  function handleSubmit(event) {
    event.preventDefault();
    save.mutate(form);
  }

  return (
    <form onSubmit={handleSubmit} className="card max-w-md space-y-3">
      <h2 className="title">Settings</h2>
      <label className="block text-base text-bone-300">
        Username
        <input
          className="input"
          required
          minLength={2}
          maxLength={30}
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
        />
      </label>
      <label className="block text-base text-bone-300">
        Time zone
        <select className="input" value={form.timeZone} onChange={(e) => setForm({ ...form, timeZone: e.target.value })}>
          {zones.map((zone) => (
            <option key={zone}>{zone}</option>
          ))}
        </select>
      </label>
      <ErrorMessage error={save.error} />
      {save.isSuccess && <p className="text-blood-300">Saved.</p>}
      <button type="submit" className="btn" disabled={save.isPending}>
        Save
      </button>
    </form>
  );
}
