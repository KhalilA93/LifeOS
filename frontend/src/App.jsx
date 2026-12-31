import { Navigate, Route, Routes } from 'react-router';
import { useMe } from './api/hooks.js';
import ErrorMessage from './components/ErrorMessage.jsx';
import Layout from './components/Layout.jsx';
import { NotificationProvider } from './components/Notifications.jsx';
import Achievements from './pages/Achievements.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Character from './pages/Character.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Quests from './pages/Quests.jsx';
import Settings from './pages/Settings.jsx';

export default function App() {
  const { data: user, error, isPending } = useMe();
  if (isPending) return <p className="p-6 text-slate-400">Loading…</p>;
  if (error) {
    return (
      <div className="p-6">
        <ErrorMessage error={error} />
      </div>
    );
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
        <Route path="/register" element={<AuthPage key="register" mode="register" />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <NotificationProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/quests" element={<Quests />} />
          <Route path="/character" element={<Character />} />
          <Route path="/achievements" element={<Achievements />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </NotificationProvider>
  );
}
