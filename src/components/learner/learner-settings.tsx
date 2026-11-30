"use client";

import { useEffect, useState } from "react";
import type { LearnerPreferences } from "@/lib/experience";

export function LearnerSettings() {
  const [name, setName] = useState("");
  const [prefs, setPrefs] = useState<Partial<LearnerPreferences>>({});
  const [band, setBand] = useState("adventure");
  const [message, setMessage] = useState("");
  const [camera, setCamera] = useState<string>("Checking…");

  useEffect(() => {
    void fetch("/api/learner/profile").then(async (response) => {
      const data = await response.json();
      setName(data.profile?.displayName ?? "");
      setPrefs(data.profile?.preferences ?? {});
      setBand(data.profile?.experience ?? "adventure");
    }).catch(() => setMessage("Settings could not be loaded."));
    void fetch("/api/learner/gestures").then(async (response) => {
      const data = await response.json();
      setCamera(data.warning || (data.liveRecognition ? "Camera recognition is available." : "Camera recognition is off."));
    }).catch(() => setCamera("Camera status is unavailable."));
  }, []);

  async function save() {
    const response = await fetch("/api/learner/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        displayName: name,
        preferredTheme: prefs.theme,
        accessibilityConfig: { ageBand: band, preferences: { ...prefs, onboardingComplete: true } },
      }),
    });
    setMessage(response.ok ? "Saved." : "Could not save.");
    if (response.ok) window.dispatchEvent(new Event("learner-experience-updated"));
  }

  async function recordGesture(label: string) {
    const response = await fetch("/api/learner/gestures", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "manual", label, source: "manual", assistanceCategory: "gesture_prompt", approximate: true }),
    });
    setCamera(response.ok ? `Saved “${label}” as a manual choice. No video was stored.` : "The gesture note was not saved.");
  }

  return (
    <section>
      <h1 className="ks-display" style={{ fontSize: "3.2rem" }}>Settings</h1>
      <label className="ks-field">Name<input value={name} onChange={(event) => setName(event.target.value)} /></label>
      <label className="ks-field">Presentation
        <select value={band} onChange={(event) => setBand(event.target.value)}>
          <option value="early">Early Discovery</option>
          <option value="adventure">Adventure Explorer</option>
          <option value="creative">Creative Explorer</option>
          <option value="independent">Independent Explorer</option>
        </select>
      </label>
      <label className="ks-field">Language
        <select value={prefs.language ?? "en"} onChange={(event) => setPrefs({ ...prefs, language: event.target.value as "en" | "kn" })}>
          <option value="en">English</option>
          <option value="kn">ಕನ್ನಡ</option>
        </select>
      </label>
      <label className="ks-field">Theme
        <select value={prefs.theme ?? "kindred-night"} onChange={(event) => setPrefs({ ...prefs, theme: event.target.value as "kindred-night" | "kindred-dawn" })}>
          <option value="kindred-night">Night sky</option>
          <option value="kindred-dawn">Dawn</option>
        </select>
      </label>
      <label className="ks-field">Text size
        <select value={prefs.textSize ?? "standard"} onChange={(event) => setPrefs({ ...prefs, textSize: event.target.value as "standard" | "large" | "largest" })}>
          <option value="standard">Standard</option>
          <option value="large">Large</option>
          <option value="largest">Largest</option>
        </select>
      </label>
      <div className="ks-row">
        <label><input type="checkbox" checked={prefs.highContrast === true} onChange={(event) => setPrefs({ ...prefs, highContrast: event.target.checked })} /> High contrast</label>
        <label><input type="checkbox" checked={prefs.reducedMotion === true} onChange={(event) => setPrefs({ ...prefs, reducedMotion: event.target.checked })} /> Reduce motion</label>
        <label><input type="checkbox" checked={prefs.sensoryFriendly === true} onChange={(event) => setPrefs({ ...prefs, sensoryFriendly: event.target.checked })} /> Sensory-friendly</label>
        <label><input type="checkbox" checked={prefs.tts === true} onChange={(event) => setPrefs({ ...prefs, tts: event.target.checked })} /> Spoken instructions</label>
      </div>
      <button className="ks-button" type="button" onClick={() => void save()}>Save</button>
      <h2>Gesture choices</h2>
      <p>{camera} A camera preview is not opened from this page. Manual choices are the fallback.</p>
      <div className="ks-row">
        {["Open hand", "Point", "Thumbs up"].map((label) => <button key={label} className="ks-choice" type="button" onClick={() => void recordGesture(label)}>{label}</button>)}
      </div>
      {message && <p role="status">{message}</p>}
    </section>
  );
}
