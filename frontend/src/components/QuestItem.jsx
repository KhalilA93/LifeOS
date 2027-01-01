import { useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client.js';
import { useApiMutation, useMe } from '../api/hooks.js';
import ErrorMessage from './ErrorMessage.jsx';
import { completionMessages, useNotify } from './Notifications.jsx';

export default function QuestItem({ quest, onEdit }) {
  const queryClient = useQueryClient();
  const notify = useNotify();
  // Notifies from inside the request: completing a quest can remove this item from the list.
  const complete = useApiMutation(async () => {
    const previousLevel = queryClient.getQueryData(['me'])?.level;
    const result = await api(`/quests/${quest.id}/complete`, { method: 'POST' });
    const leveled = previousLevel && result.user.level > previousLevel;
    notify(completionMessages(result, previousLevel), leveled ? result.user.level : null);
    return result;
  });
  const remove = useApiMutation(() => api(`/quests/${quest.id}`, { method: 'DELETE' }));
  const done = quest.status === 'completed';
  const repeats = quest.recurrence !== 'none';
  const { data: user } = useMe();
  // A repeating quest opens on its due date, in the user's time zone.
  const locked =
    !done && repeats && quest.dueDate > new Intl.DateTimeFormat('en-CA', { timeZone: user?.timeZone }).format(new Date());

  function handleDelete() {
    if (window.confirm(`Delete "${quest.title}"?`)) remove.mutate();
  }

  return (
    <li className={`card ${quest.difficulty === 'epic' && !done ? 'card-glow' : ''}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={`font-display font-semibold break-words ${done ? 'struck text-bone-500 line-through decoration-blood-500 decoration-2' : ''}`}>{quest.title}</p>
          {quest.description && <p className="text-sm break-words text-bone-500">{quest.description}</p>}
          <p className="mt-1 text-sm text-bone-500">
            {quest.attribute} · {quest.difficulty} · {quest.xpReward} XP
            {quest.dueDate && ` · due ${quest.dueDate}`}
            {repeats && ` · repeats ${quest.recurrence}`}
          </p>
        </div>
        <div className="flex gap-2">
          {!done && (
            <button type="button" className="btn" disabled={complete.isPending || locked}
              title={locked ? `Available on ${quest.dueDate}` : undefined}
              onClick={() => complete.mutate()}>
              Complete
            </button>
          )}
          {!done && onEdit && (
            <button type="button" className="btn-quiet" onClick={() => onEdit(quest)}>
              Edit
            </button>
          )}
          {onEdit && (
            <button type="button" className="btn-quiet" disabled={remove.isPending} onClick={handleDelete}>
              Delete
            </button>
          )}
        </div>
      </div>
      <ErrorMessage error={complete.error ?? remove.error} />
    </li>
  );
}
