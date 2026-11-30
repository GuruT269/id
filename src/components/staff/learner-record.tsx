"use client";

import { useEffect, useState } from "react";

const timeline = ["Objective", "Assigned", "Attempted", "Assistance", "Completed", "Analysed", "Recommendation", "Decision", "Follow-up", "Outcome"];

export function LearnerRecord({ id }: { id: string }) {
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    void fetch(`/api/teacher/learners/${id}`).then(async (response) => {
      const body = await response.json();
      if (!response.ok) setError(body.error || "Record unavailable.");
      else setData(body);
    }).catch(() => setError("Record unavailable."));
  }, [id]);
  if (error) return <p className="ks-error">{error}</p>;
  if (!data) return <p>Loading the record…</p>;
  const learner = data.learner as { displayName?: string };
  const sessions = (data.sessions as Array<Record<string, unknown>>) ?? [];
  const assignments = (data.assignments as Array<Record<string, unknown>>) ?? [];
  const insights = (data.insights as Array<Record<string, unknown>>) ?? [];
  const observations = (data.observations as Array<Record<string, unknown>>) ?? [];
  return (
    <section>
      <p className="ks-kicker">Learner profile · no diagnosis</p>
      <h1 className="ks-display">{learner.displayName}</h1>
      <p>This page shows saved practice, support and teacher decisions. It does not classify ability.</p>
      <div className="ks-path">
        {timeline.map((stage) => <article key={stage} className="ks-step"><em>{stage}</em><strong>{stage === "Attempted" ? sessions.length : stage === "Assigned" ? assignments.length : stage === "Recommendation" ? insights.length : stage === "Follow-up" ? observations.length : "See records"}</strong></article>)}
      </div>
      <h2>Evidence</h2>
      <div className="ks-log">
        {sessions.map((session) => (
          <article key={String(session.id)}>
            <span className="ks-index">Try</span>
            <div><strong>{String(session.activityKey)}</strong><p>Source: saved activity session. Support level {String(session.assistanceLevel)}. Completed {String(session.completed)}.</p></div>
            <span>{String(session.correctItems)}/{String(session.totalItems)}</span>
          </article>
        ))}
        {observations.map((item) => (
          <article key={String(item.id)}>
            <span className="ks-index">{String(item.visibility)}</span>
            <p>Source: teacher observation. {String(item.body)}</p>
            <span />
          </article>
        ))}
      </div>
    </section>
  );
}
