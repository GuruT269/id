import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Compass,
  GraduationCap,
  Heart,
  Leaf,
  ShieldCheck,
  Sparkles,
  Sprout,
  UserRound,
} from 'lucide-react';
import { destinations } from '@/lib/destinations';

const roleEntrances = [
  { title: 'Learner', text: 'Explore a world, choose an activity and learn at your own pace.', href: '/learner', icon: BookOpen, tone: 'mint' },
  { title: 'Teacher', text: 'Guide practice with real evidence, observations and thoughtful support.', href: '/teacher', icon: GraduationCap, tone: 'lilac' },
  { title: 'Parent', text: 'Follow approved milestones and find gentle ideas to practise at home.', href: '/parent', icon: UserRound, tone: 'peach' },
];

const journeySteps = [
  { number: '01', title: 'Choose a path', text: 'Start with a familiar interest or try somewhere new.', icon: Compass },
  { number: '02', title: 'Explore together', text: 'Listen, look, make a choice and ask for a hint whenever you need one.', icon: Sparkles },
  { number: '03', title: 'Notice each step', text: 'Practice is saved so learners and their support team can see what happened.', icon: Sprout },
];

export default function Home() {
  return (
    <main className="samanvaya-home">
      <header className="world-header">
        <Link className="world-brand" href="/" aria-label="SAMANVAYA home">
          <span className="world-brand-mark"><Leaf size={21} /></span>
          <span><strong>SAMANVAYA</strong><small>Learning · Growth · Harmony</small></span>
        </Link>
        <nav className="world-nav" aria-label="Main navigation">
          <a href="#destinations">Explore worlds</a>
          <a href="#journey">How it works</a>
          <a href="#community">Our community</a>
        </nav>
        <Link className="world-header-cta" href="/learner">Enter the learning space <ArrowRight size={16} /></Link>
      </header>

      <section className="discovery-hero">
        <div className="discovery-copy">
          <span className="discovery-eyebrow"><Sparkles size={15} /> A place to explore, practise and grow</span>
          <h1>Your next little<br /><em>discovery</em> is waiting.</h1>
          <p>Follow curiosity through stories, nature, patterns and everyday adventures. Every learner can take their time and find their own way.</p>
          <div className="discovery-actions">
            <Link className="world-primary-button" href="/learner/world">Explore the learning worlds <ArrowRight size={18} /></Link>
            <Link className="world-secondary-link" href="/learner">Go to my learning space</Link>
          </div>
          <div className="discovery-promise"><ShieldCheck size={18} /><span>Kind feedback, helpful choices and progress without pressure.</span></div>
        </div>

        <div className="landscape-card" role="img" aria-label="An illustrated learning landscape with a garden, winding path, hills and a smiling sun">
          <div className="landscape-sun"><span>✦</span></div>
          <div className="landscape-cloud cloud-one" /><div className="landscape-cloud cloud-two" />
          <div className="landscape-hill hill-back" /><div className="landscape-hill hill-front" />
          <svg className="landscape-path" viewBox="0 0 620 270" aria-hidden="true">
            <path d="M312 270c-25-39-63-46-39-83 23-34 85-31 78-67-8-36-76-49-58-91 8-19 28-28 46-38" fill="none" stroke="#f4d8a4" strokeWidth="44" strokeLinecap="round" />
            <path d="M312 270c-25-39-63-46-39-83 23-34 85-31 78-67-8-36-76-49-58-91 8-19 28-28 46-38" fill="none" stroke="#ffedc9" strokeWidth="3" strokeDasharray="7 12" strokeLinecap="round" />
          </svg>
          <div className="landscape-tree tree-one"><i /><b /><span /></div>
          <div className="landscape-tree tree-two"><i /><b /><span /></div>
          <div className="landscape-flower flower-one">✿</div><div className="landscape-flower flower-two">✿</div><div className="landscape-flower flower-three">✿</div>
          <div className="landscape-companion"><span className="companion-ear left" /><span className="companion-ear right" /><span className="companion-face"><i /><i /><b /></span><small>Let&apos;s explore!</small></div>
          <div className="landscape-sign"><span>Wonder Garden</span><ArrowRight size={14} /></div>
          <div className="landscape-badge"><Heart size={15} fill="currentColor" /> Your pace, your path</div>
        </div>
      </section>

      <section className="worlds-section" id="destinations">
        <div className="world-section-heading">
          <div><span className="world-kicker">PICK A PLACE TO BEGIN</span><h2>Eight paths. Many ways to learn.</h2></div>
          <p>Each world leads to real activities with clear goals, gentle hints and saved practice.</p>
        </div>
        <div className="destination-grid">
          {destinations.map((destination) => {
            const Icon = destination.icon;
            return <Link href={`/learner/world/${destination.slug}`} className={`destination-card ${destination.tone}`} key={destination.slug}>
              <span className="destination-art"><Icon size={29} strokeWidth={1.8} /><span>{destination.artMark}</span></span>
              <span className="destination-card-copy"><strong>{destination.title}</strong><small>{destination.shortDescription}</small></span>
              <span className="destination-arrow"><ArrowRight size={17} /></span>
            </Link>;
          })}
        </div>
        <Link className="worlds-all-link" href="/learner/world">See all learning worlds <ArrowRight size={16} /></Link>
      </section>

      <section className="journey-section" id="journey">
        <div className="journey-intro"><span className="world-kicker">A GENTLE LEARNING JOURNEY</span><h2>Small steps are worth celebrating.</h2><p>Every activity is designed to invite participation, welcome support and make practice feel safe.</p></div>
        <div className="journey-steps">
          {journeySteps.map((step) => { const Icon = step.icon; return <article className="journey-step" key={step.number}><span className="journey-step-number">{step.number}</span><span className="journey-step-icon"><Icon size={21} /></span><h3>{step.title}</h3><p>{step.text}</p></article>; })}
        </div>
      </section>

      <section className="community-section" id="community">
        <div className="community-heading"><span className="world-kicker">ONE SUPPORTIVE COMMUNITY</span><h2>Every learner has a team.</h2><p>Separate spaces help learners, teachers and parents support the same journey with the right information.</p></div>
        <div className="role-entry-grid">{roleEntrances.map((role) => { const Icon = role.icon; return <article className={`role-entry ${role.tone}`} key={role.title}><span><Icon size={22} /></span><h3>{role.title}</h3><p>{role.text}</p><Link href={role.href}>Open {role.title.toLowerCase()} space <ArrowRight size={16} /></Link></article>; })}</div>
        <p className="community-note"><ShieldCheck size={16} /> Learner information is shared only through authorized relationships and consent.</p>
      </section>

      <footer className="world-footer"><Link className="world-brand" href="/"><span className="world-brand-mark"><Leaf size={20} /></span><span><strong>SAMANVAYA</strong><small>NCET Community Project</small></span></Link><p>A welcoming place for learning, participation and growth.</p><span>Learning · Growth · Harmony</span></footer>
    </main>
  );
}
