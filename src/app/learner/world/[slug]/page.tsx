import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, BookOpen, Clock3, Target } from 'lucide-react';
import { getActivity } from '@/lib/activities';
import { getDestination } from '@/lib/destinations';
import { BreathingPause } from '@/components/breathing-pause';

export default async function LearningDestinationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const destination = getDestination(slug);
  if (!destination) notFound();

  const activities = destination.activityKeys.map(getActivity).filter((activity) => activity !== null);
  const Icon = destination.icon;

  return <main className="learning-world-page destination-page">
    <header className="world-page-nav"><Link href="/learner/world"><ArrowLeft size={15} /> All worlds</Link><Link href="/learner">My learning space</Link></header>
    <section className={`destination-hero ${destination.tone}`}><span className="destination-hero-icon"><Icon size={35} /><b>{destination.artMark}</b></span><span className="world-kicker">YOUR NEXT STOP</span><h1>{destination.title}</h1><p>{destination.description}</p><div className="destination-objective"><Target size={18} /><span><strong>Today’s focus</strong>{destination.objective}</span></div></section>
    {destination.slug === 'rhythm-and-movement' ? <BreathingPause /> : <section className="destination-activities"><div className="destination-section-heading"><div><span className="world-kicker">PICK AN EXPERIENCE</span><h2>Activities in this world</h2></div><span><BookOpen size={16} /> Progress is saved as you practise</span></div><div className="destination-activity-grid">{activities.map((activity) => <Link href={`/learner/activities/${activity.key}`} className="destination-activity-card" key={activity.key}><span className="destination-activity-icon"><BookOpen size={20} /></span><small>{activity.category}</small><strong>{activity.title}</strong><p>{activity.objective}</p><span className="destination-activity-start">Explore this activity <ArrowRight size={15} /></span><span className="destination-duration"><Clock3 size={13} /> Go at your pace</span></Link>)}</div></section>}
    <footer className="destination-footer"><Link href="/learner/world"><ArrowLeft size={15} /> Choose another world</Link><Link href="/learner/activities">Browse all activities <ArrowRight size={15} /></Link></footer>
  </main>;
}
