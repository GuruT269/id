'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

type Role = 'TEACHER' | 'PARENT';

export function RoleLogin({ role }: { role: Role }) {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [invitationCode, setInvitationCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const label = role === 'TEACHER' ? 'Teacher' : 'Parent';
  const home = role === 'TEACHER' ? '/teacher/dashboard' : '/parent/dashboard';

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const response = await fetch(mode === 'login' ? '/api/auth/login' : '/api/auth/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mode === 'login' ? { email, password } : { displayName, email, password, role, ...(role === 'TEACHER' ? { invitationCode } : {}) }),
      });
      const data = await response.json();
      if (!response.ok) { setError(data.error || 'Unable to sign in.'); return; }
      if (data.role !== role) { await fetch('/api/auth/logout', { method: 'POST' }); setError(`This is not a ${label.toLowerCase()} account.`); return; }
      router.push(home); router.refresh();
    } catch { setError('Unable to connect to SAMANVAYA.'); }
    finally { setBusy(false); }
  }

  return <main className="role-auth-page"><section className="role-auth-card">
    <Link href="/" className="muted-link">← SAMANVAYA home</Link>
    <div className="role-eyebrow">{role === 'TEACHER' ? 'EDUCATOR SPACE' : 'FAMILY SPACE'}</div>
    <h1>{mode === 'login' ? `${label} sign in` : `Create a ${label.toLowerCase()} account`}</h1>
    <p>{role === 'TEACHER' ? 'Sign in to support assigned learners, review progress and prepare learning activities.' : 'Sign in to follow approved learning milestones and activities for linked learners.'}</p>
    <form onSubmit={submit} className="role-auth-form">
      {mode === 'register' && <label>Your name<input required minLength={2} maxLength={80} value={displayName} onChange={(event) => setDisplayName(event.target.value)} autoComplete="name" /></label>}
      <label>Email<input required type="email" maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" /></label>
      <label>Password<input required type="password" minLength={mode === 'register' ? 12 : 1} maxLength={72} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></label>
      {mode === 'register' && role === 'TEACHER' && <label>Invitation code<input required value={invitationCode} onChange={(event) => setInvitationCode(event.target.value)} autoComplete="off" /></label>}
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="primary-action" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? `Sign in to ${label.toLowerCase()} space` : 'Create account'}</button>
    </form>
    <button className="text-button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
      {mode === 'login' ? role === 'TEACHER' ? 'Have an invitation? Create an account' : 'New to SAMANVAYA? Create an account' : 'Already have an account? Sign in'}
    </button>
    <p className="muted-note">{role === 'TEACHER' ? 'Teacher access is invitation controlled.' : 'A teacher must link your account to a learner before progress appears here.'}</p>
  </section></main>;
}
