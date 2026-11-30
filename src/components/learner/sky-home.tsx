"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import { worlds, wellbeingWorld } from "@/lib/worlds";
import { experienceProfiles, type AgeBand } from "@/lib/experience";
import { getActivity } from "@/lib/activities";
import { t, type Locale } from "@/lib/i18n";
import { playCue } from "@/components/learner/sounds";
import { planetTones } from "@/lib/planet-tones";
import { OrbitView } from "@/components/learner/orbit-view";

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
    sensoryFriendly?: boolean;
    reducedMotion?: boolean;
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
    }).catch(() => setError("Saved practice could not be loaded."));
  }, []);

  const band = (profile.experience ?? "adventure") as AgeBand;
  const presentation = experienceProfiles[band];
  const locale: Locale = profile.preferences?.language === "kn" ? "kn" : "en";
  const sound = profile.preferences?.soundEnabled !== false;
  const calm = Boolean(reduce || profile.preferences?.reducedMotion || profile.preferences?.sensoryFriendly);
  const resume = sessions.find((session) => session.completed !== true);
  const today = assignments.find((item) => ["ASSIGNED", "STARTED", "IN_PROGRESS"].includes(String(item.status)));
  const planets = [
    ...worlds.map((world) => ({ slug: world.slug, title: locale === "kn" ? world.kannada : world.title, color: planetTones[world.id] })),
    ...(profile.preferences?.wellbeingEnabled === false ? [] : [{ slug: "wellbeing", title: locale === "kn" ? wellbeingWorld.kannada : wellbeingWorld.title, color: planetTones.tide }]),
  ];

  return (
    <section className="glass-home">
      <header className="glass-hud">
        <div>
          <p className="ks-kicker">{presentation.name}</p>
          <h1>{profile.displayName || t(locale, "home")}</h1>
        </div>
        <p className="glass-stars" aria-label={`${stars} stars`}>{stars}</p>
      </header>
      <OrbitView
        planets={planets}
        calm={calm}
        hrefFor={(slug) => (slug === "wellbeing" ? "/learner/wellbeing" : `/learner/world/${slug}`)}
      />
      <nav className="glass-captions" aria-label={t(locale, "worlds")}>
        {planets.map((planet) => (
          <Link key={planet.slug} href={planet.slug === "wellbeing" ? "/learner/wellbeing" : `/learner/world/${planet.slug}`}>{planet.title}</Link>
        ))}
      </nav>
      <div className="glass-hud glass-actions">
        {today && <Link className="sticker" href={`/learner/activities/${String(today.activityKey)}`} onClick={() => playCue("tap", sound)}>{getActivity(String(today.activityKey))?.title ?? t(locale, "today")}</Link>}
        {resume && !today && <Link className="sticker" href={`/learner/activities/${String(resume.activityKey)}`}>{t(locale, "resume")}</Link>}
        {error && <p role="alert">{error}</p>}
      </div>
      {profile.displayName && profile.preferences?.onboardingComplete !== true && <LaunchPad name={profile.displayName} sound={sound} />}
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
  const vessels = [
    ["zip", "Halo", "#d7e4ff"],
    ["peb", "Arc", "#f0a3c2"],
    ["nib", "Prism", "#7ee0d0"],
  ] as const;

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
      setMessage("That choice could not be saved.");
      return;
    }
    window.dispatchEvent(new Event("learner-experience-updated"));
    window.location.reload();
  }

  return (
    <div className="launch-card glass-onboard">
      <h2>Choose a vessel</h2>
      <div className="launch-grid">
        {vessels.map(([id, label, color]) => (
          <button key={id} type="button" className="launch-pick" aria-pressed={buddy === id} onClick={() => { setBuddy(id); playCue("tap", sound); }}>
            <span className="glass-swatch" style={{ background: color }} />
            {label}
          </button>
        ))}
      </div>
      <div className="launch-grid">
        {(["mango", "grape", "mint"] as const).map((color) => (
          <button key={color} type="button" className="launch-pick" aria-pressed={rocket === color} onClick={() => setRocket(color)}>
            <span className={`glass-swatch tone-${color}`} />
            {color}
          </button>
        ))}
      </div>
      <div className="launch-grid">
        {(["early", "adventure", "creative", "independent"] as const).map((value) => (
          <button key={value} type="button" className="sticker" aria-pressed={band === value} onClick={() => setBand(value)}>{experienceProfiles[value].name}</button>
        ))}
      </div>
      <div className="ks-row">
        <button type="button" className="sticker" aria-pressed={language === "en"} onClick={() => setLanguage("en")}>English</button>
        <button type="button" className="sticker" aria-pressed={language === "kn"} onClick={() => setLanguage("kn")}>ಕನ್ನಡ</button>
      </div>
      <label className="ks-field">Name<input value={displayName} onChange={(event) => setDisplayName(event.target.value)} /></label>
      {message && <p role="alert">{message}</p>}
      <button className="sticker" type="button" onClick={() => void launch()}>Enter</button>
    </div>
  );
}
