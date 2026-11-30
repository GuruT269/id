"use client";

import { useEffect, useState } from "react";

export function ProgressSky({ mode }: { mode: "progress" | "rewards" }) {
  const [sessions, setSessions] = useState<Array<Record<string, unknown>>>([]);
  const [rewards, setRewards] = useState<Record<string, unknown>>({});
  useEffect(() => {
    void fetch("/api/learner/sessions").then((response) => response.json()).then((data) => setSessions(data.sessions ?? [])).catch(() => undefined);
    void fetch("/api/learner/gamification").then((response) => response.json()).then((data) => setRewards(data)).catch(() => undefined);
  }, []);
  if (mode === "rewards") {
    return (
      <section>
        <h1 className="ks-display" style={{ fontSize: "3.4rem" }}>Stars you gathered</h1>
        <p className="ks-display" style={{ fontSize: "4rem" }}>{Number(rewards.totalStars ?? 0)}</p>
        <p>{Number(rewards.activitiesCompleted ?? 0)} activities finished. Streaks count days you practised, not speed.</p>
        <ul>{(Array.isArray(rewards.badges) ? rewards.badges : []).map((badge) => <li key={String(badge)}>{String(badge)}</li>)}</ul>
      </section>
    );
  }
  return (
    <section>
      <h1 className="ks-display" style={{ fontSize: "3.4rem" }}>What you have tried</h1>
      <div className="ks-log">
        {sessions.length === 0 && <p>No saved practice yet.</p>}
        {sessions.map((session) => (
          <article key={String(session.id)}>
            <span className="ks-index">{session.completed ? "Done" : "Open"}</span>
            <div><strong>{String(session.activityKey)}</strong><p>{String(session.category)} · support level {String(session.assistanceLevel)}</p></div>
            <span>{String(session.correctItems)}/{String(session.totalItems)}</span>
          </article>
        ))}
      </div>
    </section>
  );
}
