'use client';

import { useEffect, useRef, useState } from 'react';
import { breathPatterns, safetyCopy, seatedShapes, standingShapes } from '@/lib/platform/wellbeing';

export function WellbeingOrbit() {
  const [enabled, setEnabled] = useState(true);
  const [posture, setPosture] = useState<'seated' | 'standing'>('seated');
  const [phase, setPhase] = useState<'ready' | 'inhale' | 'exhale' | 'stopped'>('ready');
  const [pattern, setPattern] = useState(breathPatterns[0]);
  const [message, setMessage] = useState(safetyCopy.voluntary);
  const [running, setRunning] = useState(false);
  const stopRef = useRef(false);

  useEffect(() => {
    void fetch('/api/learner/wellbeing', { cache: 'no-store' }).then(async (response) => {
      if (!response.ok) return;
      const payload = await response.json();
      setEnabled(payload.enabled !== false);
      setPosture(payload.posture === 'standing' ? 'standing' : 'seated');
    }).catch(() => undefined);
  }, []);

  function stop() {
    stopRef.current = true;
    setRunning(false);
    setPhase('stopped');
    setMessage('Stopped. You do not have to continue.');
    void fetch('/api/learner/wellbeing', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ activityType: pattern.key, completed: false, stoppedEarly: true, durationSeconds: pattern.inhaleSeconds }) });
  }

  async function startBreath() {
    if (!enabled) return;
    stopRef.current = false;
    setRunning(true);
    setMessage(pattern.cue);
    for (let cycle = 0; cycle < pattern.cycles; cycle += 1) {
      if (stopRef.current) return;
      setPhase('inhale');
      await wait(pattern.inhaleSeconds * 1000);
      if (stopRef.current) return;
      setPhase('exhale');
      await wait(pattern.exhaleSeconds * 1000);
    }
    if (stopRef.current) return;
    setPhase('ready');
    setRunning(false);
    setMessage('That pause is finished. Nothing was scored.');
    await fetch('/api/learner/wellbeing', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ activityType: pattern.key, completed: true, durationSeconds: (pattern.inhaleSeconds + pattern.exhaleSeconds) * pattern.cycles }) });
  }

  async function markShape(key: string) {
    setMessage('Saved as voluntary participation. This is not an assessment.');
    await fetch('/api/learner/wellbeing', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ activityType: key, completed: true, durationSeconds: 30 }) });
  }

  const shapes = posture === 'standing' ? standingShapes : seatedShapes;
  return (
    <section className="well-grid">
      <div>
        <p>Optional calm break</p>
        <h1>Wellbeing orbit</h1>
        <p className="notice">{safetyCopy.notTherapy} {safetyCopy.stopIfUncomfortable} {safetyCopy.noForce}</p>
        {!enabled ? <p role="status">Your teacher has paused wellbeing activities for now. Other worlds stay open.</p> : null}
        <button className="primary" type="button" onClick={stop}>Stop</button>
      </div>
      <div className="panel">
        <div className="breath" data-phase={phase} aria-live="polite">{phase === 'ready' ? 'Ready' : phase}</div>
        <div className="choice-grid">
          {breathPatterns.map((item) => <button key={item.key} className="choice" type="button" onClick={() => setPattern(item)} aria-pressed={pattern.key === item.key}>{item.title}</button>)}
        </div>
        <button className="primary" type="button" disabled={!enabled || running} onClick={() => void startBreath()}>Begin {pattern.title}</button>
        <h2>{posture === 'standing' ? 'Standing, with a chair nearby' : 'Seated shapes'}</h2>
        {shapes.map((shape) => (
          <article key={shape.key} className="sheet"><h3>{shape.title}</h3><p>{shape.cue}</p><button type="button" disabled={!enabled} onClick={() => void markShape(shape.key)}>I tried this</button></article>
        ))}
        <p>{message}</p>
      </div>
    </section>
  );
}

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}
