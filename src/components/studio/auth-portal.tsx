'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Luma } from '@/components/orbit/mascot';

type Role = 'LEARNER' | 'TEACHER' | 'PARENT';

const copy = {
  LEARNER: { title: 'Welcome back, explorer', text: 'If your teacher made your account, sign in with it. You can also create one and ask them to link it.' },
  TEACHER: { title: 'Teacher studio', text: 'Invite-only registration. Your studio shows evidence, not rankings.' },
  PARENT: { title: 'Family studio', text: 'Sign in to see approved progress for your own child, and to manage consent.' },
};

export function AuthPortal({ role }: { role: Role }) {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [invitationCode, setInvitationCode] = useState('');
  const [ageBand, setAgeBand] = useState('adventure');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const path = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
    const response = await fetch(path, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(mode === 'login' ? { email, password } : { displayName, email, password, role, invitationCode, ageBand }),
    });
    const payload = await response.json();
    setBusy(false);
    if (!response.ok) { setError(payload.error || 'Could not continue.'); return; }
    const next = payload.role === 'TEACHER' ? '/teacher/dashboard' : payload.role === 'PARENT' ? '/parent/dashboard' : '/learner';
    router.replace(next);
  }

  return (
    <main className="portal" data-app={role.toLowerCase()}>
      <section className="portal-copy">
        <Link href="/">SAMANVAYA</Link>
        <h1>{copy[role].title}</h1>
        <p>{copy[role].text}</p>
        {role === 'LEARNER' ? <Luma greeting="Hi" /> : null}
      </section>
      <form className="portal-card stack" onSubmit={(event) => void submit(event)}>
        <div>
          <button type="button" onClick={() => setMode('login')} aria-pressed={mode === 'login'}>Sign in</button>
          <button type="button" onClick={() => setMode('register')} aria-pressed={mode === 'register'}>Create account</button>
        </div>
        {mode === 'register' ? <label>Name<input value={displayName} required minLength={2} onChange={(event) => setDisplayName(event.target.value)} /></label> : null}
        <label>Email<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label>Password<input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={mode === 'register' ? 12 : 1} value={password} onChange={(event) => setPassword(event.target.value)} /></label>
        {mode === 'register' && role === 'TEACHER' ? <label>Invitation code<input value={invitationCode} onChange={(event) => setInvitationCode(event.target.value)} /></label> : null}
        {mode === 'register' && role === 'LEARNER' ? <label>Presentation style<select value={ageBand} onChange={(event) => setAgeBand(event.target.value)}><option value="early">Early Discovery</option><option value="adventure">Adventure Explorer</option><option value="creative">Creative Explorer</option><option value="independent">Independent Explorer</option></select></label> : null}
        {error ? <p className="notice" role="alert">{error}</p> : null}
        <button className="primary" disabled={busy} type="submit">{busy ? 'Working…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
      </form>
    </main>
  );
}
