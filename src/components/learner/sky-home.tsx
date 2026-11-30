"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Buddy, PlanetFace } from "@/components/mascots";
import { worlds, wellbeingWorld } from "@/lib/worlds";
import { experienceProfiles, type AgeBand } from "@/lib/experience";
import { getActivity } from "@/lib/activities";
import { t, type Locale } from "@/lib/i18n";
import { playCue } from "@/components/learner/sounds";

const glyphs: Record<string, [string, string]> = {
  echo: ["#b388ff", "💬"],
  archive: ["#ffe66d", "🔮"],
  orbit: ["#80ed99", "🧪"],
  borough: ["#ffb703", "🏠"],
  pigment: ["#ff8fab", "🎨"],
  firefly: ["#ffd166", "👋"],
  circuit: ["#8ecae6", "🤖"],
  tide: ["#90e0ef", "🌊"],
};

type Profile = {
  displayName?: string;
  experience?: AgeBand;
  preferences?: {
    language?: Locale;
    onboardingComplete?: boolean;
    soundEnabled?: boolean;
    rocket?: "mango" | "grape" | "mint";
    buddy?: "zip" | "peb" | "nib";
    wellbeingEnabled?: boolean;
  };
};

export function SkyHome() {
  const reduce = useReducedMotion();
  const [profile, setProfile] = useState<Profile>({});
  const [sessions, setSessions] = useState<Array<Record<string, unknown>>>([]);
  const [assignments, setAssignments] = useState<Array<Record<string, unknown>>>([]);
  const [stars, setStars] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    void Promise.all([
      fetch("/api/learner/profile").then((response) => response.json()),
      fetch("/api/learner/sessions").then((response) => response.json()),
      fetch("/api/learner/assignments").then((response) => response.json()),
      fetch("/api/learner/gamification").then((response) => response.json()),
    ]).then(([profileData, sessionData, assignmentData, rewards]) => {
      if (profileData.error) setError(profileData.error);
      setProfile(profileData.profile ?? {});
      setSessions(sessionData.sessions ?? []);
      setAssignments(assignmentData.assignments ?? []);
      setStars(Number(rewards.totalStars ?? 0));
    }).catch(() => setError("The launch pad could not load saved practice yet."));
  }, []);

  const band = (profile.experience ?? "adventure") as AgeBand;
  const presentation = experienceProfiles[band];
  const locale: Locale = profile.preferences?.language === "kn" ? "kn" : "en";
  const sound = profile.preferences?.soundEnabled !== false;
  const buddy = profile.preferences?.buddy ?? (band === "independent" ? "nib" : band === "creative" ? "peb" : "zip");
  const rocket = profile.preferences?.rocket ?? "mango";
  const resume = sessions.find((session) => session.completed !== true);
  const openAssignments = assignments.filter((item) => ["ASSIGNED", "STARTED", "IN_PROGRESS"].includes(String(item.status)));
  const today = openAssignments[0];

  return (
    <section>
      <div className="pocket-top">
        <p className="planet-name" style={{ fontSize: "1.4rem" }}>{profile.displayName || t(locale, "home")}</p>
        <span className="galaxy" aria-label={`${stars} stars`}>
          {Array.from({ length: Math.min(12, Math.max(stars, 1)) }, (_, index) => <i key={index} style={{ opacity: index < stars ? 1 : 0.25 }} />)}
        </span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", alignItems: "center", gap: 8 }}>
        <div>
          <p>{presentation.prompt}</p>
          {today && (
            <Link className="sticker" href={`/learner/activities/${String(today.activityKey)}`} onClick={() => playCue("tap", sound)}>
              {getActivity(String(today.activityKey))?.title ?? t(locale, "today")}
            </Link>
          )}
          {resume && !today && <Link className="sticker" href={`/learner/activities/${String(resume.activityKey)}`}>{t(locale, "resume")}</Link>}
        </div>
        <motion.div animate={reduce ? undefined : { y: [0, -12, 0] }} transition={{ duration: 3.2, repeat: Infinity }}>
          <Buddy name={buddy} rocket={rocket} className="buddy-float" />
        </motion.div>
      </div>
      {error && <p role="alert">{error}</p>}
      {profile.displayName && profile.preferences?.onboardingComplete !== true && <LaunchPad name={profile.displayName} sound={sound} />}
      <div className="planet-rail" aria-label={t(locale, "worlds")}>
        {worlds.map((world) => (
          <Link key={world.slug} className="planet-door" href={`/learner/world/${world.slug}`} onClick={() => playCue("tap", sound)}>
            <PlanetFace tint={glyphs[world.id][0]} glyph={glyphs[world.id][1]} />
            <span className="planet-name">{locale === "kn" ? world.kannada : world.title}</span>
          </Link>
        ))}
        {profile.preferences?.wellbeingEnabled !== false && (
          <Link className="planet-door" href="/learner/wellbeing" onClick={() => playCue("tap", sound)}>
            <PlanetFace tint={glyphs.tide[0]} glyph={glyphs.tide[1]} />
            <span className="planet-name">{locale === "kn" ? wellbeingWorld.kannada : wellbeingWorld.title}</span>
          </Link>
        )}
      </div>
    </section>
  );
}

