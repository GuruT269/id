import Link from 'next/link';
import { notFound } from 'next/navigation';
import { resolvePlayable, worldBySlug } from '@/lib/platform/curriculum';

export default async function WorldPage({ params }: PageProps<'/learner/world/[slug]'>) {
  const { slug } = await params;
  const world = worldBySlug(slug);
  if (!world) notFound();
  return (
    <section className="world-banner" style={{ background: `linear-gradient(135deg, ${world.hue}, ${world.accent})` }}>
      <div>
        <p>{world.kannada}</p>
        <h1>{world.title}</h1>
        <p>{world.promise}</p>
        <p>Skill: {world.skill}. Objective: {world.objective}</p>
        <div className="activity-list">
          {world.activityKeys.map((key) => {
            const activity = resolvePlayable(key);
            if (!activity) return null;
            return <Link key={key} href={`/learner/activities/${key}`}><strong>{activity.title}</strong><span>{activity.objective}</span></Link>;
          })}
        </div>
      </div>
    </section>
  );
}
