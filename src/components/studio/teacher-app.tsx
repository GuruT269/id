'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { worlds, roadmapStages, libraryCatalog } from '@/lib/platform/curriculum';
import { ActivityStage } from '@/components/orbit/activity-stage';
import type { ActivitySpec } from '@/lib/platform/curriculum';

const sections = [
  ['overview', 'Overview'],
  ['learners', 'Learners'],
  ['evidence', 'Evidence'],
  ['roadmaps', 'Roadmaps'],
  ['library', 'Library'],
  ['studio', 'Creation studio'],
  ['assignments', 'Assignments'],
  ['outcomes', 'Outcomes'],
  ['recommendations', 'Recommendations'],
  ['analytics', 'Analytics'],
  ['copilot', 'Copilot'],
  ['knowledge', 'Knowledge'],
  ['agents', 'Agents'],
  ['gestures', 'Gestures'],
  ['wellbeing', 'Wellbeing'],
  ['planner', 'Planner'],
  ['messages', 'Families'],
  ['reports', 'Reports'],
  ['notifications', 'Notifications'],
  ['settings', 'Settings'],
] as const;

type Dashboard = {
  learners: Array<{ id: string; displayName: string; email: string }>;
  summary?: Record<string, number>;
  sessions?: Array<Record<string, unknown>>;
  assignments?: Array<Record<string, unknown>>;
  observations?: Array<Record<string, unknown>>;
  draftInsights?: Array<Record<string, unknown>>;
};

