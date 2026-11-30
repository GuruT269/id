'use client';

import { useEffect, useState } from 'react';

export default function SettingsPage() {
  const [language, setLanguage] = useState<'en' | 'kn'>('en');
  const [textSize, setTextSize] = useState('standard');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [sensoryFriendly, setSensoryFriendly] = useState(false);
  const [theme, setTheme] = useState<'orbit' | 'daylight'>('orbit');
  const [message, setMessage] = useState('');

  useEffect(() => {
    void fetch('/api/learner/profile', { cache: 'no-store' }).then(async (response) => {
      if (!response.ok) return;
      const payload = await response.json();
      const prefs = payload.profile.preferences;
      setLanguage(prefs.language);
      setTextSize(prefs.textSize);
      setReducedMotion(prefs.reducedMotion);
      setHighContrast(prefs.highContrast);
      setSensoryFriendly(prefs.sensoryFriendly);
      setTheme(prefs.theme);
    }).catch(() => undefined);
  }, []);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const response = await fetch('/api/learner/profile', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accessibilityConfig: { preferences: { language, textSize, reducedMotion, highContrast, sensoryFriendly, theme, soundEnabled: !sensoryFriendly } } }),
    });
    setMessage(response.ok ? 'Saved. Refresh if the orbit does not update immediately.' : 'Could not save settings.');
  }

  return (
    <form className="stack" onSubmit={(event) => void save(event)}>
      <h1>Settings</h1>
      <label>Language<select value={language} onChange={(event) => setLanguage(event.target.value as 'en' | 'kn')}><option value="en">English</option><option value="kn">ಕನ್ನಡ</option></select></label>
      <label>Text size<select value={textSize} onChange={(event) => setTextSize(event.target.value)}><option value="standard">Standard</option><option value="large">Large</option><option value="largest">Largest</option></select></label>
      <label>Theme<select value={theme} onChange={(event) => setTheme(event.target.value as 'orbit' | 'daylight')}><option value="orbit">Night orbit</option><option value="daylight">Daylight orbit</option></select></label>
      <label><input type="checkbox" checked={reducedMotion} onChange={(event) => setReducedMotion(event.target.checked)} /> Reduce motion</label>
      <label><input type="checkbox" checked={highContrast} onChange={(event) => setHighContrast(event.target.checked)} /> High contrast</label>
      <label><input type="checkbox" checked={sensoryFriendly} onChange={(event) => setSensoryFriendly(event.target.checked)} /> Sensory-friendly</label>
      <button className="primary" type="submit">Save</button>
      {message ? <p role="status">{message}</p> : null}
    </form>
  );
}
