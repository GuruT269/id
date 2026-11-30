"use client";

import { useEffect, useState } from "react";

type Summary = {
  learner: { id: string; displayName: string };
  completedCount: number;
  recentSessions: Array<Record<string, unknown>>;
  observations: Array<Record<string, unknown>>;
  homeActivities: Array<Record<string, unknown>>;
  insights: Array<Record<string, unknown>>;
};

export function ParentDesk({ section }: { section: string }) {
  const [summaries, setSummaries] = useState<Summary[]>([]);
  const [pending, setPending] = useState<Array<{ id: string; displayName: string }>>([]);
  const [notes, setNotes] = useState<Array<Record<string, unknown>>>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    void fetch("/api/parent/dashboard").then(async (response) => {
      const body = await response.json();
      setSummaries(body.summaries ?? []);
      setPending(body.pendingLearners ?? []);
      if (body.error) setMessage(body.error);
    }).catch(() => setMessage("Family records could not be loaded."));
    if (section === "home") {
      void fetch("/api/parent/home").then((response) => response.json()).then((body) => setNotes(body.notes ?? [])).catch(() => undefined);
    }
  }, [section]);

  const first = summaries[0];
  return (
    <section>
      {message && <p role="status">{message}</p>}
      {section === "overview" && (
        <>
          <p className="ks-kicker">Approved view</p>
          <h1 className="ks-display" style={{ fontSize: "clamp(2.6rem, 5vw, 4rem)" }}>Your child’s practice</h1>
          <div className="ks-strip">
            {summaries.map((summary) => <div key={summary.learner.id}><strong>{summary.completedCount}</strong><span>{summary.learner.displayName} finished activities</span></div>)}
            {summaries.length === 0 && <div><strong>0</strong><span>Linked learners</span></div>}
          </div>
          {pending.length > 0 && <ConsentInvite pending={pending} onDone={setMessage} />}
        </>
      )}
      {section === "milestones" && <List title="Milestones" rows={(first?.insights ?? []).map((item) => String((item.response as { answer?: string } | undefined)?.answer ?? item.agent))} empty="Approved summaries appear here after a teacher shares them." />}
      {section === "activities" && <List title="Home activities" rows={(first?.homeActivities ?? []).map((item) => `${String(item.activityKey)} — ${String(item.objective)}`)} empty="No activity has been approved for home yet." />}
      {section === "progress" && <List title="Progress" rows={(first?.recentSessions ?? []).map((item) => `${String(item.activityKey)} · ${item.completed ? "completed" : "practised"}`)} empty="No approved sessions yet." />}
      {section === "home" && <Home learnerId={first?.learner.id} notes={notes} onDone={setMessage} />}
      {section === "messages" && <List title="Messages" rows={(first?.observations ?? []).map((item) => String(item.body))} empty="Teacher notes shared with you will appear here. Internal notes stay with the teacher." />}
      {section === "reports" && first && <p><a href={`/api/reports/pdf?learnerId=${first.learner.id}`}>Download PDF</a> · <a href={`/api/reports/csv?learnerId=${first.learner.id}`}>Download CSV</a></p>}
      {section === "consent" && <ConsentControls learnerId={first?.learner.id} pending={pending} onDone={setMessage} />}
    </section>
  );
}

function List({ title, rows, empty }: { title: string; rows: string[]; empty: string }) {
  return (
    <>
      <h1 className="ks-display">{title}</h1>
      <div className="ks-log">{rows.length === 0 && <p>{empty}</p>}{rows.map((row, index) => <article key={`${row}-${index}`}><span className="ks-index">{index + 1}</span><p>{row}</p><span /></article>)}</div>
    </>
  );
}

function ConsentInvite({ pending, onDone }: { pending: Array<{ id: string; displayName: string }>; onDone: (value: string) => void }) {
  async function accept(learnerId: string, aiAnalysis: boolean) {
    const response = await fetch("/api/parent/consent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ learnerId, granted: true, aiAnalysis }) });
    onDone(response.ok ? "Consent recorded and the link is active." : "Consent could not be recorded.");
  }
  return (
    <div className="ks-panel">
      <h2>A teacher invited you</h2>
      {pending.map((learner) => (
        <div key={learner.id} className="ks-row">
          <span>{learner.displayName}</span>
          <button className="ks-button" type="button" onClick={() => void accept(learner.id, false)}>Share progress only</button>
          <button className="ks-button ghost" type="button" onClick={() => void accept(learner.id, true)}>Also allow AI drafts</button>
        </div>
      ))}
    </div>
  );
}

function ConsentControls({ learnerId, pending, onDone }: { learnerId?: string; pending: Array<{ id: string; displayName: string }>; onDone: (value: string) => void }) {
  async function setConsent(purpose: string, status: string) {
    if (!learnerId) return;
    const response = await fetch("/api/parent/consent", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ learnerId, purpose, status }) });
    onDone(response.ok ? `${purpose} is now ${status}. This takes effect across the platform.` : "Could not update consent.");
  }
  return (
    <>
      <h1 className="ks-display">Consent</h1>
      <p>Revoking data sharing closes your view. Revoking AI or camera stops those features for this learner.</p>
      {pending.length > 0 && <ConsentInvite pending={pending} onDone={onDone} />}
      {learnerId && ["data_sharing", "ai_progress_analysis", "camera"].map((purpose) => (
        <div key={purpose} className="ks-row" style={{ marginTop: 10 }}>
          <strong>{purpose}</strong>
          <button className="ks-button ghost" type="button" onClick={() => void setConsent(purpose, "GRANTED")}>Allow</button>
          <button className="ks-button ghost" type="button" onClick={() => void setConsent(purpose, "REVOKED")}>Revoke</button>
        </div>
      ))}
    </>
  );
}

function Home({ learnerId, notes, onDone }: { learnerId?: string; notes: Array<Record<string, unknown>>; onDone: (value: string) => void }) {
  async function save(formData: FormData) {
    const response = await fetch("/api/parent/home", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ learnerId, body: formData.get("body") }) });
    onDone(response.ok ? "Home note saved." : "Could not save the note.");
  }
  return (
    <>
      <h1 className="ks-display">Home practice</h1>
      <p>Safety: stop if your child is uncomfortable. These activities are practice, not therapy.</p>
      <form action={save}><label className="ks-field">What did you notice?<textarea name="body" required /></label><button className="ks-button" disabled={!learnerId}>Save observation</button></form>
      <div className="ks-log">{notes.map((note) => <article key={String(note.id)}><span className="ks-index">Home</span><p>{String(note.body)}</p><span /></article>)}</div>
    </>
  );
}
