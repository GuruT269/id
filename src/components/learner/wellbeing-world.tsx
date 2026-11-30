"use client";

import { useEffect, useState } from "react";
import { t, type Locale } from "@/lib/i18n";

const breaths = [
  { id: "flower", label: "Flower" },
  { id: "clouds", label: "Clouds" },
  { id: "waves", label: "Waves" },
  { id: "circle", label: "Circle" },
] as const;

export function WellbeingWorld() {
  const [enabled, setEnabled] = useState(true);
  const [running, setRunning] = useState(false);
  const [kind, setKind] = useState<(typeof breaths)[number]["id"]>("circle");
  const [posture, setPosture] = useState<"seated" | "standing">("seated");
  const [seconds, setSeconds] = useState(0);
  const [message, setMessage] = useState("");
  const [locale, setLocale] = useState<Locale>("en");

  useEffect(() => {
    void fetch("/api/learner/wellbeing").then(async (response) => {
      const data = await response.json();
      if (data.enabled === false) setEnabled(false);
    }).catch(() => undefined);
    void fetch("/api/learner/profile").then(async (response) => {
      if (!response.ok) return;
      const data = await response.json();
      setLocale(data.profile?.preferences?.language === "kn" ? "kn" : "en");
    }).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  function stop() {
    setRunning(false);
    setMessage(t(locale, "notTherapy"));
  }

  async function save(activityType: "breathing" | "yoga" | "rest") {
    if (seconds < 10) {
      setMessage("Stay only if you want to. Ten seconds is enough to save a voluntary note.");
      return;
    }
    const response = await fetch("/api/learner/wellbeing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ activityType, durationSeconds: seconds, posture, notes: "Voluntary participation." }),
    });
    setRunning(false);
    setMessage(response.ok ? "Saved as voluntary participation." : "This note could not be saved.");
  }

  if (!enabled) return <p>Quiet Harbor is turned off for this learner. You can go back to the sky.</p>;

  return (
    <section>
      <p className="ks-kicker">Optional · not therapy</p>
      <h1 className="ks-display" style={{ fontSize: "clamp(2.8rem, 6vw, 4.5rem)" }}>Quiet Harbor</h1>
      <p>{t(locale, "notTherapy")}</p>
      <div className="ks-row">
        {breaths.map((item) => <button key={item.id} className="ks-choice" type="button" aria-pressed={kind === item.id} onClick={() => setKind(item.id)}>{item.label}</button>)}
        <button className="ks-choice" type="button" aria-pressed={posture === "seated"} onClick={() => setPosture("seated")}>Seated</button>
        <button className="ks-choice" type="button" aria-pressed={posture === "standing"} onClick={() => setPosture("standing")}>Standing, if that feels fine</button>
      </div>
      <div className={kind === "flower" ? "ks-flower" : "ks-tide-orb"} aria-hidden="true" />
      <p>{running ? "Breathe in a comfortable way. Do not hold your breath. Do not breathe fast or hard." : "Press start only if you want to. You can stop immediately."}</p>
      <p aria-live="polite">{seconds}s</p>
      <div className="ks-row">
        {!running && <button className="ks-button" type="button" onClick={() => { setSeconds(0); setRunning(true); setMessage(""); }}>Start gently</button>}
        <button className="ks-button" type="button" onClick={stop}>{t(locale, "stopNow")}</button>
        <button className="ks-button ghost" type="button" onClick={() => void save(kind === "circle" || kind === "flower" ? "breathing" : "rest")}>Save breathing</button>
        <button className="ks-button ghost" type="button" onClick={() => void save("yoga")}>Save a short stretch</button>
      </div>
      <div className="ks-scene">
        <h2>Seated stretch</h2>
        <p>Sit tall if that is comfortable. Roll your shoulders slowly once. If standing, keep a chair beside you and sit whenever you want. Stop if anything hurts.</p>
      </div>
      {message && <p role="status">{message}</p>}
    </section>
  );
}
