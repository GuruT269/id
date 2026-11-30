'use client';

import { useEffect, useState } from 'react';

export default function RewardsPage() {
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  useEffect(() => {
    void fetch('/api/learner/gamification', { cache: 'no-store' }).then(async (response) => {
      if (response.ok) setData(await response.json());
    }).catch(() => undefined);
  }, []);
  return (
    <section>
      <h1>Milestones</h1>
      <p>Stars celebrate showing up. They do not compare you with anyone else.</p>
      <div className="ledger">
        <div><strong>{Number(data?.totalStars ?? 0)}</strong><span>stars</span></div>
        <div><strong>{Number(data?.activitiesCompleted ?? 0)}</strong><span>activities saved</span></div>
        <div><strong>{Number(data?.currentStreak ?? 0)}</strong><span>days you returned</span></div>
      </div>
      <ul>{Array.isArray(data?.badges) ? data.badges.map((badge) => <li key={String(badge)}>{String(badge)}</li>) : null}</ul>
    </section>
  );
}
