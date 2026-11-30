"use client";

import { useEffect, useState } from "react";
import { t, type Locale } from "@/lib/i18n";
import type { AgeBand } from "@/lib/experience";
import { breathCues, breathKinds, cueFor, sequenceFor, type BreathKind } from "@/lib/yoga";
import { BreathVisual } from "@/components/learner/breath-visual";
import { LagoonGuide } from "@/components/learner/lagoon-guide";
import { VisionAssist } from "@/components/learner/vision-studio";
import { playCue } from "@/components/learner/sounds";

export function WellbeingWorld() {
  const [enabled, setEnabled] = useState(true);
  const [locale, setLocale] = useState<Locale>("en");
  const [band, setBand] = useState<AgeBand>("adventure");
  const [sound, setSound] = useState(true);
  const [posture, setPosture] = useState<"seated" | "standing">("seated");
  const [kind, setKind] = useState<BreathKind>("circle");
  const [stepIndex, setStepIndex] = useState(0);
  const [mode, setMode] = useState<"ready" | "move" | "breathe" | "done">("ready");
  const [breath, setBreath] = useState<"in" | "out">("in");
  const [seconds, setSeconds] = useState(0);
  const [message, setMessage] = useState("");

  const steps = sequenceFor(band);
  const step = steps[Math.min(stepIndex, steps.length - 1)];

  useEffect(() => {
    void fetch("/api/learner/wellbeing").then(async (response) => {
      const data = await response.json();
      if (data.enabled === false) setEnabled(false);
    }).catch(() => undefined);
    void fetch("/api/learner/profile").then(async (response) => {
      if (!response.ok) return;
      const data = await response.json();
      setLocale(data.profile?.preferences?.language === "kn" ? "kn" : "en");
      setBand(data.profile?.experience ?? "adventure");
      setSound(data.profile?.preferences?.soundEnabled !== false);
    }).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (mode === "ready" || mode === "done") return;
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [mode]);

  useEffect(() => {
    if (mode !== "breathe") return;
    const timer = window.setInterval(() => setBreath((phase) => (phase === "in" ? "out" : "in")), 4000);
    return () => window.clearInterval(timer);
  }, [mode]);

  useEffect(() => {
    if (mode === "ready" || mode === "done") return;
    const text = mode === "breathe" ? breathCues[breath][locale] : cueFor(step, posture, locale);
    if (sound && typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = locale === "kn" ? "kn-IN" : "en-IN";
      utterance.rate = 0.92;
      window.speechSynthesis.speak(utterance);
    }
  }, [mode, breath, step, posture, locale, sound]);

  function stop() {
    window.speechSynthesis?.cancel();
    setMode("ready");
    setMessage(t(locale, "notTherapy"));
    playCue("tap", sound);
  }

  function skip() {
    window.speechSynthesis?.cancel();
    if (mode === "move") setMode("breathe");
    else if (stepIndex + 1 >= steps.length) setMode("done");
    else {
      setStepIndex((value) => value + 1);
      setMode("move");
      setBreath("in");
    }
  }

  function rest() {
    window.speechSynthesis?.cancel();
    setStepIndex(steps.length - 1);
    setMode("move");
  }

  async function save() {
    if (seconds < 10) {
      setMessage(locale === "kn" ? "ಹತ್ತು ಸೆಕೆಂಡು ಸಾಕು. ಬೇಕಿದ್ದರೆ ಮಾತ್ರ ಉಳಿಸಿ." : "Ten seconds is enough. Save only if you want to.");
      return;
    }
    const response = await fetch("/api/learner/wellbeing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        activityType: mode === "breathe" ? "breathing" : "yoga",
        durationSeconds: seconds,
        posture,
        notes: `Voluntary. Presentation ${band}. Step ${step.id}. Not therapy.`,
      }),
    });
    setMessage(response.ok ? (locale === "kn" ? "ಸ್ವಯಂ ಭಾಗವಹಿಸುವಿಕೆ ಉಳಿಸಲಾಗಿದೆ." : "Saved as voluntary participation.") : "This note could not be saved.");
  }

  if (!enabled) return <p>Soft Lagoon is turned off for this learner.</p>;
  const cue = mode === "breathe" ? breathCues[breath][locale] : cueFor(step, posture, locale);

  return (
    <section>
      <p className="ks-kicker">{locale === "kn" ? "ಐಚ್ಛಿಕ · ಚಿಕಿತ್ಸೆ ಅಲ್ಲ" : "Optional · not therapy"}</p>
      <h1 className="ks-display" style={{ fontSize: "clamp(2.6rem, 6vw, 4.4rem)" }}>{locale === "kn" ? "ಮೃದು ಸರೋವರ" : "Soft Lagoon"}</h1>
      <p>{t(locale, "notTherapy")}</p>
      <div className="ks-row">
        <button className="ks-choice" type="button" aria-pressed={posture === "seated"} onClick={() => setPosture("seated")}>{locale === "kn" ? "ಕುರ್ಚಿ" : "Chair"}</button>
        <button className="ks-choice" type="button" aria-pressed={posture === "standing"} onClick={() => setPosture("standing")}>{locale === "kn" ? "ನಿಂತು, ಬೇಕಿದ್ದರೆ" : "Standing, if you want"}</button>
        {breathKinds.map((item) => <button key={item.id} className="ks-choice" type="button" aria-pressed={kind === item.id} onClick={() => setKind(item.id)}>{locale === "kn" ? item.kn : item.en}</button>)}
      </div>
      <LagoonGuide pose={mode === "breathe" || mode === "ready" ? "rest" : step.pose} seated={posture === "seated"} />
      {(mode === "breathe" || mode === "ready") && <BreathVisual kind={kind} phase={breath} />}
      <p aria-live="polite">{mode === "ready" ? (locale === "kn" ? "ಬೇಕಿದ್ದರೆ ಮಾತ್ರ ಆರಂಭಿಸಿ." : "Start only if you want to.") : cue}</p>
      <p>{seconds}s · {stepIndex + 1}/{steps.length}</p>
      <div className="ks-row">
        {mode === "ready" || mode === "done" ? <button className="ks-button" type="button" onClick={() => { setSeconds(0); setStepIndex(0); setMode("move"); setMessage(""); }}> {locale === "kn" ? "ನಿಧಾನವಾಗಿ ಆರಂಭ" : "Start gently"}</button> : null}
        <button className="ks-button" type="button" onClick={stop}>{t(locale, "stopNow")}</button>
        <button className="ks-button ghost" type="button" onClick={skip}>{locale === "kn" ? "ಬಿಟ್ಟುಬಿಡಿ" : "Skip"}</button>
        <button className="ks-button ghost" type="button" onClick={rest}>{locale === "kn" ? "ವಿಶ್ರಾಂತಿ" : "Rest"}</button>
        <button className="ks-button ghost" type="button" onClick={() => void save()}>{t(locale, "save")}</button>
      </div>
      {message && <p role="status">{message}</p>}
      <VisionAssist poseTarget={step.pose} />
      <p className="ks-note">{locale === "kn" ? "ಕ್ಯಾಮೆರಾ ಚಿತ್ರ ಈ ಸಾಧನದಲ್ಲೇ ಇರುತ್ತದೆ. ಮುಖ ಗುರುತು ಇಲ್ಲ. ವೀಡಿಯೊ ಉಳಿಸುವುದಿಲ್ಲ." : "A camera picture stays on this device. There is no face recognition and no video is stored."}</p>
    </section>
  );
}
