import Link from 'next/link';
import { ArrowLeft, ArrowRight, Compass } from 'lucide-react';
import { destinations } from '@/lib/destinations';

export const instant = false;

export default function LearningWorldPage() {
  return <main className="learning-world-page">
    <header className="world-page-nav"><Link href="/learner">← My learning space</Link><span>SAMANVAYA · EXPLORE</span></header>
    <section className="world-page-hero"><span className="world-kicker"><Compass size={15} /> CHOOSE A PATH</span><h1>Where would you like to explore?</h1><p>Every place has activities to try. You can choose a favourite, ask for a hint or come back another day.</p></section>
    <section className="world-route-grid" aria-label="Learning worlds">
      {destinations.map((destination) => { const Icon = destination.icon; return <Link className={`world-route-card ${destination.tone}`} href={`/learner/world/${destination.slug}`} key={destination.slug}>
        <span className="world-route-symbol"><Icon size={27} /><b>{destination.artMark}</b></span><span className="world-route-copy"><strong>{destination.title}</strong><small>{destination.shortDescription}</small></span><ArrowRight className="world-route-arrow" size={18} />
      </Link>; })}
    </section>
    <p className="world-page-footnote"><ArrowLeft size={14} /> There is no right order. Choose what feels interesting today.</p>
  </main>;
}
