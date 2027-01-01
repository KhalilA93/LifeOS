import { useEffect } from 'react';
import Embers from './Embers.jsx';

/** A full-screen moment for a new level. Closes itself, or on click or Escape. */
export default function LevelUp({ level, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3800);
    const onKey = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  // Hidden from screen readers: the level-up message is announced with the others.
  return (
    <div className="level-up" aria-hidden="true" onClick={onClose}>
      <span className="ring" />
      <Embers />
      <p className="slam font-display text-2xl tracking-[0.4em] text-bone-300 uppercase">Level up</p>
      <p className="logo slam text-[11rem] leading-none [animation-delay:0.15s]">{level}</p>
      <p className="font-display text-sm tracking-widest text-bone-500 uppercase">Click to continue</p>
    </div>
  );
}
