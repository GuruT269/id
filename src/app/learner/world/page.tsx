import Link from 'next/link';
import { worlds, wellbeingWorld } from '@/lib/platform/curriculum';

export default function WorldsPage() {
  return (
    <section>
      <h1>Seven worlds, plus a quiet orbit</h1>
      <div className="planet-map">
        {worlds.map((world) => (
          <Link key={world.slug} className="planet" href={`/learner/world/${world.slug}`} style={{ background: `radial-gradient(circle at 30% 20%, ${world.accent}, ${world.hue})` }}>
            <small>{world.kannada}</small>
            <strong>{world.title}</strong>
            <span>{world.promise}</span>
          </Link>
        ))}
      </div>
      <p><Link href="/learner/wellbeing">{wellbeingWorld.title}</Link> — {wellbeingWorld.promise}</p>
    </section>
  );
}
