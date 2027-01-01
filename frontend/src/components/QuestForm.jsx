import { useState } from 'react';
import { ATTRIBUTES, XP_BY_DIFFICULTY } from '../constants.js';
import ErrorMessage from './ErrorMessage.jsx';

const EMPTY = { title: '', description: '', difficulty: 'easy', attribute: ATTRIBUTES[0], dueDate: '', recurrence: 'none' };

export default function QuestForm({ quest, onSubmit, onCancel, pending, error }) {
  const [form, setForm] = useState(() =>
    quest
      ? {
          title: quest.title,
          description: quest.description,
          difficulty: quest.difficulty,
          attribute: quest.attribute,
          dueDate: quest.dueDate ?? '',
          recurrence: quest.recurrence ?? 'none',
        }
      : EMPTY,
  );
  const field = (name) => ({
    name,
    value: form[name],
    onChange: (event) => setForm({ ...form, [name]: event.target.value }),
    className: 'input',
  });

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit({ ...form, dueDate: form.dueDate || null });
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-3">
      <h2 className="title">{quest ? 'Edit quest' : 'New quest'}</h2>
      <label className="block text-base text-bone-300">
        Title
        <input {...field('title')} required maxLength={120} />
      </label>
      <label className="block text-base text-bone-300">
        Description
        <textarea {...field('description')} maxLength={1000} rows={2} />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-base text-bone-300">
          Difficulty
          <select {...field('difficulty')}>
            {Object.entries(XP_BY_DIFFICULTY).map(([value, xp]) => (
              <option key={value} value={value}>
                {value[0].toUpperCase() + value.slice(1)} ({xp} XP)
              </option>
            ))}
          </select>
        </label>
        <label className="block text-base text-bone-300">
          Attribute
          <select {...field('attribute')}>
            {ATTRIBUTES.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label className="block text-base text-bone-300">
          Due date (optional)
          <input type="date" {...field('dueDate')} />
        </label>
        <label className="block text-base text-bone-300">
          Repeat
          <select {...field('recurrence')}>
            <option value="none">Never</option>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
          </select>
        </label>
      </div>
      <ErrorMessage error={error} />
      <div className="flex gap-2">
        <button type="submit" className="btn" disabled={pending}>
          {quest ? 'Save changes' : 'Add quest'}
        </button>
        {onCancel && (
          <button type="button" className="btn-quiet" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
