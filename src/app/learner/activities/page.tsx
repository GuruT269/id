import Link from 'next/link';
import { activities } from '@/lib/activities';

export default function ActivitiesPage() {
  return <main className="learner-library"><span className="section-kicker">CHOOSE ONE TO PRACTICE</span><h1>My activities</h1><p>Each activity has a clear learning goal. Go at your own pace and ask for help when you need it.</p><div className="library-grid">{activities.map((activity, index) => <Link className="library-card" key={activity.key} href={`/learner/activities/${activity.key}`}><span className="library-number">{String(index + 1).padStart(2, '0')}</span><small>{activity.category}</small><strong>{activity.title}</strong><p>{activity.objective}</p><span className="library-start">Start activity →</span></Link>)}</div></main>;
}
