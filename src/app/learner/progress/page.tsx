'use client';

import { useEffect, useState } from 'react';

export default function ProgressPage() {
  const [sessions, setSessions] = useState<Array<Record<string, unknown>>>([]);
  const [error, setError] = useState('');
  useEffect(() => {
    void fetch('/api/learner/sessions', { cache: 'no-store' }).then(async (response) => {
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not load progress');
      setSessions(payload.sessions ?? []);
    }).catch((reason: Error) => setError(reason.message));
  }, []);
  return (
    <section>
      <h1>Progress</h1>
      <p>These are saved attempts. They are not a rank or a diagnosis.</p>
      {error ? <p className="notice">{error}</p> : null}
      <div className="timeline">
        {sessions.map((session) => (
          <article key={String(session.id)}><b>{session.completed ? 'Completed' : 'In progress'}</b><span>{String(session.activityKey)} · {String(session.correctItems)} of {String(session.totalItems)} · help level {String(session.assistanceLevel)}</span></article>
        ))}
      </div>
    </section>
  );
}