export function TeacherApp({ section, focusLearner }: { section: string; focusLearner?: string }) {
  const router = useRouter();
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [learnerId, setLearnerId] = useState(focusLearner ?? '');
  const [email, setEmail] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [activityKey, setActivityKey] = useState('picture-match');
  const [objective, setObjective] = useState('Match a familiar picture to its word.');
  const [note, setNote] = useState('');
  const [goal, setGoal] = useState('A short story about asking for help');
  const [draft, setDraft] = useState<Record<string, unknown> | null>(null);
  const [answer, setAnswer] = useState('');
  const [question, setQuestion] = useState('How should I support the next practice?');
  const [extra, setExtra] = useState<Record<string, unknown>>({});
  const [theme, setTheme] = useState<'paper' | 'dark'>('paper');
  const [aiWarning, setAiWarning] = useState('Checking whether live AI is configured…');

  const load = useCallback(async () => {
    const response = await fetch('/api/teacher/dashboard', { cache: 'no-store' });
    const payload = await response.json();
    if (response.status === 401 || response.status === 403) { router.replace('/teacher/login'); return; }
    if (!response.ok) throw new Error(payload.error || 'Dashboard unavailable');
    setData(payload);
    setLearnerId((current) => current || payload.learners?.[0]?.id || '');
  }, [router]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load().catch((reason: Error) => setError(reason.message)); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);
  useEffect(() => {
    void fetch('/api/ai/agent', { cache: 'no-store' }).then(async (response) => {
      if (!response.ok) return;
      const payload = await response.json();
      setAiWarning(payload.config?.warning || `Live model ${payload.config?.model} is configured. Learner-data calls still need consent and the feature flag.`);
    }).catch(() => setAiWarning('Live inference status could not be checked.'));
  }, []);

  async function post(path: string, body: unknown) {
    setError('');
    const response = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || 'Could not save');
    setStatus('Saved.');
    await load();
    return payload;
  }

  const learners = data?.learners ?? [];
  const selected = learners.find((learner) => learner.id === learnerId) ?? learners[0];
  const sessions = (data?.sessions ?? []).filter((item) => !selected || item.learnerId === selected.id || section === 'overview');
  const chart = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of data?.sessions ?? []) counts.set(String(item.category), (counts.get(String(item.category)) ?? 0) + 1);
    return [...counts.entries()].map(([name, practiced]) => ({ name, practiced }));
  }, [data]);

  async function loadExtra(path: string, key: string) {
    const response = await fetch(path, { cache: 'no-store' });
    if (response.ok) {
      const payload: unknown = await response.json();
      setExtra((current) => ({ ...current, [key]: payload }));
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (section === 'wellbeing') void loadExtra('/api/teacher/wellbeing', 'wellbeing');
      if (section === 'gestures') void loadExtra('/api/teacher/gestures', 'gestures');
      if (section === 'planner') void loadExtra('/api/teacher/plans', 'plans');
      if (section === 'knowledge' || section === 'agents') void loadExtra('/api/ai/eval', 'eval');
      if (section === 'notifications') void loadExtra('/api/notifications', 'notes');
      if (section === 'library' || section === 'studio') void loadExtra('/api/teacher/activities', 'activities');
    }, 0);
    return () => window.clearTimeout(timer);
  }, [section]);

  return (
    <div className="desk" data-app="teacher" data-theme={theme}>
      <aside className="desk-rail">
        <Link className="brand" href="/teacher/dashboard"><span className="mark">S</span><span><b>STUDIO</b><small>Teacher</small></span></Link>
        <nav aria-label="Teacher">
          {sections.map(([key, label]) => <Link key={key} href={key === 'overview' ? '/teacher/dashboard' : `/teacher/${key}`} aria-current={section === key ? 'page' : undefined}>{label}</Link>)}
        </nav>
        <button className="text-btn" type="button" onClick={() => void fetch('/api/auth/logout', { method: 'POST' }).then(() => router.replace('/teacher/login'))}>Sign out</button>
      </aside>
      <main className="desk-main" id="content">
        <a className="skip" href="#content">Skip to content</a>
        {error ? <p className="notice" role="alert">{error}</p> : null}
        {status ? <p role="status">{status}</p> : null}
        {section === 'overview' ? (
          <section>
            <div className="ledger">
              <div><p>Daily action centre</p><h1>What needs a teacher today</h1></div>
              <div><strong>{data?.summary?.pendingAssignments ?? 0}</strong><span>assignments waiting</span></div>
              <div><strong>{data?.draftInsights?.length ?? 0}</strong><span>AI drafts to review</span></div>
            </div>
            <div className="sheet">
              <p>{data?.summary?.learnerCount ?? 0} linked learners · {data?.summary?.activitiesCompleted ?? 0} completed sessions. Counts describe participation. Time is not treated as ability.</p>
              <ul>{(data?.assignments ?? []).slice(0, 6).map((item) => <li key={String(item.id)}><Link href={`/teacher/learners/${String(item.learnerId)}`}>{String(item.activityKey)}</Link> · {String(item.status)} · {String(item.objective)}</li>)}</ul>
            </div>
          </section>
        ) : null}
        {section === 'learners' || section === 'messages' ? (
          <section className="stack">
            <h1>{section === 'messages' ? 'Parent communication' : 'My learners'}</h1>
            <form className="form-grid" onSubmit={(event) => { event.preventDefault(); void post('/api/teacher/links', { kind: 'LEARNER', email }).catch((reason: Error) => setError(reason.message)); }}>
              <label>Link a learner by email<input value={email} onChange={(event) => setEmail(event.target.value)} /></label>
              <button className="primary" type="submit">Link learner</button>
            </form>
            <form className="form-grid" onSubmit={(event) => { event.preventDefault(); void post('/api/teacher/links', { kind: 'PARENT', email: parentEmail, learnerId: selected?.id }).catch((reason: Error) => setError(reason.message)); }}>
              <label>Invite a parent email<input value={parentEmail} onChange={(event) => setParentEmail(event.target.value)} /></label>
              <button type="submit">Request parent consent</button>
            </form>
            <ul>{learners.map((learner) => <li key={learner.id}><Link href={`/teacher/learners/${learner.id}`}>{learner.displayName}</Link> · {learner.email}</li>)}</ul>
            <form className="form-grid" onSubmit={(event) => { event.preventDefault(); void post('/api/teacher/observations', { learnerId: selected?.id, body: note, visibility: 'PARENT' }).catch((reason: Error) => setError(reason.message)); }}>
              <label>Note a parent may see<textarea value={note} onChange={(event) => setNote(event.target.value)} /></label>
              <button type="submit">Share with family</button>
            </form>
          </section>
        ) : null}
        {section === 'evidence' || focusLearner ? (
          <section>
            <h1>Evidence timeline {selected ? `· ${selected.displayName}` : ''}</h1>
            <p>Objective, assignment, attempt, assistance, completion, analysis, recommendation, decision, follow-up, and outcome stay distinct. Sources are labelled.</p>
            <div className="timeline">
              {(data?.assignments ?? []).filter((item) => !focusLearner || item.learnerId === focusLearner).map((item) => <article key={String(item.id)}><b>Assigned</b><span>{String(item.objective)} · {String(item.status)}</span></article>)}
              {sessions.filter((item) => !focusLearner || item.learnerId === focusLearner).map((item) => <article key={String(item.id)}><b>{item.completed ? 'Completed' : 'Attempted'}</b><span>{String(item.activityKey)} · assistance level {String(item.assistanceLevel)} · source: learning session</span></article>)}
              {(data?.observations ?? []).map((item) => <article key={String(item.id)}><b>Observation</b><span>{String(item.body)} · visibility {String(item.visibility)}</span></article>)}
              {(data?.draftInsights ?? []).map((item) => <article key={String(item.id)}><b>Recommendation draft</b><span>{String(item.agent)} · {String(item.status)} · not a decision</span></article>)}
            </div>
          </section>
        ) : null}
        {section === 'roadmaps' ? (
          <section>
            <h1>Roadmaps</h1>
            <p>Progression is teacher-guided. Worlds stay open for practice, and assignment decides what is expected next.</p>
            {worlds.map((world) => (
              <article key={world.slug} className="sheet">
                <h2>{world.title}</h2>
                <p>{roadmapStages.join(' → ')}</p>
                <p>Skill: {world.skill}. Objective: {world.objective}</p>
                <p>Alternative path: repeat the same objective with a visual cue, or revisit an earlier activity.</p>
              </article>
            ))}
          </section>
        ) : null}
        {section === 'library' ? (
          <section>
            <h1>Activity library</h1>
            <ul>{libraryCatalog().map((activity) => <li key={activity.key}><Link href={`/learner/activities/${activity.key}`}>{activity.title}</Link> · {activity.interaction} · {activity.objective}</li>)}</ul>
          </section>
        ) : null}
        {section === 'studio' ? (
          <section className="stack">
            <h1>Activity creation studio</h1>
            <p>A goal becomes a validated template. Preview it, edit the title, then approve. Nothing generated is executed as code.</p>
            <label>Learning goal<textarea value={goal} onChange={(event) => setGoal(event.target.value)} /></label>
            <button className="primary" type="button" onClick={() => void post('/api/teacher/activities', { goal, status: 'DRAFT' }).then((payload) => setDraft(payload)).catch((reason: Error) => setError(reason.message))}>Draft from template</button>
            {draft?.spec ? (
              <div>
                <p>{String(draft.reason)}</p>
                <ActivityStage activityKey={String((draft.spec as ActivitySpec).key)} preview initial={draft.spec as ActivitySpec} />
                <button type="button" onClick={() => void post('/api/teacher/activities', { goal, spec: draft.spec, status: 'PUBLISHED' }).catch((reason: Error) => setError(reason.message))}>Approve and publish</button>
              </div>
            ) : null}
          </section>
        ) : null}
        {section === 'assignments' || section === 'outcomes' ? (
          <section className="stack">
            <h1>{section === 'outcomes' ? 'Task outcomes' : 'Assign'}</h1>
            <form className="form-grid" onSubmit={(event) => { event.preventDefault(); void post('/api/teacher/assignments', { learnerId: selected?.id, activityKey, objective }).catch((reason: Error) => setError(reason.message)); }}>
              <label>Learner<select value={selected?.id ?? ''} onChange={(event) => setLearnerId(event.target.value)}>{learners.map((learner) => <option key={learner.id} value={learner.id}>{learner.displayName}</option>)}</select></label>
              <label>Activity<select value={activityKey} onChange={(event) => setActivityKey(event.target.value)}>{libraryCatalog().map((activity) => <option key={activity.key} value={activity.key}>{activity.title}</option>)}</select></label>
              <label>Objective<input value={objective} onChange={(event) => setObjective(event.target.value)} /></label>
              <button className="primary" type="submit">Assign</button>
            </form>
            <table className="data-table"><tbody>
              {(data?.assignments ?? []).map((item) => (
                <tr key={String(item.id)}>
                  <td>{String(item.activityKey)}</td>
                  <td>{String(item.status)}</td>
                  <td>
                    <button type="button" onClick={() => void fetch('/api/teacher/assignments', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: item.id, status: 'REVIEWED', feedback: 'Reviewed from the outcome list.' }) }).then(() => load())}>Mark reviewed</button>
                    <button type="button" onClick={() => void fetch('/api/teacher/assignments', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: item.id, status: 'APPROVED_FOR_PARENT', feedback: 'Approved for home practice.' }) }).then(() => load())}>Approve for family</button>
                    <button type="button" onClick={() => void fetch('/api/teacher/assignments', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: item.id, status: 'CANCELLED', feedback: 'Cancelled by teacher.' }) }).then(() => load())}>Cancel</button>
                  </td>
                </tr>
              ))}
            </tbody></table>
          </section>
        ) : null}
        {section === 'recommendations' || section === 'copilot' || section === 'agents' ? (
          <section className="stack">
            <h1>{section === 'copilot' ? 'Teacher copilot' : section === 'agents' ? 'AI agent centre' : 'Recommendations'}</h1>
            <p className="notice">{aiWarning}</p>
            <label>Question<textarea value={question} onChange={(event) => setQuestion(event.target.value)} /></label>
            <label>Agent<select id="agent" defaultValue={section === 'copilot' ? 'teacher-copilot' : 'activity-recommendation'}>
              {['progress-analysis', 'activity-recommendation', 'activity-creation', 'teacher-copilot', 'learning-pathway', 'content-retrieval', 'accessibility-adaptation', 'learning-analytics', 'gesture-interaction', 'parent-communication', 'wellbeing', 'session-planning', 'recommendation-evaluation'].map((agent) => <option key={agent}>{agent}</option>)}
            </select></label>
            <button className="primary" type="button" onClick={() => {
              const agent = (document.getElementById('agent') as HTMLSelectElement).value;
              void post('/api/ai/agent', { agent, question, learnerId: selected?.id }).then((payload) => setAnswer(JSON.stringify(payload.summary ?? payload, null, 2))).catch((reason: Error) => setError(reason.message));
            }}>Run draft</button>
            {answer ? <pre>{answer}</pre> : null}
            <h2>Drafts awaiting your decision</h2>
            <ul>{(data?.draftInsights ?? []).map((item) => (
              <li key={String(item.id)}>
                {String(item.agent)}
                {['approve', 'reject', 'request_another', 'request_observation'].map((decision) => (
                  <button key={decision} type="button" onClick={() => void fetch(`/api/teacher/insights/${String(item.id)}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: decision === 'approve' ? 'APPROVED' : decision === 'reject' ? 'REJECTED' : 'DRAFT', decision, decisionNote: 'Recorded by teacher.' }) }).then(() => load())}>{decision.replaceAll('_', ' ')}</button>
                ))}
              </li>
            ))}</ul>
          </section>
        ) : null}
        {section === 'analytics' ? (
          <section>
            <h1>Analytics</h1>
            <p>Bars count saved practice by category. Nobody is ranked. Duration is not shown as ability.</p>
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chart}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="practiced" fill="#c9844a" /></BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        ) : null}
        {section === 'knowledge' ? (
          <section className="stack">
            <h1>Knowledge centre</h1>
            <p>Three pipelines: learning content, per-learner progress, and teacher/parent support. Embeddings stay in PostgreSQL jsonb. pgvector can be installed later; it is not required for this corpus.</p>
            <button type="button" onClick={() => void post('/api/ai/ingest', {}).catch((reason: Error) => setError(reason.message))}>Index approved library</button>
            <form className="form-grid" onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              void post('/api/ai/upload', { title: form.get('title'), category: form.get('category'), objective: form.get('objective'), content: form.get('content'), pipeline: form.get('pipeline'), audience: 'BOTH', publish: true }).catch((reason: Error) => setError(reason.message));
            }}>
              <input name="title" placeholder="Title" required />
              <input name="category" placeholder="Category" required />
              <input name="objective" placeholder="Objective" required />
              <select name="pipeline"><option>LEARNING_CONTENT</option><option>SUPPORT</option></select>
              <textarea name="content" placeholder="Plain text only" required />
              <button type="submit">Upload and approve text</button>
            </form>
            <h2>Retrieval checks</h2>
            <ul>{((extra.eval as { reports?: Array<{ name: string; passed: boolean; detail: string }> } | undefined)?.reports ?? []).map((report) => <li key={report.name}>{report.passed ? 'Pass' : 'Check'} · {report.name}: {report.detail}</li>)}</ul>
          </section>
        ) : null}
        {section === 'gestures' ? (
          <section>
            <h1>Gesture insights</h1>
            <p>{String((extra.gestures as { note?: string } | undefined)?.note ?? '')}</p>
            <ul>{((extra.gestures as { events?: Array<Record<string, unknown>> } | undefined)?.events ?? []).map((event) => <li key={String(event.id)}>{String(event.gesture)} · {String(event.source)} · {event.approximate ? 'approximate' : ''}</li>)}</ul>
          </section>
        ) : null}
        {section === 'wellbeing' ? (
          <section className="stack">
            <h1>Wellbeing management</h1>
            <p>Optional, not therapy. You can set seated or standing, duration, or turn it off for one learner.</p>
            <form className="form-grid" onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              void fetch('/api/teacher/wellbeing', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ learnerId: form.get('learnerId'), enabled: form.get('enabled') === 'on', posture: form.get('posture'), durationSeconds: Number(form.get('duration')) }) }).then(() => loadExtra('/api/teacher/wellbeing', 'wellbeing'));
            }}>
              <select name="learnerId">{learners.map((learner) => <option key={learner.id} value={learner.id}>{learner.displayName}</option>)}</select>
              <label><input type="checkbox" name="enabled" defaultChecked /> Enabled</label>
              <select name="posture"><option value="seated">Seated</option><option value="standing">Standing</option></select>
              <input name="duration" type="number" min={20} max={300} defaultValue={60} />
              <button type="submit">Save wellbeing settings</button>
            </form>
            <ul>{((extra.wellbeing as { sessions?: Array<Record<string, unknown>> } | undefined)?.sessions ?? []).map((item) => <li key={String(item.id)}>{String(item.activityType)} · voluntary · {item.notes ? String(item.notes) : 'completed'}</li>)}</ul>
          </section>
        ) : null}
        {section === 'planner' ? (
          <section className="stack">
            <h1>Session planner</h1>
            <form className="form-grid" onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              void post('/api/teacher/plans', { learnerId: selected?.id, title: form.get('title'), startsAt: new Date(String(form.get('startsAt'))).toISOString(), agenda: form.get('agenda'), materials: form.get('materials'), checklist: ['Greet', 'One activity', 'Optional pause', 'Note what to watch'], reflection: '' }).catch((reason: Error) => setError(reason.message));
            }}>
              <input name="title" placeholder="Session title" required />
              <input name="startsAt" type="datetime-local" required />
              <textarea name="agenda" placeholder="Agenda" required />
              <input name="materials" placeholder="Materials" />
              <button type="submit">Save plan</button>
            </form>
            <ul>{((extra.plans as { plans?: Array<Record<string, unknown>> } | undefined)?.plans ?? []).map((plan) => <li key={String(plan.id)}>{String(plan.title)} · {String(plan.startsAt)} · {String(plan.agenda)}</li>)}</ul>
          </section>
        ) : null}
        {section === 'reports' ? (
          <section>
            <h1>Reports</h1>
            <p>Exports are limited to learners linked to you.</p>
            {selected ? <p><a href={`/api/reports/csv?learnerId=${selected.id}`}>Download CSV</a> · <a href={`/api/reports/pdf?learnerId=${selected.id}`}>Download PDF</a></p> : <p>Link a learner to export.</p>}
          </section>
        ) : null}
        {section === 'notifications' ? (
          <section>
            <h1>Notifications</h1>
            <ul>{((extra.notes as { notifications?: Array<Record<string, unknown>> } | undefined)?.notifications ?? []).map((item) => <li key={String(item.id)}>{String(item.title)} · {String(item.body)}</li>)}</ul>
          </section>
        ) : null}
        {section === 'settings' ? (
          <section>
            <h1>Settings</h1>
            <button type="button" onClick={() => setTheme(theme === 'paper' ? 'dark' : 'paper')}>Toggle {theme === 'paper' ? 'dark' : 'light'} studio</button>
            <p>Accounts use secure httpOnly cookies. Teacher registration needs TEACHER_INVITE_CODE. AI stays off without AI_API_KEY.</p>
          </section>
        ) : null}
      </main>
    </div>
  );
}
