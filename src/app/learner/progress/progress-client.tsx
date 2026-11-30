'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

type SessionRecord = Record<string, unknown>;
type Report = { summary: { practiced: number; completed: number; objectives: number; accuracy: number | null }; categories: Array<{ category: string; sessions: number; completed: number; accuracy: number | null }>; sessions: SessionRecord[] };

function isUnscoredCreation(session: SessionRecord): boolean {
  if (Number(session.totalItems ?? 0) === 0) return true;
  const metadata = session.metadata;
  if (metadata && typeof metadata === 'object' && 'unscored' in metadata) return metadata.unscored === true;
  if (typeof metadata === 'string') {
    try {
      const parsed: unknown = JSON.parse(metadata);
      return Boolean(parsed && typeof parsed === 'object' && 'unscored' in parsed && parsed.unscored === true);
    } catch (error) {
      console.warn('Could not read activity metadata for progress display.', error);
    }
  }
  return false;
}

function describeSession(session: SessionRecord): string {
  const state = session.completed ? 'Completed' : 'Practiced';
  if (isUnscoredCreation(session)) return `${state} · creative practice saved`;
  return `${state} · ${String(session.category)} · ${Number(session.correctItems ?? 0)} correct of ${Number(session.totalItems ?? 0)}`;
}

export function ProgressClient() {
  const [data, setData] = useState<Report | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    void fetch('/api/learner/progress').then(async (response) => {
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Unable to load progress.');
      if (!cancelled) setData(payload);
    }).catch((reason) => {
      if (!cancelled) setError(reason instanceof Error ? reason.message : 'Unable to load progress.');
    });
    return () => { cancelled = true; };
  }, []);

  return <main className="learner-library">
    <Link href="/learner">← Learning space</Link><span className="section-kicker">YOUR LEARNING JOURNEY</span><h1>My progress</h1><p>Progress shows what you have practiced and completed. Everyone learns in their own way.</p>
    {error && <p role="alert">{error}</p>}
    {!data ? <p>Loading your saved progress…</p> : <>
      <div className="progress-summary">
        <article><span>Sessions practiced</span><strong>{data.summary.practiced}</strong></article>
        <article><span>Activities completed</span><strong>{data.summary.completed}</strong></article>
        <article><span>Skills practiced</span><strong>{data.summary.objectives}</strong></article>
        <article><span>Correct responses</span><strong>{data.summary.accuracy === null ? '—' : `${Math.round(data.summary.accuracy * 100)}%`}</strong></article>
      </div>
      <section className="panel"><h2>Practice by learning area</h2>{data.categories.length ? <ResponsiveContainer width="100%" height={270}><BarChart data={data.categories}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="category" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="completed" fill="#4f8b78" radius={[8, 8, 0, 0]} /></BarChart></ResponsiveContainer> : <p>Your chart will appear after you save an activity.</p>}</section>
      <section className="panel"><h2>Recent practice</h2>{data.sessions.length ? <ul className="session-list">{data.sessions.slice().reverse().slice(0, 20).map((item) => <li key={String(item.id)}><strong>{String(item.activityKey).replaceAll('-', ' ')}</strong><span>{describeSession(item)}</span></li>)}</ul> : <p>No practice has been saved yet. Start an activity when you feel ready.</p>}</section>
    </>}
  </main>;
}
