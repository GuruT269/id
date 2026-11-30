'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, Save } from 'lucide-react';
import { ageBands, defaultPreferences, environmentOptions, experienceProfiles, type AgeBand, type LearnerPreferences } from '@/lib/experience';

export default function LearnerSettingsPage() {
  const [ageBand, setAgeBand] = useState<AgeBand>('adventure');
  const [preferences, setPreferences] = useState<LearnerPreferences>(defaultPreferences);
  const [preferredTheme, setPreferredTheme] = useState('calm_pastel');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void fetch('/api/learner/profile', { cache: 'no-store' }).then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not load your settings.');
      if (cancelled) return;
      if (ageBands.includes(data.experience)) setAgeBand(data.experience);
      if (data.preferences) setPreferences({ ...defaultPreferences, ...data.preferences });
      setPreferredTheme(data.profile?.preferredTheme || 'calm_pastel');
    }).catch((reason) => { if (!cancelled) setError(reason instanceof Error ? reason.message : 'Could not load your settings.'); }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  function update<K extends keyof LearnerPreferences>(key: K, value: LearnerPreferences[K]) {
    setPreferences((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(''); setSaved(false);
    try {
      const response = await fetch('/api/learner/profile', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ preferredTheme, accessibilityConfig: { ageBand, preferences } }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not save your settings.');
      setSaved(true);
      window.dispatchEvent(new Event('learner-experience-updated'));
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not save your settings.'); }
    finally { setSaving(false); }
  }

  if (loading) return <main className="experience-settings"><p role="status">Loading your preferences…</p></main>;

  return <main className="experience-settings">
    <Link href="/learner" className="settings-back">← Back to learning space</Link>
    <header><span className="section-kicker">YOUR SPACE, YOUR WAY</span><h1>Experience settings</h1><p>Choose the environment and supports that feel comfortable. You can change these any time.</p></header>
    {error && <p className="settings-error" role="alert">{error}</p>}
    {saved && <p className="settings-saved" role="status"><Check size={17}/> Preferences saved for your next visit.</p>}
    <form onSubmit={save}>
      <section className="settings-panel"><span className="settings-step">01 · VISUAL EXPERIENCE</span><h2>Choose a starting style</h2><p>These are starting points. Age ranges are suggestions, not rules.</p>
        <div className="experience-choice-grid">{ageBands.map((band) => { const item = experienceProfiles[band]; return <button type="button" key={band} className={`experience-choice experience-choice-${band} ${ageBand === band ? 'is-selected' : ''}`} aria-pressed={ageBand === band} onClick={() => { setAgeBand(band); setSaved(false); }}><span>{item.character}</span><strong>{item.name}</strong><small>Ages {item.range}</small><p>{item.description}</p></button>; })}</div>
      </section>
      <section className="settings-panel"><span className="settings-step">02 · ENVIRONMENT</span><h2>Pick a favourite place</h2><div className="environment-choice-row">{environmentOptions.map((item) => <button type="button" key={item.key} aria-pressed={preferences.environment === item.key} className={preferences.environment === item.key ? 'is-selected' : ''} onClick={() => update('environment', item.key)}><span>{item.icon}</span>{item.label}</button>)}</div>
        <label className="settings-field">Favourite character<select value={preferences.favoriteCharacter} onChange={(event) => update('favoriteCharacter', event.target.value)}><option value="none">No favourite</option><option value="🦊">Fox guide</option><option value="🦉">Owl guide</option><option value="🐢">Turtle guide</option><option value="🤖">Robot guide</option><option value="🚀">Explorer guide</option></select></label>
      </section>
      <section className="settings-panel"><span className="settings-step">03 · ACCESSIBILITY</span><h2>Adjust how your space feels</h2><div className="settings-toggle-grid">
        <label><span><strong>Sound instructions</strong><small>Allow optional spoken prompts</small></span><input type="checkbox" checked={preferences.soundEnabled} onChange={(event) => update('soundEnabled', event.target.checked)}/></label>
        <label><span><strong>Reduced motion</strong><small>Limit moving and animated effects</small></span><input type="checkbox" checked={preferences.reducedMotion} onChange={(event) => update('reducedMotion', event.target.checked)}/></label>
        <label><span><strong>High contrast</strong><small>Use stronger text and control contrast</small></span><input type="checkbox" checked={preferences.highContrast} onChange={(event) => update('highContrast', event.target.checked)}/></label>
      </div><label className="settings-field">Text size<select value={preferences.textSize} onChange={(event) => update('textSize', event.target.value as LearnerPreferences['textSize'])}><option value="standard">Standard</option><option value="large">Large</option><option value="largest">Extra large</option></select></label>
      <label className="settings-field">Saved colour world<select value={preferredTheme} onChange={(event) => { setPreferredTheme(event.target.value); setSaved(false); }}><option value="calm_pastel">Calm garden</option><option value="animal_world">Animal world</option><option value="space_explorer">Space</option><option value="ocean_adventure">Ocean</option><option value="jungle_safari">Jungle</option><option value="vehicle_world">Vehicles</option></select></label></section>
      <button className="settings-save" disabled={saving} type="submit"><Save size={17}/>{saving ? 'Saving…' : 'Save my experience'}</button>
    </form>
  </main>;
}
