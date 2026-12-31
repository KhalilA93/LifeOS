import { useState } from 'react';
import { Link } from 'react-router';
import { api } from '../api/client.js';
import { useSessionMutation } from '../api/hooks.js';
import ErrorMessage from '../components/ErrorMessage.jsx';

export default function AuthPage({ mode }) {
  const registering = mode === 'register';
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const submit = useSessionMutation((body) => api(`/auth/${mode}`, { method: 'POST', body }));
  const field = (name) => ({
    name,
    value: form[name],
    onChange: (event) => setForm({ ...form, [name]: event.target.value }),
    className: 'input',
    required: true,
  });

  function handleSubmit(event) {
    event.preventDefault();
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    submit.mutate(registering ? { ...form, timeZone } : { email: form.email, password: form.password });
  }

  return (
    <main className="mx-auto max-w-sm px-4 py-12">
      <h1 className="text-center text-3xl font-bold text-indigo-400">LifeOS</h1>
      <p className="mb-6 text-center text-sm text-slate-400">Level up your real life.</p>
      <form onSubmit={handleSubmit} className="card space-y-3">
        <h2 className="text-lg font-semibold">{registering ? 'Create account' : 'Log in'}</h2>
        {registering && (
          <label className="block text-sm">
            Username
            <input {...field('username')} minLength={2} maxLength={30} autoComplete="username" />
          </label>
        )}
        <label className="block text-sm">
          Email
          <input type="email" {...field('email')} autoComplete="email" />
        </label>
        <label className="block text-sm">
          Password
          <input
            type="password"
            {...field('password')}
            minLength={registering ? 8 : undefined}
            autoComplete={registering ? 'new-password' : 'current-password'}
          />
        </label>
        <ErrorMessage error={submit.error} />
        <button type="submit" className="btn w-full" disabled={submit.isPending}>
          {registering ? 'Create account' : 'Log in'}
        </button>
        <p className="text-center text-sm text-slate-400">
          {registering ? 'Already have an account? ' : 'New here? '}
          <Link className="text-indigo-300 underline" to={registering ? '/login' : '/register'}>
            {registering ? 'Log in' : 'Create an account'}
          </Link>
        </p>
      </form>
    </main>
  );
}
