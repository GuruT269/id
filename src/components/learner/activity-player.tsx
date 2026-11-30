"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { ActivityDefinition } from "@/lib/activities";
import { assistanceCategories, assistanceLevelFor, clockMs, elapsedSeconds, fullSpec, type AssistanceCategory } from "@/lib/activity-spec";
import { presentActivity } from "@/lib/activity-copy";
import { Celebration } from "@/components/learner/celebration";
import { playCue } from "@/components/learner/sounds";
import { VisionAssist } from "@/components/learner/vision-studio";

type Phase = "play" | "done";

export function ActivityPlayer({ activity }: { activity: ActivityDefinition }) {
  const [locale, setLocale] = useState<"en" | "kn">("en");
  const [sound, setSound] = useState(true);
  useEffect(() => {
    void fetch("/api/learner/profile").then(async (response) => {
      if (!response.ok) return;
      const data = await response.json();
      setLocale(data.profile?.preferences?.language === "kn" ? "kn" : "en");
      setSound(data.profile?.preferences?.soundEnabled !== false);
    }).catch(() => undefined);
  }, []);
  const shown = presentActivity(activity, locale);
  const spec = fullSpec(activity);
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [hints, setHints] = useState(0);
  const [responses, setResponses] = useState<string[]>([]);
  const [assistance, setAssistance] = useState<AssistanceCategory>("independent");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [phase, setPhase] = useState<Phase>("play");
  const [order, setOrder] = useState<string[]>([]);
  const [budget, setBudget] = useState(50);
  const [picked, setPicked] = useState<string[]>([]);
  const [highlight, setHighlight] = useState(0);
  const startedRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    startedRef.current = clockMs();
    void fetch("/api/learner/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        activityKey: activity.key,
        category: activity.category,
        totalItems: activity.items.length || activity.totalItems || 1,
        activityVersion: activity.version,
        objective: activity.objective,
        difficulty: activity.difficulty,
      }),
    }).then(async (response) => {
      const data = await response.json();
      if (!response.ok) setMessage(data.error || "This try could not be saved yet.");
      else setSessionId(data.id);
    }).catch(() => setMessage("This try could not be saved yet."));
  }, [activity]);

  const item = shown.items[index];
  const interaction = activity.experience ?? "choice";

  function speak(text: string) {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  }

  async function finish(nextCorrect: number, nextAttempts: number, nextResponses: string[]) {
    setPhase("done");
    playCue("yes", sound);
    playCue("launch", sound);
    const total = activity.items.length || activity.totalItems || 1;
    const payload = {
      completed: true,
      correctItems: nextCorrect,
      attempts: nextAttempts,
      score: Math.round((nextCorrect / Math.max(1, total)) * 100),
      assistanceLevel: assistanceLevelFor(assistance),
      durationSeconds: elapsedSeconds(startedRef.current),
      starsEarned: assistance === "independent" ? 3 : 2,
      metadata: {
        activityVersion: activity.version,
        objective: activity.objective,
        difficulty: activity.difficulty,
        hints,
        responses: nextResponses,
        assistanceCategory: assistance,
        observerReported: assistance === "observer_physical",
        interaction: spec.interaction,
      },
    };
    if (!sessionId) {
      setMessage("Finished here, but the attempt was not saved.");
      return;
    }
    const response = await fetch(`/api/learner/sessions/${sessionId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    if (!response.ok) setMessage("Finished, but saving the attempt failed.");
  }

  function choose(option: string) {
    if (!item) return;
    const nextAttempts = attempts + 1;
    const good = option === item.answer;
    const nextCorrect = correct + (good ? 1 : 0);
    const nextResponses = [...responses, option];
    setAttempts(nextAttempts);
    setCorrect(nextCorrect);
    setResponses(nextResponses);
    if (index + 1 >= activity.items.length) void finish(nextCorrect, nextAttempts, nextResponses);
    else setIndex(index + 1);
  }

  const places = useMemo(() => ["Soil", "Pond", "Sky", "Tree"], []);
  const nature = useMemo(() => ["Seed", "Fish", "Bird", "Leaf"], []);

  return (
    <section className="ks-play">
      <p className="ks-kicker">{shown.category}</p>
      <h1 className="ks-display" style={{ fontSize: "clamp(2.4rem, 5vw, 4rem)" }}>{shown.title}</h1>
      <p>{shown.instructions}</p>
      <div className="ks-row">
        <button className="ks-button ghost" type="button" onClick={() => { setHints(hints + 1); playCue("tap", sound); setMessage(activity.experience === "creative" ? "Any mark you make is enough." : "Look again at the picture or the first word."); }}>Hint</button>
        <button className="ks-button ghost" type="button" onClick={() => speak(shown.instructions)}>Hear it</button>
        <Link className="ks-button ghost" href="/learner">Stop</Link>
      </div>
      {message && <p role="status">{message}</p>}
      {phase === "done" ? (
        <div className="ks-scene">
          <Celebration muted={!sound} />
          <h2 className="ks-display">You finished this try.</h2>
          <p>{correct} matched responses out of {Math.max(activity.items.length, 1)}. Support recorded: {assistance.replaceAll("_", " ")}. A teacher reviews this before it is treated as a next step.</p>
          <Link className="ks-button" href="/learner">Back to the sky</Link>
        </div>
      ) : interaction === "creative" ? (
        <Creative canvasRef={canvasRef} onSave={() => void finish(1, 1, ["picture"])} />
      ) : interaction === "move" ? (
        <Rhythm onDone={(hits) => void finish(hits, 8, ["rhythm"])} />
      ) : interaction === "sequence" && item ? (
        <div className="ks-scene">
          <p>{item.prompt}</p>
          <p>Your order: {order.join(" → ") || "Tap a step"}</p>
          <div className="ks-options">
            {item.options.filter((option) => !order.includes(option)).map((option) => (
              <button key={option} className="ks-choice" type="button" onClick={() => {
                const next = [...order, option];
                setOrder(next);
                if (next.length === item.options.length) {
                  const good = next.join("|") === item.answer;
                  void finish(good ? 1 : 0, 1, next);
                }
              }}>{option}</button>
            ))}
          </div>
          <button className="ks-button ghost" type="button" onClick={() => setOrder([])}>Reset</button>
        </div>
      ) : interaction === "build" ? (
        <Builder onDone={() => void finish(1, 1, ["pattern"])} />
      ) : interaction === "explore" ? (
        <div className="ks-scene">
          <p>Tap an object, then tap a place.</p>
          <div className="ks-row">{nature.map((name) => <button key={name} className="ks-choice" type="button" aria-pressed={picked[0] === name} onClick={() => setPicked([name])}>{name}</button>)}</div>
          <div className="ks-row">{places.map((place) => <button key={place} className="ks-choice" type="button" onClick={() => { if (!picked[0]) return; const next = [...responses, `${picked[0]}→${place}`]; setResponses(next); setPicked([]); if (next.length >= 4) void finish(4, 4, next); }}>{place}</button>)}</div>
          <p>{responses.join(", ")}</p>
        </div>
      ) : interaction === "simulate" ? (
        <div className="ks-scene">
          <p>Practice budget ₹{budget}. Nothing is really bought.</p>
          <div className="ks-row">
            {[["Notebook", 30], ["Snack", 15], ["Drink", 10]].map(([label, cost]) => (
              <button key={String(label)} className="ks-choice" type="button" onClick={() => setBudget(Math.max(0, budget - Number(cost)))}>{label} ₹{cost}</button>
            ))}
          </div>
          <button className="ks-button" type="button" onClick={() => void finish(budget >= 0 ? 1 : 0, 1, [`budget:${budget}`])}>Finish the shop</button>
        </div>
      ) : item ? (
        <div className="ks-scene">
          {item.scene && <p>{item.scene}</p>}
          {item.visual && <p className="ks-display" style={{ fontSize: "2.4rem" }}>{item.visual}</p>}
          <h2>{item.prompt}</h2>
          <div className="ks-options">
            {item.options.map((option, optionIndex) => (
              <button key={option} className="ks-choice" type="button" aria-pressed={highlight === optionIndex} onClick={() => choose(option)}>{option}</button>
            ))}
            <VisionAssist onAction={(action) => {
              if (!item) return;
              if (action === "hint") { setHints((value) => value + 1); setMessage(locale === "kn" ? "ಚಿತ್ರವನ್ನು ಮತ್ತೆ ನೋಡಿ." : "Look again at the picture."); return; }
              if (action === "next") setHighlight((value) => (value + 1) % item.options.length);
              if (action === "yes") choose(item.options[highlight] ?? item.options[0]);
            }} />
          </div>
          {item.reveal && index > 0 && <p>{activity.items[index - 1]?.reveal}</p>}
        </div>
      ) : <p>This activity has no prompts yet.</p>}
      <label className="ks-field">Support used
        <select value={assistance} onChange={(event) => setAssistance(event.target.value as AssistanceCategory)}>
          {assistanceCategories.map((category) => <option key={category} value={category}>{category.replaceAll("_", " ")}</option>)}
        </select>
      </label>
      <p className="ks-note">Objective: {spec.objective}. A teacher reviews the saved evidence. Speed is not scored.</p>
    </section>
  );
}

function Creative({ canvasRef, onSave }: { canvasRef: React.RefObject<HTMLCanvasElement | null>; onSave: () => void }) {
  const drawingRef = useRef(false);
  function point(event: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }
  return (
    <div className="ks-scene">
      <canvas
        ref={canvasRef}
        className="ks-canvas"
        width={900}
        height={480}
        onPointerDown={(event) => { drawingRef.current = true; const p = point(event); const ctx = canvasRef.current?.getContext("2d"); if (p && ctx) { ctx.strokeStyle = "#7c3aed"; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(p.x, p.y); } }}
        onPointerMove={(event) => { if (!drawingRef.current) return; const p = point(event); const ctx = canvasRef.current?.getContext("2d"); if (p && ctx) { ctx.lineTo(p.x, p.y); ctx.stroke(); } }}
        onPointerUp={() => { drawingRef.current = false; }}
      />
      <button className="ks-button" type="button" onClick={onSave}>Save picture</button>
    </div>
  );
}

function Rhythm({ onDone }: { onDone: (hits: number) => void }) {
  const [step, setStep] = useState(0);
  const pattern = [0, 2, 1, 2];
  return (
    <div className="ks-scene">
      <p>Watch the lit pad, then tap the same one. Pad {pattern[step] + 1} is the next beat.</p>
      <div className="ks-pads">
        {[0, 1, 2].map((pad) => (
          <button key={pad} className={`ks-pad ${pattern[step] === pad ? "on" : ""}`} type="button" aria-label={`Pad ${pad + 1}`} onClick={() => {
            if (pad === pattern[step]) {
              if (step + 1 >= pattern.length) onDone(pattern.length);
              else setStep(step + 1);
            }
          }} />
        ))}
      </div>
    </div>
  );
}

function Builder({ onDone }: { onDone: () => void }) {
  const [slots, setSlots] = useState<(string | null)[]>([null, null, null, null]);
  const tiles = ["Sun", "Leaf", "Sun", "Leaf"];
  return (
    <div className="ks-scene">
      <p>Tap a tile, then it fills the next open space. Drag is optional; buttons work too.</p>
      <div className="ks-row">
        {tiles.map((tile, index) => (
          <button key={`${tile}-${index}`} className="ks-choice" type="button" draggable onDragStart={(event) => event.dataTransfer.setData("text/plain", tile)} onClick={() => {
            const next = [...slots];
            const empty = next.indexOf(null);
            if (empty >= 0) next[empty] = tile;
            setSlots(next);
          }}>{tile}</button>
        ))}
      </div>
      <div className="ks-row" onDragOver={(event) => event.preventDefault()} onDrop={(event) => {
        const tile = event.dataTransfer.getData("text/plain");
        const next = [...slots];
        const empty = next.indexOf(null);
        if (empty >= 0) next[empty] = tile;
        setSlots(next);
      }}>
        {slots.map((slot, index) => <span key={index} className="ks-chip">{slot ?? "open"}</span>)}
      </div>
      <button className="ks-button" type="button" onClick={onDone} disabled={slots.some((slot) => !slot)}>Save pattern</button>
    </div>
  );
}
