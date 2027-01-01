import { NavLink, Outlet, useLocation } from 'react-router';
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

  const { pathname } = useLocation();

  return (
    <div className="mx-auto max-w-4xl px-4 pb-10">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-blood-800 py-4">
        <span className="logo text-4xl">LifeOS</span>
        <nav className="flex flex-wrap items-center gap-1">
          {LINKS.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end
              className="nav-link"
            >
              {label}
            </NavLink>
          ))}
          <button type="button" className="btn-quiet ml-2" onClick={() => logout.mutate()}>
            Log out
          </button>
        </nav>
      </header>
      {/* Keyed by page, so each one animates in. */}
      <main key={pathname} className="enter space-y-4">
        <Outlet />
      </main>
    </div>
  );
}
