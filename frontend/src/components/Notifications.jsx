import { createContext, useCallback, useContext, useState } from 'react';

const NotifyContext = createContext(() => {});
export const useNotify = () => useContext(NotifyContext);

let nextId = 0;

/** Shows short messages that outlive the component that raised them. */
export function NotificationProvider({ children }) {
  const [items, setItems] = useState([]);
  const notify = useCallback((messages) => {
    const added = messages.map((text) => ({ id: (nextId += 1), text }));
    setItems((current) => [...current, ...added]);
    setTimeout(() => setItems((current) => current.filter((item) => !added.includes(item))), 6000);
  }, []);

  return (
    <NotifyContext.Provider value={notify}>
      {children}
      <ul aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-4 space-y-2 sm:left-auto sm:w-80">
        {items.map((item) => (
          <li key={item.id} className="toast rounded-lg border border-indigo-500 bg-slate-900 px-4 py-3 text-sm shadow-lg">
            {item.text}
          </li>
        ))}
      </ul>
    </NotifyContext.Provider>
  );
}

/** The messages for one completed quest. */
export function completionMessages({ quest, awardedXp, user, unlocked, nextDueDate }, previousLevel) {
  const messages = [`+${awardedXp} XP · ${quest.attribute}`];
  if (previousLevel && user.level > previousLevel) messages.push(`Level up! You are now level ${user.level}.`);
  for (const achievement of unlocked) {
    messages.push(`Achievement unlocked: ${achievement.name} (+${achievement.bonusXp} XP)`);
  }
  if (nextDueDate) messages.push(`Repeats: next due ${nextDueDate}`);
  return messages;
}
