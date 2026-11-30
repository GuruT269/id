'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const sections = [
  ['dashboard', 'Home'],
  ['learners', 'My child'],
  ['activities', 'Home activities'],
  ['progress', 'Progress'],
  ['messages', 'Messages'],
  ['reports', 'Reports'],
  ['consent', 'Consent'],
  ['settings', 'Settings'],
] as const;

type Summary = {
  learner: { id: string; displayName: string };
  completedCount: number;
  practicedCount: number;
  recentSessions: Array<Record<string, unknown>>;
  observations: Array<Record<string, unknown>>;
  homeActivities: Array<Record<string, unknown>>;
  insights: Array<Record<string, unknown>>;
};

export function ParentApp({ section }: { section: string }) {
  const router = useRouter();
  const [summaries, setSummaries] = useState<Summary[]>([]);
  const [pending, setPending] = useState<Array<{ id: string; displayName: string }>>([]);
  const [notes, setNotes] = useState<Array<Record<string, unknown>>>([]);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [ai, setAi] = useState(false);
  const [homeNote, setHomeNote] = useState('');
  const [theme, setTheme] = useState<'paper' | 'dark'>('paper');

  const load = useCallback(async () => {
    const response = await fetch('/api/parent/dashboard', { cache: 'no-store' });
    const payload = await response.json();
    if (response.status === 401 || response.status === 403) { router.replace('/parent/login'); return; }
    if (!response.ok) throw new Error(payload.error || 'Could not open the family studio');
    setSummaries(payload.summaries ?? []);
    setPending(payload.pendingLearners ?? []);
    const notesResponse = await fetch('/api/parent/observations', { cache: 'no-store' });
    if (notesResponse.ok) setNotes((await notesResponse.json()).observations ?? []);
  }, [router]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load().catch((reason: Error) => setError(reason.message)); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);
  const child = summaries[0];

  async function consent(purpose: string, decision: 'GRANTED' | 'REVOKED') {
    if (!child) return;
    const response = await fetch('/api/parent/consent/purpose', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ learnerId: child.learner.id, purpose, status: decision }) });
    const payload = await response.json();
    if (!response.ok) { setError(payload.error || 'Could not update consent'); return; }
    setStatus(`${purpose.replaceAll('_', ' ')} is now ${decision.toLowerCase()}. This applies across the platform.`);
    await load();
  }

  return (
    <div className="desk" data-app="parent" data-theme={theme}>
      <aside className="desk-rail">
        <Link className="brand" href="/parent/dashboard"><span className="mark">S</span><span><b>FAMILY</b><small>Parent</small></span></Link>
        <nav aria-label="Parent">
          {sections.map(([key, label]) => <Link key={key} href={key === 'dashboard' ? '/parent/dashboard' : `/parent/${key}`} aria-current={section === key ? 'page' : undefined}>{label}</Link>)}
        </nav>
        <button className="text-btn" type="button" onClick={() => void fetch('/api/auth/logout', { method: 'POST' }).then(() => router.replace('/parent/login'))}>Sign out</button>
      </aside>
      <main className="desk-main">
        {error ? <p className="notice" role="alert">{error}</p> : null}
        {status ? <p role="status">{status}</p> : null}
        <p>You only see your linked child, and only records a teacher has approved for home.</p>
        {pending.length ? (
          <form className="sheet stack" onSubmit={(event) => { event.preventDefault(); void fetch('/api/parent/consent', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ learnerId: pending[0].id, granted: true, aiAnalysis: ai }) }).then(() => load()); }}>
            <h2>Invitation for {pending[0].displayName}</h2>
            <label><input type="checkbox" checked={ai} onChange={(event) => setAi(event.target.checked)} /> Also allow AI progress drafts for the teacher to review</label>
            <button className="primary" type="submit">Accept and link</button>
          </form>
        ) : null}
        {!child && section !== 'settings' ? <p>When a teacher links you, their invitation appears here.</p> : null}
        {child && (section === 'dashboard' || section === 'learners' || section === 'progress') ? (
          <section>
            <div className="ledger">
              <div><p>Approved milestones</p><h1>{child.learner.displayName}</h1></div>
              <div><strong>{child.completedCount}</strong><span>activities finished</span></div>
              <div><strong>{child.practicedCount}</strong><span>practice sessions</span></div>
            </div>
            <div className="timeline">{child.recentSessions.map((item) => <article key={String(item.id)}><b>{item.completed ? 'Finished' : 'Practiced'}</b><span>{String(item.activityKey)}. Time is not a score.</span></article>)}</div>
            <h2>Teacher-approved notes</h2>
            <ul>{child.insights.map((item) => <li key={String(item.id)}>Approved update from the teaching team.</li>)}{child.observations.map((item) => <li key={String(item.id)}>{String(item.body)}</li>)}</ul>
          </section>
        ) : null}
        {child && section === 'activities' ? (
          <section className="stack">
            <h1>Home activities</h1>
            <p>Safety: stop if anyone is uncomfortable. Wellbeing activities are optional and are not therapy.</p>
            <ul>{child.homeActivities.map((item) => <li key={String(item.id)}>{String(item.objective)} {item.feedback ? `· ${String(item.feedback)}` : ''}</li>)}</ul>
            <form className="form-grid" onSubmit={(event) => { event.preventDefault(); void fetch('/api/parent/observations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ learnerId: child.learner.id, body: homeNote }) }).then(() => { setHomeNote(''); return load(); }); }}>
              <label>What did you notice at home?<textarea value={homeNote} onChange={(event) => setHomeNote(event.target.value)} /></label>
              <button className="primary" type="submit">Send note to the teacher</button>
            </form>
            <h2>Your notes</h2>
            <ul>{notes.map((item) => <li key={String(item.id)}>{String(item.body)}</li>)}</ul>
          </section>
        ) : null}
        {child && section === 'messages' ? (
          <section><h1>Messages</h1><ul>{child.observations.map((item) => <li key={String(item.id)}>{String(item.body)}</li>)}</ul></section>
        ) : null}
        {child && section === 'reports' ? (
          <section><h1>Reports</h1><p><a href={`/api/reports/csv?learnerId=${child.learner.id}`}>CSV</a> · <a href={`/api/reports/pdf?learnerId=${child.learner.id}`}>PDF</a></p></section>
        ) : null}
        {child && section === 'consent' ? (
          <section className="stack">
            <h1>Consent</h1>
            <p>Revoking a permission takes effect across learner AI, camera tools, and family sharing.</p>
            {['data_sharing', 'ai_progress_analysis', 'camera_processing'].map((purpose) => (
              <div key={purpose}>
                <strong>{purpose.replaceAll('_', ' ')}</strong>
                <button type="button" onClick={() => void consent(purpose, 'GRANTED')}>Allow</button>
                <button type="button" onClick={() => void consent(purpose, 'REVOKED')}>Revoke</button>
              </div>
            ))}
            <button type="button" onClick={() => void fetch(`/api/parent/consent?learnerId=${child.learner.id}`, { method: 'DELETE' }).then(() => load())}>Revoke the family link entirely</button>
          </section>
        ) : null}
        {section === 'settings' ? (
          <section>
            <h1>Settings</h1>
            <button type="button" onClick={() => setTheme(theme === 'paper' ? 'dark' : 'paper')}>Use {theme === 'paper' ? 'dark' : 'light'} paper</button>
          </section>
        ) : null}
      </main>
    </div>
  );
}
