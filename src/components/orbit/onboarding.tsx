'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ageBands, experienceProfiles } from '@/lib/experience';

const interests = ['Stories', 'Animals', 'Music', 'Making', 'Numbers', 'Everyday places'];

export function Onboarding() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState('');
  const [ageBand, setAgeBand] = useState<(typeof ageBands)[number]>('adventure');
  const [language, setLanguage] = useState<'en' | 'kn'>('en');
  const [textSize, setTextSize] = useState<'standard' | 'large' | 'largest'>('standard');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [sensoryFriendly, setSensoryFriendly] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [goal, setGoal] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!consent) { setError('Please confirm that practice can be saved for you and your teacher.'); return; }
    const response = await fetch('/api/learner/profile', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        displayName,
        accessibilityConfig: {
          ageBand,
          onboardingComplete: true,
          interests: picked,
          goal,
          learningRecordConsent: true,
          preferences: { language, textSize, reducedMotion, highContrast, sensoryFriendly, soundEnabled: !sensoryFriendly, theme: 'orbit' },
        },
      }),
    });
    const payload = await response.json();
    if (!response.ok) { setError(payload.error || 'Could not save.'); return; }
    router.replace('/learner');
  }

  return (
    <form className="stage stack" onSubmit={(event) => void save(event)}>
      <p>A short hello</p>
      <h1>Make this orbit yours</h1>
      <label>Name you want to see<input value={displayName} minLength={2} required onChange={(event) => setDisplayName(event.target.value)} /></label>
      <fieldset>
        <legend>Presentation style</legend>
        <p>This changes how screens look and how much writing appears. It is not a level, score, or diagnosis.</p>
        {ageBands.map((band) => (
          <label key={band}><input type="radio" name="band" checked={ageBand === band} onChange={() => setAgeBand(band)} /> {experienceProfiles[band].name} · {experienceProfiles[band].range} · {experienceProfiles[band].description}</label>
        ))}
      </fieldset>
      <label>Language<select value={language} onChange={(event) => setLanguage(event.target.value as 'en' | 'kn')}><option value="en">English</option><option value="kn">ಕನ್ನಡ</option></select></label>
      <label>Text size<select value={textSize} onChange={(event) => setTextSize(event.target.value as typeof textSize)}><option value="standard">Standard</option><option value="large">Large</option><option value="largest">Largest</option></select></label>
      <label><input type="checkbox" checked={reducedMotion} onChange={(event) => setReducedMotion(event.target.checked)} /> Reduce motion</label>
      <label><input type="checkbox" checked={highContrast} onChange={(event) => setHighContrast(event.target.checked)} /> High contrast</label>
      <label><input type="checkbox" checked={sensoryFriendly} onChange={(event) => setSensoryFriendly(event.target.checked)} /> Sensory-friendly: quieter motion and no auto sound</label>
      <fieldset>
        <legend>Interests</legend>
        {interests.map((interest) => <label key={interest}><input type="checkbox" checked={picked.includes(interest)} onChange={() => setPicked((current) => current.includes(interest) ? current.filter((item) => item !== interest) : [...current, interest])} /> {interest}</label>)}
      </fieldset>
      <label>A goal you care about<textarea value={goal} onChange={(event) => setGoal(event.target.value)} /></label>
      <label><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} /> Save my practice so my teacher can review it. Camera and AI stay off until a parent agrees.</label>
      {error ? <p className="notice" role="alert">{error}</p> : null}
      <button className="primary" type="submit">Enter my world</button>
    </form>
  );
}
