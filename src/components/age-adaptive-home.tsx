'use client';

import Link from 'next/link';
import { ArrowRight, AudioLines, Check, FlaskConical, Map, Target } from 'lucide-react';
import { useMemo, useState, type CSSProperties } from 'react';
import { useLearnerData } from '@/hooks/use-learner-data';
import { activities } from '@/lib/activities';
import { environmentOptions, experienceProfiles, type AgeBand } from '@/lib/experience';
import { decideNextActivity } from '@/lib/adaptation';

const categoryIcons: Record<string, string> = {
  'Language and communication': '💬',
  'Basic mathematics': '🔢',
  'Memory and recognition': '🧠',
  'Problem solving': '🧩',
  'Daily living skills': '🧺',
  'Visual perception': '🎨',
  'Everyday independence': '🧭',
};

const orders: Record<AgeBand, string[]> = {
  early: ['object-identification', 'shapes', 'colors', 'picture-match', 'counting'],
  adventure: ['story-next', 'nature-sort', 'picture-match', 'sequencing', 'memory-pairs'],
  creative: ['creative-canvas', 'color-lab', 'nature-sort', 'story-next', 'shapes'],
  independent: ['money-smart', 'travel-planner', 'workday-planner', 'daily-routine', 'creative-canvas'],
};
const palettes: Record<string, string> = {
  calm_pastel: '#47835a', animal_world: '#a05f31', space_explorer: '#6288d5',
  ocean_adventure: '#3287a2', jungle_safari: '#3f8250', vehicle_world: '#bd694f',
};

