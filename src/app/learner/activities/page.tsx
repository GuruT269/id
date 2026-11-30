import Link from 'next/link';
import { worlds, resolvePlayable } from '@/lib/platform/curriculum';

export default function ActivitiesPage() {
  return (
    <section>
      <h1>Activities you can play</h1>
      <p>Each one saves your responses, hints, and the kind of help you used. Your teacher decides what the record means.</p>
      {worlds.map((world) => (
        <article key={world.slug} className="sheet">
          <h2>{world.title}</h2>
          <div className="activity-list">
            {world.activityKeys.map((key) => {
              const activity = resolvePlayable(key);
              return activity ? <Link key={key} href={`/learner/activities/${key}`}><strong>{activity.title}</strong><span>{activity.interaction}</span></Link> : null;
            })}
          </div>
        </article>
      ))}
    </section>
  );
}
