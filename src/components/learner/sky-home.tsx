"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Companion } from "@/components/mascots";
import { worlds, wellbeingWorld } from "@/lib/worlds";
import { experienceProfiles, type AgeBand } from "@/lib/experience";
import { getActivity } from "@/lib/activities";
import { t, type Locale } from "@/lib/i18n";

type Profile = {
  displayName?: string;
  experience?: AgeBand;
  preferences?: { favoriteCharacter?: string; language?: Locale; onboardingComplete?: boolean; interests?: string; goals?: string; wellbeingEnabled?: boolean };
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
    }).catch(() => setError("The sky could not load your saved learning yet."));
  }, []);

  const band = (profile.experience ?? "adventure") as AgeBand;
  const presentation = experienceProfiles[band];
  const locale: Locale = profile.preferences?.language === "kn" ? "kn" : "en";
  const resume = sessions.find((session) => session.completed !== true) ?? sessions[0];
  const openAssignments = assignments.filter((item) => ["ASSIGNED", "STARTED", "IN_PROGRESS"].includes(String(item.status)));

  return (
    <section>
      <div className="ks-orbit">
        <div>
          <p className="ks-kicker">{presentation.name} · {t(locale, "home")}</p>
          <h1 className="ks-display" style={{ fontSize: "clamp(3rem, 7vw, 5.5rem)", margin: "8px 0" }}>
            {profile.displayName ? `${profile.displayName}, the sky is open.` : "The sky is open."}
          </h1>
          <p>{presentation.prompt}. {presentation.description}</p>
          <div className="ks-row" style={{ marginTop: 12 }}>
            <span className="ks-chip">{stars} stars</span>
            {resume && <Link className="ks-button" href={`/learner/activities/${String(resume.activityKey)}`}>{t(locale, "resume")}</Link>}
          </div>
          {error && <p className="ks-error" role="alert">{error}</p>}
        </div>
        <motion.div animate={reduce ? undefined : { y: [0, -12, 0] }} transition={{ duration: 7, repeat: Infinity }}>
          <Companion name={band === "independent" ? "bram" : band === "early" ? "kite" : "mira"} className="ks-mascot" />
        </motion.div>
      </div>
      {!profile.preferences?.onboardingComplete && profile.displayName && <Onboarding name={profile.displayName} />}
      <h2 className="ks-display">{t(locale, "today")}</h2>
      <div className="ks-log">
        {openAssignments.length === 0 && <p>No assigned activity is waiting. You can still visit a world.</p>}
        {openAssignments.map((item) => (
          <article key={String(item.id)}>
            <span className="ks-index">Now</span>
            <div><strong>{getActivity(String(item.activityKey))?.title ?? String(item.activityKey)}</strong><p>{String(item.objective)}</p></div>
            <Link href={`/learner/activities/${String(item.activityKey)}`}>Open</Link>
          </article>
        ))}
      </div>
      <div className="ks-worlds">
        {worlds.map((world, index) => (
          <motion.div key={world.slug} initial={false} animate={reduce ? undefined : { y: [10, 0] }} transition={{ delay: index * 0.04, duration: 0.45 }}>
            <Link className="ks-world" data-world={world.id} href={`/learner/world/${world.slug}`}>
              <span className="ks-kicker">{locale === "kn" ? world.kannada : world.domain}</span>
              <strong>{world.title}</strong>
            </Link>
          </motion.div>
        ))}
        {profile.preferences?.wellbeingEnabled !== false && (
          <Link className="ks-world" data-world="tide" href="/learner/wellbeing">
            <span className="ks-kicker">{wellbeingWorld.domain}</span>
            <strong>{wellbeingWorld.title}</strong>
          </Link>
        )}
      </div>
    </section>
  );
}

function Onboarding({ name }: { name: string }) {
  const [message, setMessage] = useState("");
  async function save(formData: FormData) {
    const accessibilityConfig = {
      ageBand: String(formData.get("ageBand")),
      preferences: {
        language: String(formData.get("language")),
        highContrast: formData.get("highContrast") === "on",
        reducedMotion: formData.get("reducedMotion") === "on",
        sensoryFriendly: formData.get("sensoryFriendly") === "on",
        textSize: String(formData.get("textSize")),
        tts: formData.get("tts") === "on",
        speechInput: formData.get("speechInput") === "on",
        interests: String(formData.get("interests") || ""),
        goals: String(formData.get("goals") || ""),
        onboardingComplete: true,
        wellbeingEnabled: true,
      },
    };
    const response = await fetch("/api/learner/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ displayName: String(formData.get("displayName") || name), accessibilityConfig }),
    });
    if (!response.ok) {
      setMessage("Those preferences could not be saved.");
      return;
    }
    window.dispatchEvent(new Event("learner-experience-updated"));
    window.location.reload();
  }
  return (
    <form className="ks-panel" action={save} style={{ margin: "18px 0" }}>
      <h2 className="ks-display">A short hello</h2>
      <p>Presentation choices change how the sky looks. They are not a measure of ability.</p>
      <label className="ks-field">Name<input name="displayName" defaultValue={name} required /></label>
      <label className="ks-field">Presentation
        <select name="ageBand" defaultValue="adventure">
          <option value="early">Early Discovery</option>
          <option value="adventure">Adventure Explorer</option>
          <option value="creative">Creative Explorer</option>
          <option value="independent">Independent Explorer</option>
        </select>
      </label>
      <label className="ks-field">Language
        <select name="language" defaultValue="en"><option value="en">English</option><option value="kn">ಕನ್ನಡ</option></select>
      </label>
      <label className="ks-field">Text size
        <select name="textSize" defaultValue="standard"><option value="standard">Standard</option><option value="large">Large</option><option value="largest">Largest</option></select>
      </label>
      <label className="ks-field">Interests<input name="interests" /></label>
      <label className="ks-field">A goal you care about<input name="goals" /></label>
      <div className="ks-row">
        <label><input type="checkbox" name="highContrast" /> High contrast</label>
        <label><input type="checkbox" name="reducedMotion" /> Less motion</label>
        <label><input type="checkbox" name="sensoryFriendly" /> Sensory-friendly</label>
        <label><input type="checkbox" name="tts" /> Spoken instructions</label>
        <label><input type="checkbox" name="speechInput" /> Speech input</label>
      </div>
      <p>By continuing you agree that practice responses are saved for you and your teacher. Camera and AI stay off until a parent records those consents.</p>
      {message && <p className="ks-error">{message}</p>}
      <button className="ks-button">Save and fly</button>
    </form>
  );
}
