import { NavLink, Outlet } from 'react-router';
import { api } from '../api/client.js';
import { useSessionMutation } from '../api/hooks.js';

const LINKS = [
  ['/', 'Dashboard'],
  ['/quests', 'Quests'],
  ['/character', 'Character'],
  ['/achievements', 'Achievements'],
  ['/settings', 'Settings'],
];

export default function Layout() {
  const logout = useSessionMutation(() => api('/auth/logout', { method: 'POST' }));

  return (
    <div className="mx-auto max-w-4xl px-4 pb-10">
      <header className="flex flex-wrap items-center justify-between gap-3 py-4">
        <span className="text-xl font-bold text-indigo-400">LifeOS</span>
        <nav className="flex flex-wrap items-center gap-1">
          {LINKS.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                `rounded-lg px-3 py-1.5 text-sm ${isActive ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'}`
              }
            >
              {label}
            </NavLink>
          ))}
          <button type="button" className="btn-quiet ml-2" onClick={() => logout.mutate()}>
            Log out
          </button>
        </nav>
      </header>
      <main className="space-y-4">
        <Outlet />
      </main>
    </div>
  );
}
