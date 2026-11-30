'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

type Role = 'TEACHER' | 'PARENT';
type Learner = { id: string; displayName: string; email: string; preferredTheme: string };
type DashboardData = { learners: Learner[]; pendingLearners?: Array<{ id: string; displayName: string }>; summary?: Record<string, number>; sessions?: Record<string, unknown>[]; assignments?: Record<string, unknown>[]; observations?: Record<string, unknown>[]; draftInsights?: Record<string, unknown>[]; summaries?: Array<Record<string, unknown>> };

export function RoleDashboard({ role }: { role: Role }) {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [learnerEmail, setLearnerEmail] = useState('');
  const [selectedLearner, setSelectedLearner] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [activityKey, setActivityKey] = useState('picture-match');
  const [objective, setObjective] = useState('Match familiar pictures to words');
  const [observation, setObservation] = useState('');
  const [observationVisibility, setObservationVisibility] = useState<'TEACHER' | 'PARENT'>('TEACHER');
  const [ask, setAsk] = useState('');
  const [answer, setAnswer] = useState('');
  const [insightId, setInsightId] = useState('');
  const [aiAnalysisConsent, setAiAnalysisConsent] = useState(false);
  const [pipeline, setPipeline] = useState<'SUPPORT' | 'LEARNER_PROGRESS' | 'LEARNING_CONTENT' | 'ACTIVITY_RECOMMENDATION'>('SUPPORT');
  const base = role === 'TEACHER' ? '/teacher' : '/parent';
  const endpoint = role === 'TEACHER' ? '/api/teacher/dashboard' : '/api/parent/dashboard';
  const load = useCallback(async () => {
    const response = await fetch(endpoint, { cache: 'no-store' });
    const payload = await response.json();
    if (!response.ok) { if (response.status === 401 || response.status === 403) router.replace(`${base}/login`); throw new Error(payload.error || 'Could not load dashboard.'); }
    setData(payload); setError('');
  }, [endpoint, base, router]);
  useEffect(() => {
    const timer = window.setTimeout(() => { void load().catch((reason: Error) => setError(reason.message)); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);
  const chartData = useMemo(() => {
    if (role === 'TEACHER') {
      const byCategory = new Map<string, number>();
      for (const item of data?.sessions ?? []) byCategory.set(String(item.category), (byCategory.get(String(item.category)) ?? 0) + (item.completed === true ? 1 : 0));
      return Array.from(byCategory, ([name, completed]) => ({ name, completed }));
    }
    const summaries = data?.summaries as Array<{ learner: Learner; completedCount: number }> | undefined;
    return (summaries ?? []).map((item) => ({ name: item.learner.displayName, completed: item.completedCount }));
  }, [data, role]);

  async function action(path: string, body: unknown) {
    setBusy(true); setStatus(''); setError('');
    try {
      const response = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not save.');
      setStatus(result.answer || 'Saved successfully.');
      if (result.answer) { setAnswer(`${result.answer}${result.citations?.length ? `\n\nSources: ${result.citations.map((source: { title: string }) => source.title).join(' · ')}` : ''}`); setInsightId(result.insightId || ''); }
      await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to complete the request.'); }
    finally { setBusy(false); }
  }

  async function reviewInsight(statusValue: 'APPROVED' | 'REJECTED', id = insightId) {
    if (!id) return;
    setBusy(true); setError('');
    try {
      const response = await fetch(`/api/teacher/insights/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: statusValue }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not update the draft.');
      setStatus(`AI draft ${statusValue.toLowerCase()}.`); setInsightId(''); await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to review the draft.'); }
    finally { setBusy(false); }
  }

  async function approveAssignment(assignmentId: string) {
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/teacher/assignments', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: assignmentId, status: 'APPROVED_FOR_PARENT', feedback: 'Reviewed by teacher and approved for parent sharing.' }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not approve this assignment.');
      setStatus('Assignment approved for the linked parent.'); await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to approve assignment.'); }
    finally { setBusy(false); }
  }

  async function revokeParentLink(learnerId: string) {
    setBusy(true); setError('');
    try {
      const response = await fetch(`/api/parent/consent?learnerId=${learnerId}`, { method: 'DELETE' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not update the learner link.');
      setStatus('Progress sharing was stopped.'); await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to stop sharing.'); }
    finally { setBusy(false); }
  }

  async function signOut() { await fetch('/api/auth/logout', { method: 'POST' }); router.push(`${base}/login`); router.refresh(); }

  if (!data && !error) return <main className="role-app"><p className="loading-note">Loading your secure workspace…</p></main>;
  const summary = data?.summary ?? {};
  const parentItems = (data?.summaries ?? []) as Array<{ learner: Learner; completedCount: number; practicedCount: number; recentSessions: Record<string, unknown>[]; observations: Record<string, unknown>[]; homeActivities: Record<string, unknown>[] }>;

  return <main className="role-app">
    <header className="role-topbar"><Link href="/" className="brand-small">S <span>SAMANVAYA</span></Link><nav>{(role === 'TEACHER' ? [['Dashboard', `${base}/dashboard`], ['Learners', `${base}/learners`], ['Activities', `${base}/activities`], ['Analytics', `${base}/analytics`], ['AI assistant', `${base}/ai-assistant`]] : [['Dashboard', `${base}/dashboard`], ['Learners', `${base}/learners`], ['Activities', `${base}/activities`], ['Reports', `${base}/reports`], ['Communication', `${base}/communication`]]).map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</nav><button className="quiet-button" onClick={signOut}>Sign out</button></header>
    <section className="role-hero"><div><span className="role-eyebrow">{role === 'TEACHER' ? 'EDUCATOR WORKSPACE' : 'FAMILY WORKSPACE'}</span><h1>{role === 'TEACHER' ? 'Learning support, together.' : 'A window into learning.'}</h1><p>{role === 'TEACHER' ? 'Review recorded activity, set practice goals and share clear feedback with families.' : 'See learning practice, approved milestones and supportive ideas for home.'}</p></div><div className="hero-orb">{role === 'TEACHER' ? '📚' : '🌿'}</div></section>
    {error && <div className="notice-error" role="alert">{error}</div>}
    {status && <div className="notice-success" role="status">{status}</div>}

    {role === 'TEACHER' ? <>
      <section className="metric-grid">
        {[['Assigned learners', summary.learnerCount ?? 0], ['Active this month', summary.activeLearners ?? 0], ['Activities completed', summary.activitiesCompleted ?? 0], ['Pending assignments', summary.pendingAssignments ?? 0]].map(([label, value]) => <article className="metric-card" key={String(label)}><span>{label}</span><strong>{value}</strong></article>)}
      </section>
      <div className="role-columns">
        <section className="panel"><div className="panel-heading"><div><span className="role-eyebrow">YOUR CASELOAD</span><h2>Learners</h2></div><span className="count-pill">{data?.learners.length ?? 0}</span></div>
          {!data?.learners.length && <p className="empty-note">No learners are linked yet. Add a learner account by email to begin.</p>}
          <ul className="people-list">{data?.learners.map((learner) => <li key={learner.id}><span className="person-avatar">{learner.displayName.slice(0, 1).toUpperCase()}</span><div><strong>{learner.displayName}</strong><small>{learner.email}</small></div><button className="inline-action" onClick={() => setSelectedLearner(learner.id)}>Select</button></li>)}</ul>
          <form className="inline-form" onSubmit={(event) => { event.preventDefault(); void action('/api/teacher/links', { kind: 'LEARNER', email: learnerEmail }); setLearnerEmail(''); }}><label>Link learner account<input type="email" required placeholder="learner@example.org" value={learnerEmail} onChange={(event) => setLearnerEmail(event.target.value)} /></label><button disabled={busy}>Link learner</button></form>
          {data?.learners.length ? <form className="inline-form" onSubmit={(event) => { event.preventDefault(); void action('/api/teacher/links', { kind: 'PARENT', email: parentEmail, learnerId: selectedLearner }); setParentEmail(''); }}><label>Link parent to selected learner<input type="email" required placeholder="parent@example.org" value={parentEmail} onChange={(event) => setParentEmail(event.target.value)} /></label><button disabled={busy || !selectedLearner}>Link parent</button></form> : null}
        </section>
        <section className="panel"><div className="panel-heading"><div><span className="role-eyebrow">PRACTICE OVERVIEW</span><h2>Completed sessions</h2></div></div><div className="chart-wrap">{chartData.length ? <ResponsiveContainer width="100%" height={245}><BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="completed" fill="#4f8b78" radius={[8, 8, 0, 0]} /></BarChart></ResponsiveContainer> : <p className="empty-note">Saved learning sessions will appear here.</p>}</div></section>
      </div>
      <section className="panel"><div className="panel-heading"><div><span className="role-eyebrow">ASSIGNMENT REVIEW</span><h2>Recent assigned practice</h2></div></div>{(data?.assignments ?? []).length ? (data?.assignments ?? []).map((item) => <article className="record-row assignment-row" key={String(item.id)}><strong>{String(item.activityKey).replaceAll('-', ' ')} · {String(data?.learners.find((learner) => learner.id === String(item.learnerId))?.displayName ?? 'Learner')}</strong><span>{String(item.objective)} · {String(item.status)}</span>{item.status === 'COMPLETED_PENDING_REVIEW' && <button className="quiet-button" disabled={busy} onClick={() => void approveAssignment(String(item.id))}>Review and approve parent update</button>}</article>) : <p className="empty-note">Assignments will appear here after you set learner practice.</p>}</section>
      <section className="panel"><div className="panel-heading"><div><span className="role-eyebrow">HUMAN REVIEW QUEUE</span><h2>AI insight drafts</h2></div><span className="count-pill">{data?.draftInsights?.length ?? 0} pending</span></div>{(data?.draftInsights ?? []).length ? (data?.draftInsights ?? []).map((item) => { const value = typeof item.response === 'string' ? JSON.parse(item.response) as Record<string, unknown> : item.response as Record<string, unknown>; const learner = data?.learners.find((profile) => profile.id === String(item.learnerId)); return <article className="record-row" key={String(item.id)}><strong>{learner?.displayName ?? 'Learner'} · {String(item.agent).replaceAll('-', ' ')}</strong><p>{String(value.answer ?? 'Draft insight')}</p><small>Source evidence is linked to the learner record. Review before approval.</small><div className="review-actions"><button disabled={busy} onClick={() => void reviewInsight('APPROVED', String(item.id))}>Approve for parent sharing</button><button disabled={busy} onClick={() => void reviewInsight('REJECTED', String(item.id))}>Reject</button></div></article>; }) : <p className="empty-note">No AI drafts are waiting for review.</p>}</section>
      <div className="role-columns">
        <section className="panel"><div className="panel-heading"><div><span className="role-eyebrow">INDIVIDUAL SUPPORT</span><h2>Assign practice</h2></div></div><form className="stack-form" onSubmit={(event) => { event.preventDefault(); void action('/api/teacher/assignments', { learnerId: selectedLearner, activityKey, objective }); }}><label>Learner<select required value={selectedLearner} onChange={(event) => setSelectedLearner(event.target.value)}><option value="">Select learner</option>{data?.learners.map((learner) => <option key={learner.id} value={learner.id}>{learner.displayName}</option>)}</select></label><label>Activity<select value={activityKey} onChange={(event) => setActivityKey(event.target.value)}>{['picture-match', 'counting', 'vocabulary', 'memory-pairs', 'sequencing', 'daily-routine', 'shapes', 'colors', 'alphabet', 'object-identification', 'nature-sort', 'story-next', 'color-lab', 'creative-canvas', 'money-smart', 'travel-planner', 'workday-planner'].map((key) => <option key={key} value={key}>{key.replaceAll('-', ' ')}</option>)}</select></label><label>Learning objective<input required maxLength={240} value={objective} onChange={(event) => setObjective(event.target.value)} /></label><button className="primary-action" disabled={busy || !selectedLearner}>Assign activity</button></form></section>
        <section className="panel"><div className="panel-heading"><div><span className="role-eyebrow">HUMAN OBSERVATION</span><h2>Add a note</h2></div></div><form className="stack-form" onSubmit={(event) => { event.preventDefault(); void action('/api/teacher/observations', { learnerId: selectedLearner, body: observation, visibility: observationVisibility }); setObservation(''); }}><label>Learner<select required value={selectedLearner} onChange={(event) => setSelectedLearner(event.target.value)}><option value="">Select learner</option>{data?.learners.map((learner) => <option key={learner.id} value={learner.id}>{learner.displayName}</option>)}</select></label><label>What did you observe?<textarea required minLength={3} maxLength={2000} rows={3} value={observation} onChange={(event) => setObservation(event.target.value)} placeholder="Describe the activity and support used." /></label><label>Sharing<select value={observationVisibility} onChange={(event) => setObservationVisibility(event.target.value as 'TEACHER' | 'PARENT')}><option value="TEACHER">Private to teaching team</option><option value="PARENT">Share with linked parent</option></select></label><button className="primary-action" disabled={busy || !selectedLearner}>Save observation</button></form><p className="muted-note">Only mark an observation for parent sharing if it is appropriate to share with the linked caregiver.</p></section>
      </div>
    </> : <>
      {!parentItems.length && <section className="panel"><h2>No linked learner yet</h2><p>Your progress view appears after the teacher links your account to a learner.</p></section>}
      {(data?.pendingLearners ?? []).map((learner) => <section className="panel" key={learner.id}><span className="role-eyebrow">PARENT CONSENT</span><h2>Progress sharing for {learner.displayName}</h2><p>Allow SAMANVAYA to show you approved learning progress, home activities and teacher updates for this learner. You can ask the school to remove the link later.</p><label className="consent-check"><input type="checkbox" checked={aiAnalysisConsent} onChange={(event) => setAiAnalysisConsent(event.target.checked)} /><span>Optional: allow activity evidence to be processed by the configured AI provider to prepare progress drafts. A teacher reviews every draft before it is shared.</span></label><button className="primary-action" onClick={() => void action('/api/parent/consent', { learnerId: learner.id, granted: true, aiAnalysis: aiAnalysisConsent })}>I agree to view approved progress</button></section>)}
      {parentItems.map((item) => <section className="panel parent-learner-card" key={item.learner.id}><div className="panel-heading"><div><span className="role-eyebrow">LEARNING JOURNEY</span><h2>{item.learner.displayName}</h2></div><div className="count-pill">{item.completedCount} completed</div></div><div className="metric-grid compact"><article className="metric-card"><span>Practice sessions</span><strong>{item.practicedCount}</strong></article><article className="metric-card"><span>Milestones</span><strong>{item.completedCount >= 5 ? '5+' : item.completedCount}</strong></article><article className="metric-card"><span>Theme</span><strong className="small-metric">{item.learner.preferredTheme.replaceAll('_', ' ')}</strong></article></div><h3>Recent activities</h3>{item.recentSessions.length ? <ul className="session-list">{item.recentSessions.map((session) => <li key={String(session.id)}><strong>{String(session.activityKey).replaceAll('-', ' ')}</strong><span>{session.completed === true ? 'Completed' : 'Practiced'} · {String(session.category)}</span></li>)}</ul> : <p className="empty-note">No learning sessions have been saved yet.</p>}{item.observations.length > 0 && <><h3>Teacher approved updates</h3><ul className="session-list">{item.observations.map((note) => <li key={String(note.id)}><span>{String(note.body)}</span></li>)}</ul></>}{Array.isArray((item as Record<string, unknown>).insights) && ((item as Record<string, unknown>).insights as Array<Record<string, unknown>>).length > 0 && <><h3>Teacher reviewed AI insights</h3><ul className="session-list">{(((item as Record<string, unknown>).insights as Array<Record<string, unknown>>)).map((insight) => { const response = typeof insight.response === 'string' ? JSON.parse(insight.response) as Record<string, unknown> : insight.response as Record<string, unknown>; return <li key={String(insight.id)}><span>{String(response.answer ?? 'Approved progress insight')}</span><small>Reviewed by an educator · {String(insight.reviewedAt ?? '')}</small></li>; })}</ul></>}<button className="quiet-button" onClick={() => void revokeParentLink(item.learner.id)} disabled={busy}>Stop progress sharing</button></section>)}
      <section className="panel"><div className="panel-heading"><div><span className="role-eyebrow">HOME PRACTICE</span><h2>Approved practice ideas</h2></div></div><div className="idea-grid"><article><span>🧺</span><strong>Sort everyday objects</strong><p>Group familiar household items by colour, shape or use. Keep it short and follow the learner’s pace.</p></article><article><span>📖</span><strong>Read and find</strong><p>Read a familiar word together, then invite the learner to find its matching picture.</p></article><article><span>🌿</span><strong>Take a movement break</strong><p>Offer an optional gentle stretch or quiet break. Stop whenever the learner wants.</p></article></div></section>
    </>}

    <section className="panel assistant-panel"><div className="panel-heading"><div><span className="role-eyebrow">EVIDENCE GROUNDED HELP</span><h2>{role === 'TEACHER' ? 'Teacher AI assistant' : 'Ask about learning'}</h2><p>Answers cite approved resources or authorized stored records. Drafts need human review.</p></div></div>{role === 'TEACHER' && <div className="assistant-tools"><button className="quiet-button" disabled={busy} onClick={() => void action('/api/ai/ingest', {})}>Index approved resources</button><span>Builds searchable activity and guidance chunks in PostgreSQL.</span></div>}<form className="assistant-form" onSubmit={(event) => { event.preventDefault(); setAnswer(''); setInsightId(''); void action('/api/ai/ask', { question: ask, pipeline, ...(pipeline === 'LEARNER_PROGRESS' || pipeline === 'ACTIVITY_RECOMMENDATION' ? { learnerId: selectedLearner || (parentItems[0]?.learner.id) } : {}) }); }}><label>Information source<select value={pipeline} onChange={(event) => setPipeline(event.target.value as typeof pipeline)}><option value="SUPPORT">Approved educator and caregiver guidance</option>{role === 'TEACHER' && <option value="ACTIVITY_RECOMMENDATION">Activity recommendation</option>}<option value="LEARNER_PROGRESS">Linked learner progress records</option><option value="LEARNING_CONTENT">Activity and learning content</option></select></label>{pipeline === 'LEARNER_PROGRESS' && <label>Learner<select required value={selectedLearner} onChange={(event) => setSelectedLearner(event.target.value)}><option value="">Select learner</option>{(role === 'TEACHER' ? data?.learners ?? [] : parentItems.map((item) => item.learner)).map((learner) => <option key={learner.id} value={learner.id}>{learner.displayName}</option>)}</select></label>}{pipeline === 'ACTIVITY_RECOMMENDATION' && role === 'TEACHER' && <label>Learner<select required value={selectedLearner} onChange={(event) => setSelectedLearner(event.target.value)}><option value="">Select learner</option>{data?.learners.map((learner) => <option key={learner.id} value={learner.id}>{learner.displayName}</option>)}</select></label>}<label>Your question<textarea required rows={3} maxLength={1200} value={ask} onChange={(event) => setAsk(event.target.value)} placeholder="For example: What support can make picture matching easier?" /></label><button className="primary-action" disabled={busy}>Ask assistant</button></form>{answer && <div className="assistant-answer"><strong>Draft response</strong><p>{answer}</p><small>Evidence-grounded draft · Review before sharing</small>{role === 'TEACHER' && insightId && <div className="review-actions"><button onClick={() => void reviewInsight('APPROVED')} disabled={busy}>Approve for parent sharing</button><button onClick={() => void reviewInsight('REJECTED')} disabled={busy}>Reject draft</button></div>}</div>}</section>
    <footer className="role-footer">SAMANVAYA · Learner progress is shown by objective and recorded support, not a single ability score.</footer>
  </main>;
}
