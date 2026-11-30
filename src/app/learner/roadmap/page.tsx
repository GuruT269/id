import Link from 'next/link';
import { roadmapStages, worlds } from '@/lib/platform/curriculum';

export default function RoadmapPage() {
  return (
    <section>
      <h1>Your roadmap</h1>
      <p>Domain, skill, objective, activity, evidence, review, then a teacher-chosen next step. You can revisit and repeat. A dotted branch means another way to practise the same idea.</p>
      <div className="journey">{roadmapStages.map((stage) => <span key={stage}>{stage}</span>)}</div>
      {worlds.map((world) => (
        <article key={world.slug} className="sheet">
          <h2>{world.title}</h2>
          <p>{world.skill} → {world.objective}</p>
          <p>Main path: {world.activityKeys[0]}. Alternative: repeat with a hint, or try {world.activityKeys[1] ?? world.activityKeys[0]}.</p>
          <Link href={`/learner/world/${world.slug}`}>Enter</Link>
        </article>
      ))}
    </section>
  );
}
