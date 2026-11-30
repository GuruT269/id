'use client';

import Link from 'next/link';
import { Luma } from '@/components/orbit/mascot';

const roles = [
  { href: '/learner/auth', title: 'Learner', text: 'A moving world of practice, stories, and calm pauses.' },
  { href: '/teacher/login', title: 'Teacher', text: 'Evidence, assignments, and recommendations you approve.' },
  { href: '/parent/login', title: 'Parent', text: 'Milestones, home activities, and consent you control.' },
];

export function Landing() {
  return (
    <main className="gate">
      <div className="starfield" aria-hidden="true" />
      <header className="gate-nav">
        <Link className="brand" href="/"><span className="mark">S</span><span><b>SAMANVAYA</b><small>NCET · learning orbit</small></span></Link>
        <nav aria-label="Choose a space"><Link href="/learner/auth">Enter</Link></nav>
      </header>
      <section className="gate-hero">
        <div>
          <p>Nagarjuna College of Engineering and Technology</p>
          <h1>Power, ready to launch.</h1>
          <p>Three connected spaces share one learning record. Learners explore. Teachers decide the next step. Families see only what has been approved.</p>
          <div className="role-row">
            {roles.map((role) => (
              <Link key={role.href} className="role-link" href={role.href}>
                <strong>{role.title}</strong>
                <span>{role.text}</span>
              </Link>
            ))}
          </div>
        </div>
        <div className="orbit-stage" aria-hidden="true">
          <div className="ring" />
          <Luma greeting="Hello" />
        </div>
      </section>
    </main>
  );
}
