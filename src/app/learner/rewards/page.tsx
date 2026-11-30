import Link from 'next/link';
import { db } from '@/prisma/db';
import { requireLearner } from '@/lib/require-learner';

export default async function LearnerRewardsPage() {
  const auth = await requireLearner();
  if (!auth.success) return <main className="learner-library">Sign in to see your rewards.</main>;
  let record: Record<string, unknown> | null = null;
  try {
    const runtime = await db.connect();
    try { for await (const row of runtime.query(db.sql.public.GamificationRecord.select('id', 'learnerId', 'totalStars', 'activitiesCompleted', 'currentStreak', 'longestStreak', 'badges', 'unlockedCharacters', 'lastActivityAt', 'createdAt', 'updatedAt').where(({ learnerId }, { eq }) => eq(learnerId, auth.learnerId)).build())) record = row as Record<string, unknown>; }
    finally {
        // Do not close the shared client; it serves later requests.
      }
  } catch { /* Empty reward state until migrations are applied. */ }
  return <main className="learner-library"><Link href="/learner">← Learning space</Link><span className="section-kicker">CELEBRATE YOUR EFFORT</span><h1>My rewards</h1><p>Stars are earned when you finish learning practice. There are no penalties for trying again.</p><div className="progress-summary"><article><span>Stars earned</span><strong>{Number(record?.totalStars ?? 0)} ⭐</strong></article><article><span>Activities completed</span><strong>{Number(record?.activitiesCompleted ?? 0)}</strong></article></div><section className="panel"><h2>Badges</h2><p>{Array.isArray(record?.badges) && record?.badges.length ? record.badges.join(' · ') : 'Your first badge will appear here after a completed activity.'}</p></section></main>;
}
