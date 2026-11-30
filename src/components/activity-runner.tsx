'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Volume2 } from 'lucide-react';
import type { ActivityDefinition, ActivityItem } from '@/lib/activities';
import { decideNextActivity } from '@/lib/adaptation';
import { CreativeCanvas, type CreativeMark } from '@/components/creative-canvas';
import { useActivityExperience } from '@/components/activity-experience';
import { ExperienceStudio } from '@/components/experience-studio';

const supportLevels = ['Independent', 'Visual cue', 'Verbal cue', 'Demonstration', 'Guided assistance', 'Teacher-assisted'];
const elapsedSeconds = (startedAt: number) => Math.max(1, Math.round((Date.now() - startedAt) / 1000));
function sessionMetadata(value: unknown): Record<string, unknown> {
  try { return typeof value === 'string' ? JSON.parse(value) : value && typeof value === 'object' ? value as Record<string, unknown> : {}; } catch { return {}; }
}
function hasSavedInteraction(row: Record<string, unknown>) {
  if (Number(row.attempts) > 0) return true;
  const metadata = sessionMetadata(row.metadata);
  return ['placed', 'discovered', 'slots', 'cart', 'mixed', 'choices', 'taps'].some((key) => Array.isArray(metadata[key]) ? (metadata[key] as unknown[]).length > 0 : Boolean(metadata[key]));
}