export function AgeAdaptiveHome() {
  const { profile, gamification, sessions, loading, error } = useLearnerData();
  const [category, setCategory] = useState('All');
  const ageBand = profile?.experience ?? 'adventure';
  const experience = experienceProfiles[ageBand];
  const preferredEnvironment = environmentOptions.find((item) => item.key === profile?.preferences?.environment)
    ?? environmentOptions[ageBand === 'early' ? 0 : ageBand === 'adventure' ? 1 : ageBand === 'creative' ? 2 : 3];
  const orderedActivities = useMemo(() => {
    const order = orders[ageBand];
    const score = (key: string) => { const index = order.indexOf(key); return index < 0 ? order.length : index; };
    return [...activities].sort((a, b) => score(a.key) - score(b.key));
  }, [ageBand]);
  const filtered = orderedActivities.filter((activity) => category === 'All' || activity.category === category);
  const featured = filtered.slice(0, ageBand === 'early' ? 4 : 6);
  const completedKeys = new Set(sessions.filter((session) => session.completed).map((session) => session.activityKey));
  const recentScoredSession = sessions.find((session) => session.completed && session.totalItems > 0);
  const recommendation = recentScoredSession ? decideNextActivity({
    correct: recentScoredSession.correctItems,
    total: recentScoredSession.totalItems,
    attempts: recentScoredSession.attempts,
    assistanceLevel: recentScoredSession.assistanceLevel,
    hints: 0,
    activityKey: recentScoredSession.activityKey,
  }) : null;
  const recommendedActivity = recommendation?.nextActivity ?? orderedActivities[0];

  function speak(text: string) {
    if (!profile?.preferences.soundEnabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-IN';
    utterance.rate = ageBand === 'early' ? 0.82 : 0.96;
    window.speechSynthesis.speak(utterance);
  }

  if (loading) return <div className="age-home-loading" role="status">Loading your personal learning world…</div>;
  if (error) return <section className="age-home-error" role="alert"><h1>Your learning space could not load</h1><p>{error}</p><p>Your account is still safe. Check your connection and refresh this page.</p></section>;

  return <main className={`age-home age-home-${ageBand} age-environment-${preferredEnvironment.key}`} style={{ '--age-accent': palettes[profile?.preferredTheme ?? ''] ?? '#2e7650' } as CSSProperties}>
    <section className="age-home-hero">
      <div className="age-home-copy">
        <span className="age-home-eyebrow">{preferredEnvironment.label.toUpperCase()} · {experience.range}</span>
        <h1>{ageBand === 'early' ? `Hello, ${profile?.displayName || 'Explorer'}!` : ageBand === 'independent' ? `Your next move, ${profile?.displayName || 'Explorer'}.` : `Welcome, ${profile?.displayName || 'Explorer'}.`}</h1>
        <p>{experience.description}</p>
        <div className="age-home-hero-actions">
          <a className="age-home-primary" href="#today">{experience.prompt}<ArrowRight size={17} /></a>
          {profile?.preferences.soundEnabled && <button className="age-home-audio" onClick={() => speak(`Welcome to ${preferredEnvironment.label}. ${experience.prompt}.`)}><AudioLines size={16} /> Listen</button>}
        </div>
      </div>
      <div className="age-home-landscape" aria-hidden="true">
        <div className="age-home-sun"/><div className="age-home-mountain mountain-back"/><div className="age-home-mountain mountain-front"/>
        <div className="age-home-orb">{profile?.preferences.favoriteCharacter && profile.preferences.favoriteCharacter !== 'none' ? profile.preferences.favoriteCharacter : experience.character}</div>
        <span className="landscape-caption">{preferredEnvironment.label}</span>
      </div>
    </section>

    {ageBand === 'early' ? <section className="age-early-guide"><span aria-hidden="true">👋</span><div><strong>Choose a picture</strong><small>There is no rush. A grown-up can explore with you.</small></div><Link href="/learner/settings" aria-label="Ask a grown-up to adjust your space">⚙</Link></section>
      : ageBand === 'adventure' ? <section className="age-map-strip" aria-label="Your learning trail"><Map size={22}/><div><strong>Your island trail</strong><span>{gamification?.activitiesCompleted ?? 0} discoveries so far · each activity is a new stop</span></div><Link href="/learner/world">Open map <ArrowRight size={15}/></Link></section>
        : ageBand === 'creative' ? <section className="age-lab-strip"><span><FlaskConical size={21}/></span><div><strong>Studio status</strong><small>{gamification?.activitiesCompleted ?? 0} experiments saved · pick a project and make it your own</small></div><Link href="/learner/activities/creative-canvas">Open canvas</Link></section>
          : <section className="age-mission-strip"><span><Target size={20}/></span><div><strong>Mission log</strong><small>{gamification?.activitiesCompleted ?? 0} activities completed · choose one useful skill to practice today</small></div><Link href="/learner/progress">View progress</Link></section>}

    <section className="age-home-stats" aria-label="Your learning progress">
      <div><strong>{gamification?.totalStars ?? 0}</strong><span>stars</span></div>
      <div><strong>{gamification?.activitiesCompleted ?? 0}</strong><span>completed</span></div>
      <div><strong>{sessions.length}</strong><span>practice sessions</span></div>
      <Link href="/learner/settings">Personalize your space <ArrowRight size={15}/></Link>
    </section>

    {recommendedActivity && <section className="age-roadmap"><span className="age-roadmap-symbol">{recommendation?.decision === 'REPEAT_WITH_VISUAL_CUE' ? '↺' : recommendation ? '→' : '✦'}</span><div><span className="age-home-eyebrow">OPTIONAL NEXT STEP</span><strong>{recommendedActivity.title}</strong><small>{recommendation?.reason ?? 'Start with a short activity. Your roadmap will adapt as you save practice.'}</small></div><Link href={`/learner/activities/${recommendedActivity.key}`}>Open <ArrowRight size={15}/></Link></section>}

    <section className="age-home-activities" id="today">
      <header><div><span className="age-home-eyebrow">{ageBand === 'early' ? 'PICK A PICTURE' : ageBand === 'adventure' ? 'QUEST BOARD' : ageBand === 'creative' ? 'PROJECT BAY' : 'AVAILABLE MISSIONS'}</span><h2>{ageBand === 'early' ? 'What looks fun?' : ageBand === 'adventure' ? 'Choose your next stop' : ageBand === 'creative' ? 'What would you like to make?' : 'Choose a skill to practice'}</h2></div><Link href="/learner/activities">See all activities <ArrowRight size={15}/></Link></header>
      <div className="age-home-filters" aria-label="Filter activities">
        <button className={category === 'All' ? 'selected' : ''} onClick={() => setCategory('All')}>All</button>
        {[...new Set(activities.map((item) => item.category))].map((item) => <button key={item} className={category === item ? 'selected' : ''} onClick={() => setCategory(item)}>{categoryIcons[item]} {item}</button>)}
      </div>
      <div className="age-home-activity-grid">
        {featured.map((activity, index) => <Link key={activity.key} href={`/learner/activities/${activity.key}`} className={`age-activity-tile tile-${index + 1}`}>
          <span className="age-tile-art" aria-hidden="true">{activity.key === 'creative-canvas' ? '🖍️' : activity.key === 'color-lab' ? '🧪' : activity.key === 'story-next' ? '📖' : activity.key === 'nature-sort' ? '🌿' : activity.key === 'money-smart' ? '💰' : activity.key === 'travel-planner' ? '🚌' : activity.key === 'workday-planner' ? '🪴' : categoryIcons[activity.category] || '✨'}</span>
          <span className="age-tile-meta">{ageBand === 'early' ? 'EXPLORE' : ageBand === 'adventure' ? `STOP ${index + 1}` : ageBand === 'creative' ? 'PROJECT' : 'MISSION'}{completedKeys.has(activity.key) && <span className="age-tile-complete"><Check size={13}/> Done</span>}</span>
          <strong>{activity.title}</strong><small>{activity.objective}</small><span className="age-tile-go">{ageBand === 'early' ? 'Let’s go' : ageBand === 'independent' ? 'Start mission' : ageBand === 'creative' ? 'Open project' : 'Start quest'} <ArrowRight size={15}/></span>
        </Link>)}
      </div>
      {!featured.length && <p>No activities in this area yet. Choose another learning area.</p>}
    </section>

    <section className="age-home-footer"><span>{ageBand === 'early' ? '🌱' : ageBand === 'adventure' ? '🧭' : ageBand === 'creative' ? '💡' : '◈'}</span><div><strong>{ageBand === 'early' ? 'Small choices are big discoveries.' : ageBand === 'adventure' ? 'Your path can change whenever you like.' : ageBand === 'creative' ? 'Ideas grow when you try them.' : 'Progress is built one useful step at a time.'}</strong><small>You can adjust the visual style and accessibility options in settings.</small></div><Link href="/learner/settings">Settings</Link></section>
  </main>;
}