function LaunchPad({ name, sound }: { name: string; sound: boolean }) {
  const [rocket, setRocket] = useState<"mango" | "grape" | "mint">("mango");
  const [buddy, setBuddy] = useState<"zip" | "peb" | "nib">("zip");
  const [language, setLanguage] = useState<"en" | "kn">("en");
  const [band, setBand] = useState("adventure");
  const [displayName, setDisplayName] = useState(name);
  const [message, setMessage] = useState("");

  async function launch() {
    playCue("launch", sound);
    const response = await fetch("/api/learner/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        displayName,
        accessibilityConfig: {
          ageBand: band,
          preferences: { rocket, buddy, language, onboardingComplete: true, soundEnabled: sound, wellbeingEnabled: true },
        },
      }),
    });
    if (!response.ok) {
      setMessage("Launch could not be saved.");
      return;
    }
    window.dispatchEvent(new Event("learner-experience-updated"));
    window.location.reload();
  }

  return (
    <div className="launch-card" style={{ marginTop: 12 }}>
      <h2 className="planet-name">Pick a rocket</h2>
      <div className="launch-grid">
        {(["mango", "grape", "mint"] as const).map((color) => (
          <button key={color} type="button" className="launch-pick" aria-pressed={rocket === color} onClick={() => { setRocket(color); playCue("tap", sound); }}>
            <Buddy name="zip" rocket={color} className="buddy-float" />
          </button>
        ))}
      </div>
      <h2 className="planet-name">Pick a buddy</h2>
      <div className="launch-grid">
        {(["zip", "peb", "nib"] as const).map((nameKey) => (
          <button key={nameKey} type="button" className="launch-pick" aria-pressed={buddy === nameKey} onClick={() => { setBuddy(nameKey); playCue("tap", sound); }}>
            <Buddy name={nameKey} rocket={rocket} className="buddy-float" />
          </button>
        ))}
      </div>
      <div className="launch-grid">
        {[["early", "Tiny"], ["adventure", "Zippy"], ["creative", "Maker"], ["independent", "Pilot"]].map(([value, label]) => (
          <button key={value} type="button" className="sticker" aria-pressed={band === value} onClick={() => setBand(value)}>{label}</button>
        ))}
      </div>
      <div className="ks-row" style={{ marginTop: 10 }}>
        <button type="button" className="sticker" aria-pressed={language === "en"} onClick={() => setLanguage("en")}>English</button>
        <button type="button" className="sticker" aria-pressed={language === "kn"} onClick={() => setLanguage("kn")}>ಕನ್ನಡ</button>
      </div>
      <label className="ks-field">Name<input value={displayName} onChange={(event) => setDisplayName(event.target.value)} /></label>
      {message && <p role="alert">{message}</p>}
      <button className="sticker" type="button" onClick={() => void launch()}>Launch</button>
    </div>
  );
}