export function ActivityRunner({ activity }: { activity: ActivityDefinition }) {
  const { soundEnabled, ageBand, environment } = useActivityExperience();
  const [sessionId, setSessionId] = useState('');
  const [index, setIndex] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [hints, setHints] = useState(0);
  const [support, setSupport] = useState(1);
  const [feedback, setFeedback] = useState('Choose an answer when you are ready.');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [error, setError] = useState('');
  const [resumeMetadata, setResumeMetadata] = useState<Record<string, unknown>>({});
  const [previousCreations, setPreviousCreations] = useState<CreativeMark[][]>([]);
  const [completionSummary, setCompletionSummary] = useState('');
  const startTime = useRef(0);
  const sessionInitialization = useRef<Promise<{ id: string; metadata: Record<string, unknown>; attempts: number; correctItems: number; creations: CreativeMark[][] }> | null>(null);
  const item: ActivityItem | undefined = activity.items[index];
  const isCreative = activity.experience === 'creative';

  useEffect(() => {
    let cancelled = false;
    if (!sessionInitialization.current) {
      startTime.current = Date.now();
      sessionInitialization.current = (async () => {
        const response = await fetch('/api/learner/sessions');
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Unable to load activity progress.');
        const sessions = (data.sessions ?? []) as Array<Record<string, unknown>>;
        const creations = activity.key === 'creative-canvas' ? sessions.filter((row) => row.activityKey === activity.key && row.completed === true).flatMap((row) => {
          const metadata = sessionMetadata(row.metadata); return Array.isArray((metadata.creation as Record<string, unknown> | undefined)?.marks) ? [(metadata.creation as { marks: CreativeMark[] }).marks] : [];
        }) : [];
        const activeSessions = sessions.filter((row) => row.activityKey === activity.key && row.completed === false);
        const active = activeSessions.find(hasSavedInteraction) ?? activeSessions[0];
        if (active) {
          const metadata = sessionMetadata(active.metadata);
          return { id: String(active.id), metadata, attempts: Number(active.attempts) || 0, correctItems: Number(active.correctItems) || 0, creations };
        }
        const created = await fetch('/api/learner/sessions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ activityKey: activity.key, category: activity.category, totalItems: activity.totalItems ?? activity.items.length, activityVersion: activity.version, objective: activity.objective, difficulty: activity.difficulty }) });
        const createdData = await created.json();
        if (!created.ok) throw new Error(createdData.error || 'Unable to start activity.');
        return { id: String(createdData.id), metadata: {}, attempts: 0, correctItems: 0, creations };
      })();
    }
    void sessionInitialization.current.then((state) => {
      if (!cancelled) { setSessionId(state.id); setResumeMetadata(state.metadata); setAttempts(state.attempts); setCorrect(state.correctItems); setPreviousCreations(state.creations); }
    }).catch((reason) => {
      if (!cancelled) setError(reason instanceof Error ? reason.message : 'Unable to start activity.');
    });
    return () => { cancelled = true; };
  }, [activity.key, activity.category, activity.items.length, activity.totalItems, activity.version, activity.objective, activity.difficulty]);

  function speak(text: string) {
    if (!soundEnabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = 'en-IN';
    speech.rate = 0.85;
    window.speechSynthesis.speak(speech);
  }

  async function saveCompletion(input: { correctItems?: number; attempts: number; score?: number; starsEarned: number; metadata: Record<string, unknown> }) {
    if (!sessionId) {
      setError('This activity is still getting ready. Please wait a moment and try again.');
      return false;
    }
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/learner/sessions/${sessionId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: true, ...(input.correctItems === undefined ? {} : { correctItems: input.correctItems }), attempts: input.attempts, ...(input.score === undefined ? {} : { score: input.score }), assistanceLevel: support, durationSeconds: elapsedSeconds(startTime.current), starsEarned: input.starsEarned, metadata: input.metadata }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Activity finished but progress could not be saved.');
      setSaved(true);
      setFeedback(isCreative ? 'Your picture and practice session are saved.' : 'Wonderful work. Your progress has been saved.');
      if (!isCreative) speak('Wonderful work. Your progress has been saved.');
      return true;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to save progress.');
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function saveExperienceProgress(input: { correctItems?: number; attempts: number; metadata: Record<string, unknown> }) {
    if (!sessionId || saved) return;
    try {
      const response = await fetch(`/api/learner/sessions/${sessionId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ completed: false, ...(input.correctItems === undefined ? {} : { correctItems: input.correctItems }), attempts: input.attempts, assistanceLevel: support, durationSeconds: elapsedSeconds(startTime.current), starsEarned: 0, metadata: input.metadata }) });
      if (!response.ok) { const result = await response.json(); setError(result.error || 'Progress could not be saved yet.'); }
      else setResumeMetadata(input.metadata);
    } catch { setError('Progress could not be saved yet. Check your connection and continue when ready.'); }
  }

  async function completeExperience(input: { correctItems?: number; attempts: number; metadata: Record<string, unknown> }) {
    setCompletionSummary(typeof input.metadata.endingDescription === 'string' ? input.metadata.endingDescription : typeof input.metadata.objectiveEvidence === 'string' ? input.metadata.objectiveEvidence : 'Your choices and discoveries are saved in your learning progress.');
    const success = await saveCompletion({ correctItems: input.correctItems, attempts: input.attempts, starsEarned: input.correctItems ? 1 : 0, metadata: { ...input.metadata, experience: activity.experience, objective: activity.objective, activityVersion: activity.version } });
    if (success) setFeedback('Your experience and observations have been saved.');
  }

  async function restartExperience() {
    setBusy(true);
    try {
      const response = await fetch('/api/learner/sessions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ activityKey: activity.key, category: activity.category, totalItems: activity.totalItems ?? activity.items.length, activityVersion: activity.version, objective: activity.objective, difficulty: activity.difficulty }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to restart this activity.');
      startTime.current = Date.now();
      setResumeMetadata({}); setSessionId(data.id); setAttempts(0); setCorrect(0); setHints(0); setSaved(false); setError('');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to restart this activity.'); }
    finally { setBusy(false); }
  }

  async function finishChoiceActivity(nextCorrect: number, nextAttempts: number) {
    const adaptation = decideNextActivity({ correct: nextCorrect, total: activity.items.length, attempts: nextAttempts, assistanceLevel: support, hints, activityKey: activity.key });
    const success = await saveCompletion({
      correctItems: nextCorrect,
      attempts: nextAttempts,
      score: Math.round((nextCorrect / activity.items.length) * 100),
      starsEarned: Math.max(1, Math.min(3, nextCorrect - hints)),
      metadata: { experience: activity.experience ?? 'choice', activityVersion: activity.version, objective: activity.objective, difficulty: activity.difficulty, hints, assistanceLabel: supportLevels[support - 1], incorrectResponses: nextAttempts - nextCorrect, outcome: 'completed', adaptation },
    });
    if (success) setFeedback('Wonderful work. Your progress has been saved.');
  }

  async function saveCreativePicture(marks: CreativeMark[]) {
    await saveCompletion({
      correctItems: 0,
      attempts: 0,
      starsEarned: 1,
      metadata: { experience: 'creative', unscored: true, activityVersion: activity.version, objective: activity.objective, assistanceLabel: supportLevels[support - 1], creation: { format: 'samanvaya-vector-v1', marks } },
    });
  }

  function nextExperimentStep() {
    if (index < activity.items.length - 1) {
      setIndex((value) => value + 1);
      setRevealed(false);
      setFeedback('Choose a prediction when you are ready.');
      return;
    }
    void finishChoiceActivity(correct, attempts);
  }

  async function choose(value: string) {
    if (busy || saved || !item) return;
    const nextAttempts = attempts + 1;
    const isCorrect = value === item.answer;
    const nextCorrect = correct + (isCorrect ? 1 : 0);
    setAttempts(nextAttempts);
    setCorrect(nextCorrect);

    if (activity.experience === 'experiment') {
      setRevealed(true);
      setFeedback(isCorrect ? 'Your prediction matches what we observed.' : 'Let’s explore the result together.');
      return;
    }

    if (!isCorrect) {
      setSupport((current) => Math.max(current, 2));
      setFeedback('That is okay. Let’s look again and try another choice.');
      speak('That is okay. Let’s look again and try another choice.');
      return;
    }

    if (index < activity.items.length - 1) {
      setIndex((current) => current + 1);
      setFeedback('That is right. Let’s try the next one.');
      speak('That is right. Let’s try the next one.');
      return;
    }
    await finishChoiceActivity(nextCorrect, nextAttempts);
  }

  function showHint() {
    if (!item) return;
    const level = hints + 1;
    setHints(level);
    setSupport((current) => Math.max(current, 2));
    const hint = level === 1
      ? 'Hint: look carefully at the picture and the choices.'
      : `Hint: the answer begins with “${item.answer.slice(0, 1)}”. Take your time.`;
    setFeedback(hint);
    speak(hint);
  }

  const progressWidth = activity.items.length ? `${((index + 1) / activity.items.length) * 100}%` : '0%';

  const immersive = ['explore', 'build', 'simulate', 'story', 'experiment', 'move'].includes(activity.experience ?? '');
  return <main className={`activity-player activity-player-${ageBand} activity-environment-${environment} ${immersive ? 'activity-immersive' : ''}`}>
    <header className="activity-player-head"><Link href="/learner/world">← Learning world</Link><span>SAMANVAYA · LEARNING SPACE</span><nav><Link href="/learner/activities">Activity home</Link><Link href="/learner/settings">Accessibility</Link></nav></header>
    <section className="activity-player-card">
      <div className="player-kicker">{activity.category}{isCreative ? ' · Open creation' : ` · Activity ${index + 1} of ${activity.items.length}`}</div>
      <h1>{activity.title}</h1>
      <p className="player-objective"><strong>Today we are practicing:</strong> {activity.objective}</p>
      <p className="player-instructions">{activity.instructions}</p>
      <button className="listen-button" onClick={() => speak(`${activity.title}. ${activity.instructions}${item ? `. ${item.scene ?? ''} ${item.prompt}` : ''}`)} type="button"><Volume2 size={17} /> Listen to instructions</button>

      {immersive ? saved ? <section className="activity-finished"><h2>Your experience is saved</h2><p>{completionSummary}</p><Link className="primary-action" href="/learner/progress">See my progress</Link><Link className="restart-activity-link" href={`/learner/activities/${activity.key}`}>Explore again <ArrowRight size={15}/></Link></section> : sessionId ? <ExperienceStudio key={sessionId} activity={activity} soundEnabled={soundEnabled} ageBand={ageBand} resume={resumeMetadata} onProgress={(p) => void saveExperienceProgress(p)} onComplete={(p) => void completeExperience(p)} onSpeak={speak} onRestart={() => void restartExperience()} /> : <div className="studio-pause" role="status"><p>Preparing your learning space…</p></div> : isCreative ? <>
        {!sessionId ? <div className="studio-pause" role="status"><p>Preparing your creative space…</p></div> : !saved ? <CreativeCanvas busy={busy} savedCreations={previousCreations} onSave={(marks) => void saveCreativePicture(marks)} /> : <section className="activity-finished"><span>✦</span><h2>Your picture is saved</h2><p>This creative activity was recorded without a right-or-wrong score.</p><Link className="primary-action" href="/learner/progress">See my progress</Link><button className="restart-activity-link" type="button" onClick={() => void restartExperience()}>Make another picture <ArrowRight size={15} /></button></section>}
      </> : <>
        <div className="player-progress" aria-label={`Activity progress ${index + 1} of ${activity.items.length}`}><span style={{ width: progressWidth }} /></div>
        {!saved && item ? <>
          {activity.experience === 'story' && item.scene && <div className="story-scene"><span className="story-scene-mark">📖</span><p>{item.scene}</p></div>}
          {activity.experience === 'scenario' && item.scene && <div className="story-scene practical-scenario"><span className="story-scene-mark">◈</span><p>{item.scene}</p></div>}
          {activity.experience === 'experiment' && item.visual && <div className="experiment-materials" aria-label={`Experiment materials ${item.visual}`}>{item.visual}</div>}
          <h2 className={`activity-prompt ${activity.experience === 'sorting' ? 'sorting-prompt' : ''}`}>{item.prompt}</h2>
          {!revealed ? <div className={`answer-grid ${activity.experience === 'sorting' ? 'sorting-options' : ''}`}>
            {item.options.map((option) => <button key={option} disabled={!sessionId || busy} onClick={() => void choose(option)} type="button">{option}</button>)}
          </div> : <div className="experiment-reveal"><span aria-hidden="true">🧪</span><p>{item.reveal}</p><button type="button" onClick={nextExperimentStep} disabled={busy}>{index < activity.items.length - 1 ? 'Try the next experiment' : 'Finish this activity'} <ArrowRight size={16} /></button></div>}
          <p className="player-feedback" aria-live="polite">{feedback}</p>
          {!revealed && <div className="support-controls"><button type="button" onClick={showHint}>Show me a hint</button><button type="button" onClick={() => speak(`${activity.instructions} ${item.scene ?? ''} ${item.prompt}`)}>Repeat instruction</button></div>}
        </> : null}
        {saved && <section className="activity-finished"><span>🌟</span><h2>You did it!</h2><p>{correct} of {activity.items.length} responses were correct. We saved your practice and support details.</p><p>Next idea: {decideNextActivity({ correct, total: activity.items.length, attempts, assistanceLevel: support, hints, activityKey: activity.key }).nextActivity.title}. Choose it only if you want to keep practicing.</p><Link className="primary-action" href="/learner/progress">See my progress</Link><Link className="restart-activity-link" href={`/learner/activities/${activity.key}`}>Try this activity again <ArrowRight size={15} /></Link></section>}
      </>}
      {error && <p className="form-error" role="alert">{error}</p>}
      <p className="muted-note">Take your time. You can stop whenever you want. Response time is not a measure of ability.</p>
    </section>
  </main>;
}
