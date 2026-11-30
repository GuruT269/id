'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { assistanceCategories, type ActivitySpec, type AssistanceCategory } from '@/lib/platform/curriculum';
import { decideNextActivity } from '@/lib/adaptation';

type Props = { activityKey: string; preview?: boolean; initial?: ActivitySpec };

export function ActivityStage({ activityKey, preview = false, initial }: Props) {
  const [activity, setActivity] = useState<ActivitySpec | null>(initial ?? null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [hints, setHints] = useState(0);
  const [responses, setResponses] = useState<string[]>([]);
  const [support, setSupport] = useState<AssistanceCategory>('independent');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [order, setOrder] = useState<string[]>([]);
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [basket, setBasket] = useState<string[]>([]);
  const [taps, setTaps] = useState(0);
  const [lit, setLit] = useState(false);
  const [selected, setSelected] = useState('');
  const started = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);

  useEffect(() => {
    started.current = Date.now();
  }, []);

  useEffect(() => {
    if (initial) return;
    void fetch(`/api/activities/${activityKey}`, { cache: 'no-store' }).then(async (response) => {
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Activity unavailable');
      setActivity(payload.activity);
      if (payload.activity.sequence) setOrder([...payload.activity.sequence].sort(() => Math.random() - 0.5));
    }).catch((reason: Error) => setError(reason.message));
  }, [activityKey, initial]);

  useEffect(() => {
    if (!activity || preview || sessionId) return;
    void fetch('/api/learner/sessions', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ activityKey: activity.key, category: activity.domainKey, totalItems: activity.items.length || activity.sequence?.length || activity.sortPairs?.length || 1, activityVersion: '1', objective: activity.objective, difficulty: activity.difficulty }),
    }).then(async (response) => {
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not start saving this activity.');
      setSessionId(payload.id);
    }).catch((reason: Error) => setError(reason.message));
  }, [activity, preview, sessionId]);

  const item = activity?.items[index];
  const beats = useMemo(() => activity?.rhythm?.filter((beat) => beat === 1).length ?? 0, [activity]);

  function speak(text: string) {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  }

  async function recordAssistance(category: AssistanceCategory) {
    setSupport(category);
    if (!sessionId) return;
    await fetch('/api/learner/assistance', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId, category, source: category === 'observer_physical' ? 'observer' : 'learner' }) });
  }

  async function finish(nextCorrect: number, nextAttempts: number, metadata: Record<string, unknown>) {
    if (!activity) return;
    const adaptation = decideNextActivity({ correct: nextCorrect, total: Math.max(1, activity.items.length || 1), attempts: nextAttempts, assistanceLevel: Math.max(1, assistanceCategories.indexOf(support) + 1), hints, activityKey: activity.key });
    if (preview || !sessionId) {
      setDone(true);
      setMessage(`${activity.feedback.success} Preview only — nothing was saved.`);
      return;
    }
    const response = await fetch(`/api/learner/sessions/${sessionId}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        completed: true,
        correctItems: nextCorrect,
        attempts: nextAttempts,
        score: nextAttempts ? Math.round((nextCorrect / Math.max(1, nextAttempts)) * 100) : 0,
        assistanceLevel: Math.max(1, assistanceCategories.indexOf(support) + 1),
        durationSeconds: elapsedSince(started.current),
        starsEarned: 1,
        metadata: { ...metadata, hints, responses, assistance: support, objective: activity.objective, adaptation, reviewRequired: true },
      }),
    });
    const payload = await response.json();
    if (!response.ok) { setError(payload.error || 'Could not save.'); return; }
    setDone(true);
    setMessage(`${activity.feedback.success} Your teacher reviews what this means. Suggested next practice: ${adaptation.nextActivity.title}.`);
  }

  async function choose(value: string) {
    if (!activity || !item || done) return;
    const nextAttempts = attempts + 1;
    const isCorrect = value === item.answer;
    const nextCorrect = correct + (isCorrect ? 1 : 0);
    setAttempts(nextAttempts);
    setCorrect(nextCorrect);
    setResponses((current) => [...current, value]);
    if (!isCorrect && activity.interaction !== 'experiment') {
      setMessage(activity.feedback.retry);
      return;
    }
    if (activity.interaction === 'experiment') setMessage(item.reveal || activity.feedback.success);
    if (index < activity.items.length - 1) { setIndex(index + 1); if (activity.interaction !== 'experiment') setMessage('Next one when you are ready.'); return; }
    await finish(nextCorrect, nextAttempts, { experience: activity.interaction });
  }

  async function checkSequence() {
    if (!activity?.sequence) return;
    const good = order.join('|') === activity.sequence.join('|');
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    if (!good) { setMessage(activity.feedback.retry); return; }
    await finish(activity.sequence.length, nextAttempts, { experience: 'sequence', order });
  }

  async function checkSort() {
    if (!activity?.sortPairs) return;
    const good = activity.sortPairs.every((pair) => placed[pair.item] === pair.zone);
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    if (!good) { setMessage(activity.feedback.retry); return; }
    await finish(activity.sortPairs.length, nextAttempts, { experience: 'sort', placed });
  }

  async function checkBuild() {
    if (!activity?.sequence) return;
    const built = Object.keys(placed).sort().map((key) => placed[key]);
    const good = built.join('|') === activity.sequence.join('|');
    if (!good) { setMessage(activity.feedback.retry); setAttempts((value) => value + 1); return; }
    await finish(activity.sequence.length, attempts + 1, { experience: 'build', built });
  }

  async function checkShop() {
    if (!activity?.shopItems || !activity.budget) return;
    const spent = activity.shopItems.filter((item) => basket.includes(item.name)).reduce((sum, item) => sum + item.price, 0);
    if (spent > activity.budget) { setMessage('That is more than the practice budget. Remove something.'); return; }
    await finish(1, attempts + 1, { experience: 'shop', basket, spent, budget: activity.budget });
  }

  async function checkRhythm() {
    const close = Math.abs(taps - beats) <= 1;
    if (!close) { setMessage('Listen once more, then tap the same number of beats.'); setTaps(0); setAttempts((value) => value + 1); return; }
    await finish(beats, attempts + 1, { experience: 'rhythm', taps, beats });
  }

  function playRhythm() {
    if (!activity?.rhythm) return;
    let delay = 0;
    activity.rhythm.forEach((beat) => {
      window.setTimeout(() => setLit(beat === 1), delay);
      delay += 450;
    });
    window.setTimeout(() => setLit(false), delay);
  }

  function draw(event: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    if (event.type === 'pointerdown') { drawing.current = true; ctx.beginPath(); ctx.moveTo(x, y); }
    if (event.type === 'pointermove' && drawing.current) { ctx.lineTo(x, y); ctx.strokeStyle = '#7c5cff'; ctx.lineWidth = 6; ctx.stroke(); }
    if (event.type === 'pointerup') drawing.current = false;
  }

  if (error) return <p className="notice" role="alert">{error}</p>;
  if (!activity) return <p>Loading the activity…</p>;
  const showChoices = ['choice', 'story', 'scenario', 'experiment', 'audio'].includes(activity.interaction);

  return (
    <main className="stage">
      <div className="stage-top">
        <Link href="/learner/activities">← Activities</Link>
        <button className="text-btn" type="button" onClick={() => speak(item?.prompt || activity.instructions)}>{activity.accessibility.tts ? 'Hear this' : 'Text only'}</button>
        <Link href="/learner">Stop</Link>
      </div>
      <p>{activity.domainKey} · {activity.interaction} · a teacher reviews this</p>
      <h1>{activity.title}</h1>
      <p>{activity.instructions}</p>
      <p><strong>Objective.</strong> {activity.objective}</p>
      {done ? <div className="panel" role="status"><p>{message}</p><Link className="primary" href="/learner/world">Back to worlds</Link></div> : null}
      {!done && showChoices && item ? (
        <section>
          {item.scene ? <p>{item.scene}</p> : null}
          <h2>{activity.interaction === 'audio' ? 'Hear the word, then choose' : item.prompt}</h2>
          {activity.interaction === 'audio' ? <button className="primary" type="button" onClick={() => speak(item.prompt)}>Hear “{item.prompt}”</button> : null}
          <div className="choice-grid">
            {item.options.map((option) => <button className="choice" type="button" key={option} onClick={() => void choose(option)}>{option}</button>)}
          </div>
          {activity.interaction === 'experiment' && message ? <button className="primary" type="button" onClick={() => void (index < activity.items.length - 1 ? setIndex(index + 1) : finish(correct, attempts, { experience: 'experiment' }))}>Continue</button> : null}
        </section>
      ) : null}
      {!done && activity.interaction === 'sequence' && activity.sequence ? (
        <section>
          {order.map((step, stepIndex) => (
            <div className="seq-row" key={`${step}-${stepIndex}`}>
              <span>{step}</span>
              <span>
                <button type="button" onClick={() => setOrder((current) => move(current, stepIndex, -1))} aria-label={`Move ${step} up`}>Up</button>
                <button type="button" onClick={() => setOrder((current) => move(current, stepIndex, 1))} aria-label={`Move ${step} down`}>Down</button>
              </span>
            </div>
          ))}
          <button className="primary" type="button" onClick={() => void checkSequence()}>Check order</button>
        </section>
      ) : null}
      {!done && activity.interaction === 'sort' && activity.zones && activity.sortPairs ? (
        <section>
          <div className="choice-grid">{activity.sortPairs.map((pair) => <button className="choice" type="button" key={pair.item} onClick={() => setSelected(pair.item)} aria-pressed={selected === pair.item}>{pair.item}{placed[pair.item] ? ` → ${placed[pair.item]}` : ''}</button>)}</div>
          <div className="choice-grid">{activity.zones.map((zone) => <button className="choice" type="button" key={zone} onDragOver={(event) => event.preventDefault()} onDrop={() => selected && setPlaced((current) => ({ ...current, [selected]: zone }))} onClick={() => selected && setPlaced((current) => ({ ...current, [selected]: zone }))}>{zone}</button>)}</div>
          <button className="primary" type="button" onClick={() => void checkSort()}>Check places</button>
        </section>
      ) : null}
      {!done && activity.interaction === 'build' && activity.sequence ? (
        <section>
          <p>Target starts with {activity.sequence[0]}. Fill every space.</p>
          {activity.sequence.map((_, slot) => (
            <div className="seq-row" key={slot}><span>Space {slot + 1}: {placed[String(slot)] || 'empty'}</span></div>
          ))}
          <div className="choice-grid">{['🔴', '🔵', '🟢', '🟡'].map((tile) => <button key={tile} className="choice" type="button" onClick={() => { const slot = activity.sequence!.findIndex((_, position) => !placed[String(position)]); if (slot >= 0) setPlaced((current) => ({ ...current, [String(slot)]: tile })); }}>{tile}</button>)}</div>
          <button className="primary" type="button" onClick={() => void checkBuild()}>Check path</button>
        </section>
      ) : null}
      {!done && activity.interaction === 'shop' && activity.shopItems && activity.budget ? (
        <section>
          <p>Practice budget ₹{activity.budget}. Spent ₹{activity.shopItems.filter((entry) => basket.includes(entry.name)).reduce((sum, entry) => sum + entry.price, 0)}.</p>
          {activity.shopItems.map((entry) => (
            <div className="shop-row" key={entry.name}><span>{entry.name} · ₹{entry.price}</span><button type="button" onClick={() => setBasket((current) => current.includes(entry.name) ? current.filter((name) => name !== entry.name) : [...current, entry.name])}>{basket.includes(entry.name) ? 'Remove' : 'Add'}</button></div>
          ))}
          <button className="primary" type="button" onClick={() => void checkShop()}>Finish shop</button>
        </section>
      ) : null}
      {!done && activity.interaction === 'rhythm' ? (
        <section>
          <button className="text-btn" type="button" onClick={playRhythm}>Watch the beat</button>
          <button className="pad" type="button" data-lit={lit ? 'true' : 'false'} onClick={() => setTaps((value) => value + 1)}>Tap</button>
          <p>Taps: {taps}</p>
          <button className="primary" type="button" onClick={() => void checkRhythm()}>I finished the rhythm</button>
        </section>
      ) : null}
      {!done && activity.interaction === 'draw' ? (
        <section>
          <div className="choice-grid">{['Circle', 'Star', 'Wave'].map((shape) => <button key={shape} className="choice" type="button" onClick={() => setMessage(`A ${shape} is a fine place to start.`)}>{shape}</button>)}</div>
          <div className="canvas-wrap"><canvas ref={canvasRef} width={900} height={520} onPointerDown={draw} onPointerMove={draw} onPointerUp={draw} aria-label="Drawing canvas" /></div>
          <button className="primary" type="button" onClick={() => void finish(0, 0, { experience: 'draw', created: true })}>Save my picture</button>
        </section>
      ) : null}
      {!done ? (
        <section className="sheet">
          <p>{message}</p>
          <button type="button" onClick={() => { setHints((value) => value + 1); setMessage(activity.items[index]?.answer ? `Hint: it begins with “${activity.items[index].answer.slice(0, 1)}”.` : 'Hint: try one move, then check.'); }}>Hint</button>
          <fieldset className="assist">
            <legend>What kind of help did you use?</legend>
            {assistanceCategories.map((category) => (
              <label key={category}><input type="radio" name="assistance" checked={support === category} onChange={() => void recordAssistance(category)} /> {category.replaceAll('_', ' ')}</label>
            ))}
          </fieldset>
          <p>Observer-reported physical help is stored separately from camera events.</p>
        </section>
      ) : null}
    </main>
  );
}

function elapsedSince(start: number) {
  return Math.max(0, Math.round((Date.now() - start) / 1000));
}

function move(items: string[], index: number, direction: number) {
  const next = index + direction;
  if (next < 0 || next >= items.length) return items;
  const copy = [...items];
  const [item] = copy.splice(index, 1);
  copy.splice(next, 0, item);
  return copy;
}
