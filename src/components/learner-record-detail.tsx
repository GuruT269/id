'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { LinkedExperienceEditor } from '@/components/linked-experience-editor';

type Role = 'TEACHER' | 'PARENT';
export function LearnerRecordDetail({ role, learnerId }: { role: Role; learnerId: string }) {
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState('');
  const base = role === 'TEACHER' ? '/teacher' : '/parent';
  useEffect(() => {
    let cancelled = false;
    void fetch(`/api/${role.toLowerCase()}/learners/${learnerId}`, { cache: 'no-store' })
      .then(async (response) => { const result = await response.json(); if (!response.ok) throw new Error(result.error); if (!cancelled) setData(result); })
      .catch((reason) => { if (!cancelled) setError(reason instanceof Error ? reason.message : 'Unable to load learner record.'); });
    return () => { cancelled = true; };
  }, [role, learnerId]);
  const learner = data?.learner as Record<string, unknown> | undefined;
  const sessions = data?.sessions as Array<Record<string, unknown>> | undefined;
  const observations = data?.observations as Array<Record<string, unknown>> | undefined;
  const insights = data?.insights as Array<Record<string, unknown>> | undefined;
  return <main className="role-app">
    <header className="role-topbar"><Link href="/" className="brand-small">S <span>SAMANVAYA</span></Link><nav><Link href={`${base}/dashboard`}>Dashboard</Link><Link href={`${base}/learners`}>Learners</Link><Link href={`${base}/reports`}>Reports</Link></nav></header>
    <section className="role-hero compact-hero"><div><span className="role-eyebrow">{role === 'TEACHER' ? 'AUTHORIZED LEARNER RECORD' : 'LINKED LEARNER PROFILE'}</span><h1>{String(learner?.displayName ?? 'Learner progress')}</h1><p>Records show saved practice and approved observations, without reducing progress to one score.</p></div></section>
    {error && <div className="notice-error" role="alert">{error}</div>}
    {!data && !error ? <p className="loading-note">Loading authorized records…</p> : <>
      {learner && <LinkedExperienceEditor role={role} learnerId={learnerId} accessibilityConfig={learner.accessibilityConfig} />}
      <section className="panel"><div className="panel-heading"><h2>Activity history</h2><a href={`/api/reports/csv?learnerId=${learnerId}`}>Download CSV ↓</a></div>{sessions?.length ? sessions.slice().sort((a,b)=>new Date(String(b.createdAt)).getTime()-new Date(String(a.createdAt)).getTime()).map((session) => <article className="record-row" key={String(session.id)}><strong>{String(session.activityKey).replaceAll('-', ' ')}</strong><span>{String(session.category)} · {session.completed ? 'Completed' : 'Practiced'} · {Number(session.correctItems ?? 0)} of {Number(session.totalItems ?? 0)} correct</span><small>Assistance level {String(session.assistanceLevel)} · {String(session.attempts)} responses</small></article>) : <p className="empty-note">No saved sessions yet.</p>}</section>
      {role === 'TEACHER' && <section className="panel"><h2>Teacher observations</h2>{observations?.map((item) => <article className="record-row" key={String(item.id)}><strong>{String(item.visibility)} note</strong><p>{String(item.body)}</p><span>{String(item.createdAt)}</span></article>)}</section>}
      {role === 'PARENT' && <section className="panel"><h2>Approved teacher updates</h2>{observations?.length ? observations.map((item) => <article className="record-row" key={String(item.id)}><p>{String(item.body)}</p><span>{String(item.createdAt)}</span></article>) : <p className="empty-note">No approved updates to display.</p>}</section>}
      {role === 'PARENT' && <section className="panel"><h2>Teacher reviewed AI insights</h2>{insights?.length ? insights.map((item) => { const response = typeof item.response === 'string' ? JSON.parse(item.response) as Record<string, unknown> : item.response as Record<string, unknown>; return <article className="record-row" key={String(item.id)}><p>{String(response.answer ?? 'Approved learning summary')}</p><small>Teacher reviewed · {String(item.reviewedAt ?? '')}</small></article>; }) : <p className="empty-note">No approved AI insights yet.</p>}</section>}
    </>}
    <footer className="role-footer">Access is restricted to accounts linked to this learner.</footer>
  </main>;
}