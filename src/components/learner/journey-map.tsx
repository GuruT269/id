"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const stages = ["Domain", "Skill", "Objective", "Activity", "Evidence", "Review", "Next"];

export function JourneyMap() {
  const [assignments, setAssignments] = useState<Array<Record<string, unknown>>>([]);
  const [sessions, setSessions] = useState<Array<Record<string, unknown>>>([]);
  const [roadmap, setRoadmap] = useState<Array<Record<string, unknown>>>([]);

  useEffect(() => {
    void Promise.all([
      fetch("/api/learner/assignments").then((response) => response.json()),
      fetch("/api/learner/sessions").then((response) => response.json()),
    ]).then(([assigned, practiced]) => {
      setAssignments(assigned.assignments ?? []);
      setRoadmap(assigned.stages ?? []);
      setSessions(practiced.sessions ?? []);
    }).catch(() => undefined);
  }, []);

  const completed = sessions.filter((session) => session.completed === true);
  const active = assignments[0];
  return (
    <section>
      <p className="ks-kicker">Teacher-guided path</p>
      <h1 className="ks-display" style={{ fontSize: "clamp(2.8rem, 6vw, 4.6rem)" }}>Your journey</h1>
      <p>You can revisit a world any time. Moving forward is a teacher choice, not an automatic jump.</p>
      <div className="ks-path">
        {stages.map((stage) => {
          const teacher = roadmap.find((item) => item.stage === stage);
          const filled = teacher ? String(teacher.status) : stage === "Activity" && active ? "Ready" : stage === "Evidence" && completed.length ? "Saved" : "Open";
          return <article key={stage} className="ks-step"><em>{stage}</em><strong>{filled}</strong></article>;
        })}
      </div>
      <h2>Other paths</h2>
      <div className="ks-row">
        {(active ? [String(active.activityKey)] : ["picture-match", "memory-pairs"]).map((key) => (
          <Link key={key} className="ks-button ghost" href={`/learner/activities/${key}`}>{key}</Link>
        ))}
      </div>
    </section>
  );
}
