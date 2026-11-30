'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, useReducedMotion } from 'framer-motion';
import { Luma } from '@/components/orbit/mascot';
import { worlds } from '@/lib/platform/curriculum';
import { experienceProfiles, type AgeBand } from '@/lib/experience';
import { t, type Language } from '@/lib/platform/i18n';

type Payload = {
  profile: { displayName: string; experience: AgeBand; preferences: { language: Language }; accessibilityConfig: unknown };
  gamification: { totalStars: number; activitiesCompleted: number };
  stats: { totalSessions: number; completedSessions: number };
};

export function HomeWorld() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [data, setData] = useState<Payload | null>(null);
  const [assignments, setAssignments] = useState<Array<Record<string, unknown>>>([]);
  const [sessions, setSessions] = useState<Array<Record<string, unknown>>>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    void Promise.all([
      fetch('/api/learner/profile', { cache: 'no-store' }),
      fetch('/api/learner/assignments', { cache: 'no-store' }),
      fetch('/api/learner/sessions', { cache: 'no-store' }),
    ]).then(async ([profileRes, assignmentRes, sessionRes]) => {
      if (profileRes.status === 401) { router.replace('/learner/auth'); return; }
      const profile = await profileRes.json();
      if (!profileRes.ok) throw new Error(profile.error || 'Profile unavailable');
      const config = typeof profile.profile.accessibilityConfig === 'string' ? JSON.parse(profile.profile.accessibilityConfig) : profile.profile.accessibilityConfig;
      if (!config?.onboardingComplete) { router.replace('/learner/onboarding'); return; }
      setData(profile);
      if (assignmentRes.ok) setAssignments((await assignmentRes.json()).assignments ?? []);
      if (sessionRes.ok) setSessions((await sessionRes.json()).sessions ?? []);
    }).catch((reason: Error) => setError(reason.message));
  }, [router]);

  if (error) return <p className="notice" role="alert">{error}</p>;
  if (!data) return <p>Opening your world…</p>;
  const language = data.profile.preferences.language ?? 'en';
  const profile = experienceProfiles[data.profile.experience];
  const resume = sessions.find((item) => item.completed !== true);
  const done = new Set(sessions.filter((item) => item.completed === true).map((item) => String(item.activityKey)));

  return (
    <section className="home-grid">
      <div>
        <p>{t(language, 'welcome')}</p>
        <h1 className="display">{data.profile.displayName}</h1>
        <p>{profile.prompt}. {profile.description} <em>{t(language, 'notAbility')}</em></p>
        <div className="panel">
          <strong>Today</strong>
          <p>{assignments.find((item) => item.status === 'ASSIGNED') ? `Assigned: ${String(assignments.find((item) => item.status === 'ASSIGNED')?.objective)}` : 'No assigned activity yet. You can still explore a world.'}</p>
          {resume ? <Link className="primary" href={`/learner/activities/${String(resume.activityKey)}`}>Resume {String(resume.activityKey)}</Link> : <Link className="primary" href="/learner/world">Choose a world</Link>}
          <p>{data.stats.completedSessions} activities saved · {data.gamification.totalStars} stars. Stars mark participation, not rank.</p>
        </div>
        <div className="planet-map" aria-label="Learning worlds">
          {worlds.map((world, index) => (
            <motion.div key={world.slug} whileHover={reduce ? undefined : { y: -6 }} style={{ display: 'contents' }}>
              <Link className="planet" href={`/learner/world/${world.slug}`} style={{ background: `radial-gradient(circle at 30% 20%, ${world.accent}, ${world.hue})` }}>
                <small>{language === 'kn' ? world.kannada : world.motif}</small>
                <strong>{language === 'kn' ? world.kannada : world.title}</strong>
                <span>{world.activityKeys.filter((key) => done.has(key)).length}/{world.activityKeys.length} visited</span>
                <span className="sr-only">{index + 1}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
      <aside>
        <Luma greeting={data.profile.experience === 'independent' ? 'Ready' : 'Hi'} />
        <div className="panel">
          <h2>Road ahead</h2>
          <div className="journey">
            {['Domain', 'Skill', 'Objective', 'Activity', 'Evidence', 'Review', 'Next'].map((stage) => (
              <span key={stage} data-on={stage === 'Activity' && done.size > 0 ? 'true' : 'false'}>{stage}</span>
            ))}
          </div>
          <Link href="/learner/roadmap">Open the full path</Link>
          <p><Link href="/learner/wellbeing">Wellbeing orbit</Link> is optional. Stop any time.</p>
        </div>
      </aside>
    </section>
  );
}
