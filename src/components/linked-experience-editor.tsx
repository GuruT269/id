'use client';

import { useState } from 'react';
import { Check, Save } from 'lucide-react';
import { ageBands, defaultPreferences, environmentOptions, experienceProfiles, readAccessibilityConfig, resolveAgeBand, resolvePreferences, type AgeBand, type LearnerPreferences } from '@/lib/experience';

export function LinkedExperienceEditor({ role, learnerId, accessibilityConfig }: { role: 'TEACHER' | 'PARENT'; learnerId: string; accessibilityConfig: unknown }) {
  const savedConfig = readAccessibilityConfig(accessibilityConfig);
  const [ageBand, setAgeBand] = useState<AgeBand>(resolveAgeBand(savedConfig));
  const [preferences, setPreferences] = useState<LearnerPreferences>({ ...defaultPreferences, ...resolvePreferences(savedConfig) });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  function change<K extends keyof LearnerPreferences>(key: K, value: LearnerPreferences[K]) { setPreferences((current) => ({ ...current, [key]: value })); setMessage(''); }
  async function save() {
    setBusy(true); setError(''); setMessage('');
    try {
      const response = await fetch(`/api/${role.toLowerCase()}/learners/${learnerId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ageBand, preferences }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not update this experience.');
      setMessage('Experience settings saved.');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not update this experience.'); }
    finally { setBusy(false); }
  }
  return <section className="panel linked-experience-editor"><span className="role-eyebrow">PERSONALISED LEARNING SPACE</span><h2>Adjust the experience</h2><p>Choose a visual starting point and accessibility supports with the learner.</p><div className="experience-choice-grid">{ageBands.map((band) => <button type="button" key={band} aria-pressed={ageBand === band} className={`experience-choice ${ageBand === band ? 'is-selected' : ''}`} onClick={() => setAgeBand(band)}><span>{experienceProfiles[band].character}</span><strong>{experienceProfiles[band].name}</strong><small>Ages {experienceProfiles[band].range}</small></button>)}</div><div className="settings-toggle-grid"><label><span><strong>Sound prompts</strong></span><input type="checkbox" checked={preferences.soundEnabled} onChange={(event) => change('soundEnabled', event.target.checked)}/></label><label><span><strong>Reduced motion</strong></span><input type="checkbox" checked={preferences.reducedMotion} onChange={(event) => change('reducedMotion', event.target.checked)}/></label><label><span><strong>High contrast</strong></span><input type="checkbox" checked={preferences.highContrast} onChange={(event) => change('highContrast', event.target.checked)}/></label></div><div className="linked-experience-controls"><label>Text size<select value={preferences.textSize} onChange={(event) => change('textSize', event.target.value as LearnerPreferences['textSize'])}><option value="standard">Standard</option><option value="large">Large</option><option value="largest">Extra large</option></select></label><label>Favourite environment<select value={preferences.environment} onChange={(event) => change('environment', event.target.value)}>{environmentOptions.map((option) => <option key={option.key} value={option.key}>{option.label}</option>)}</select></label></div><button className="settings-save" disabled={busy} onClick={() => void save()}><Save size={16}/>{busy ? 'Saving…' : 'Save adjustments'}</button>{message && <span className="settings-saved"><Check size={15}/>{message}</span>}{error && <span className="settings-error" role="alert">{error}</span>}</section>;
}
