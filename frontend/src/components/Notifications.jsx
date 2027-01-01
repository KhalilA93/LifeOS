import { createContext, useCallback, useContext, useState } from 'react';
import { Crown } from './Icons.jsx';
import LevelUp from './LevelUp.jsx';

const NotifyContext = createContext(() => {});
export const useNotify = () => useContext(NotifyContext);

let nextId = 0;

/** Shows short messages that outlive the component that raised them. */
export function NotificationProvider({ children }) {
  const [items, setItems] = useState([]);
  const [level, setLevel] = useState(null);
  const [flash, setFlash] = useState(0);
  const closeLevelUp = useCallback(() => setLevel(null), []);
  const notify = useCallback((messages, newLevel) => {
    if (newLevel) setLevel(newLevel);
    setFlash((count) => count + 1);
    const added = messages.map((text) => ({ id: (nextId += 1), text }));
    setItems((current) => [...current, ...added]);
    setTimeout(() => setItems((current) => current.filter((item) => !added.includes(item))), 6000);
  }, []);

  return (
    <NotifyContext.Provider value={notify}>
      {children}
      {/* A new key replays the animation on each completion. */}
      {flash > 0 && <div key={flash} className="blood-flash" aria-hidden="true" />}
      {level && <LevelUp level={level} onClose={closeLevelUp} />}
      <ul aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] space-y-2 sm:left-auto sm:w-96">
        {items.map((item) => {
          const rare = /^(Achievement|Level up)/.test(item.text);
          return (
            <li key={item.id} className={`toast ${rare ? 'toast-rare' : ''}`}>
              {rare && <Crown className="mr-2 size-5 align-text-bottom text-blood-300" />}
              {item.text}
            </li>
          );
        })}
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
