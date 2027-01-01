import { useState } from 'react';
import { api } from '../api/client.js';
import { useApiMutation, useQuests } from '../api/hooks.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import QuestForm from '../components/QuestForm.jsx';
import QuestItem from '../components/QuestItem.jsx';
import { ATTRIBUTES } from '../constants.js';

export default function Quests() {
  const [filters, setFilters] = useState({ status: 'active', attribute: '' });
  const [editing, setEditing] = useState(null);
  const [formVersion, setFormVersion] = useState(0);
  const { data: quests, error, isPending } = useQuests(filters);
  const save = useApiMutation((body) =>
    editing
      ? api(`/quests/${editing.id}`, { method: 'PATCH', body })
      : api('/quests', { method: 'POST', body }),
  );

  function resetForm() {
    save.reset();
    setEditing(null);
    setFormVersion((version) => version + 1); // remounts the form with fresh fields
  }

  function startEditing(quest) {
    save.reset();
    setEditing(quest);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <>
      <QuestForm
        key={editing?.id ?? `new-${formVersion}`}
        quest={editing}
        onSubmit={(body) => save.mutate(body, { onSuccess: resetForm })}
        onCancel={editing ? resetForm : undefined}
        pending={save.isPending}
        error={save.error}
      />

      <div className="flex flex-wrap gap-3">
        <label className="text-base text-bone-300">
          Status
          <select
            className="input"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="">All</option>
          </select>
        </label>
        <label className="text-base text-bone-300">
          Attribute
          <select
            className="input"
            value={filters.attribute}
            onChange={(e) => setFilters({ ...filters, attribute: e.target.value })}
          >
            <option value="">All</option>
            {ATTRIBUTES.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      </div>

      {isPending && <p className="text-bone-500">Loading…</p>}
      <ErrorMessage error={error} />
      {quests?.length === 0 && <p className="text-sm text-bone-500">No quests here yet.</p>}
      <ul className="stagger space-y-2">
        {quests?.map((quest) => (
          <QuestItem key={quest.id} quest={quest} onEdit={startEditing} />
        ))}
      </ul>
    </>
  );
}
