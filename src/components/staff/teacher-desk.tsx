"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { activities } from "@/lib/activities";
import { worlds } from "@/lib/worlds";

type Dashboard = {
  learners?: Array<{ id: string; displayName: string; email: string }>;
  summary?: Record<string, number>;
  sessions?: Array<Record<string, unknown>>;
  assignments?: Array<Record<string, unknown>>;
  observations?: Array<Record<string, unknown>>;
  draftInsights?: Array<Record<string, unknown>>;
  error?: string;
};

export function TeacherDesk({ section }: { section: string }) {
  const [data, setData] = useState<Dashboard>({});
  const [notice, setNotice] = useState("");
  const [extra, setExtra] = useState<Record<string, unknown>>({});

  useEffect(() => {
    void fetch("/api/teacher/dashboard").then(async (response) => {
      const body = await response.json();
      setData(body);
    }).catch(() => setData({ error: "Teacher records could not be loaded." }));
  }, []);

  useEffect(() => {
    const loaders: Record<string, string> = {
      knowledge: "/api/teacher/rag/status",
      agents: "/api/ai/agents",
      planner: "/api/teacher/planner",
      library: "/api/teacher/curriculum",
      studio: "/api/teacher/studio",
      notifications: "/api/notifications",
      roadmaps: "/api/teacher/roadmap",
    };
    const url = loaders[section];
    if (!url) return;
    void fetch(url).then((response) => response.json()).then((body) => setExtra(body)).catch(() => setExtra({ warning: "This desk could not load." }));
  }, [section]);

  const learners = data.learners ?? [];
  const learnerId = learners[0]?.id ?? "";

  return (
    <section>
      {data.error && <p className="ks-error" role="alert">{data.error}</p>}
      {section === "overview" && <Overview data={data} />}
      {section === "learners" && <Learners learners={learners} onCreate={setNotice} />}
      {section === "roadmaps" && <Roadmap learners={learners} stages={(extra.stages as Array<Record<string, unknown>>) ?? []} onDone={setNotice} />}
      {section === "library" && <Library extra={extra} />}
      {section === "studio" && <Studio extra={extra} onDone={setNotice} />}
      {section === "assign" && <Assign learners={learners} onDone={setNotice} />}
      {section === "outcomes" && <Outcomes assignments={data.assignments ?? []} onDone={setNotice} />}
      {section === "recommendations" && <Recommendations learners={learners} drafts={data.draftInsights ?? []} onDone={setNotice} />}
      {section === "analytics" && <Analytics sessions={data.sessions ?? []} />}
      {section === "copilot" && <Copilot onDone={setNotice} />}
      {section === "knowledge" && <Knowledge extra={extra} />}
      {section === "agents" && <Agents extra={extra} onDone={setNotice} />}
      {section === "gestures" && <p>Gesture events appear on each learner record. Camera labels stay approximate and are separate from observer-reported physical help.</p>}
      {section === "wellbeing" && <Wellbeing learners={learners} onDone={setNotice} />}
      {section === "planner" && <Planner learners={learners} plans={(extra.plans as Array<Record<string, unknown>>) ?? []} onDone={setNotice} />}
      {section === "messages" && <Messages learners={learners} observations={data.observations ?? []} onDone={setNotice} />}
      {section === "reports" && <Reports learners={learners} />}
      {section === "notifications" && <Notes items={(extra.notifications as Array<Record<string, unknown>>) ?? []} />}
      {section === "settings" && <p>Invite codes, AI keys and camera flags live in environment variables, not in this page. See <code>.env.example</code>.</p>}
      {notice && <p role="status">{notice}</p>}
      {learnerId && section === "overview" && <p><Link href={`/teacher/learners/${learnerId}`}>Open the first learner record</Link></p>}
    </section>
  );
}

function Overview({ data }: { data: Dashboard }) {
  const summary = data.summary ?? {};
  const items = [
    ["Learners", summary.learnerCount ?? 0, "/teacher/learners"],
    ["Completed tries", summary.activitiesCompleted ?? 0, "/teacher/outcomes"],
    ["Waiting assignments", summary.pendingAssignments ?? 0, "/teacher/assign"],
    ["Observations", summary.observationCount ?? 0, "/teacher/messages"],
    ["Draft recommendations", data.draftInsights?.length ?? 0, "/teacher/recommendations"],
  ];
  return (
    <>
      <p className="ks-kicker">Daily action centre</p>
      <h1 className="ks-display" style={{ fontSize: "clamp(2.8rem, 5vw, 4.4rem)" }}>What needs a teacher</h1>
      <div className="ks-strip">
        {items.map(([label, value, href]) => (
          <Link key={String(label)} href={String(href)}><strong>{String(value)}</strong><span>{String(label)}</span></Link>
        ))}
      </div>
      <div className="ks-log">
        {(data.sessions ?? []).slice(0, 8).map((session, index) => (
          <article key={String(session.id)}>
            <span className="ks-index">{String(index + 1).padStart(2, "0")}</span>
            <div><strong>{String(session.activityKey)}</strong><p>{session.completed ? "Completed" : "In progress"} · support {String(session.assistanceLevel)}</p></div>
            <Link href={`/teacher/learners/${String(session.learnerId)}`}>Record</Link>
          </article>
        ))}
      </div>
    </>
  );
}

function Learners({ learners, onCreate }: { learners: Dashboard["learners"]; onCreate: (value: string) => void }) {
  async function create(formData: FormData) {
    const response = await fetch("/api/teacher/learners", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
      displayName: formData.get("displayName"), email: formData.get("email"), password: formData.get("password"), ageBand: formData.get("ageBand"),
    }) });
    const body = await response.json();
    onCreate(response.ok ? "Learner account created and linked." : body.error || "Could not create the account.");
  }
  return (
    <>
      <h1 className="ks-display">My learners</h1>
      <div className="ks-log">
        {(learners ?? []).map((learner) => (
          <article key={learner.id}><span className="ks-index">ID</span><div><strong>{learner.displayName}</strong><p>{learner.email}</p></div><Link href={`/teacher/learners/${learner.id}`}>Profile</Link></article>
        ))}
        {(learners ?? []).length === 0 && <p>No linked learners yet.</p>}
      </div>
      <form className="ks-panel" action={create}>
        <h2>Create a learner account</h2>
        <label className="ks-field">Name<input name="displayName" required /></label>
        <label className="ks-field">Email<input name="email" type="email" required /></label>
        <label className="ks-field">Temporary password<input name="password" type="password" minLength={12} required /></label>
        <label className="ks-field">Presentation
          <select name="ageBand" defaultValue="adventure"><option value="early">Early Discovery</option><option value="adventure">Adventure Explorer</option><option value="creative">Creative Explorer</option><option value="independent">Independent Explorer</option></select>
        </label>
        <button className="ks-button">Create</button>
      </form>
    </>
  );
}

function Assign({ learners, onDone }: { learners: NonNullable<Dashboard["learners"]>; onDone: (value: string) => void }) {
  async function submit(formData: FormData) {
    const response = await fetch("/api/teacher/assignments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
      learnerId: formData.get("learnerId"), activityKey: formData.get("activityKey"), objective: formData.get("objective"),
    }) });
    const body = await response.json();
    onDone(response.ok ? "Assigned." : body.error || "Assignment failed.");
  }
  return (
    <form className="ks-panel" action={submit}>
      <h1 className="ks-display">Assign</h1>
      <label className="ks-field">Learner<select name="learnerId">{learners.map((learner) => <option key={learner.id} value={learner.id}>{learner.displayName}</option>)}</select></label>
      <label className="ks-field">Activity<select name="activityKey">{activities.map((activity) => <option key={activity.key} value={activity.key}>{activity.title}</option>)}</select></label>
      <label className="ks-field">Objective<input name="objective" required /></label>
      <button className="ks-button">Assign</button>
    </form>
  );
}

function Outcomes({ assignments, onDone }: { assignments: Array<Record<string, unknown>>; onDone: (value: string) => void }) {
  async function review(id: string, status: string) {
    const response = await fetch("/api/teacher/assignments", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status, feedback: "Reviewed by teacher." }) });
    onDone(response.ok ? "Updated." : "Could not update the assignment.");
  }
  return (
    <>
      <h1 className="ks-display">Task outcomes</h1>
      <div className="ks-log">
        {assignments.map((item) => (
          <article key={String(item.id)}>
            <span className="ks-index">{String(item.status)}</span>
            <div><strong>{String(item.activityKey)}</strong><p>{String(item.objective)}</p></div>
            <span className="ks-row">
              <button className="ks-button ghost" type="button" onClick={() => void review(String(item.id), "REVIEWED")}>Review</button>
              <button className="ks-button ghost" type="button" onClick={() => void review(String(item.id), "APPROVED_FOR_PARENT")}>Share</button>
            </span>
          </article>
        ))}
      </div>
    </>
  );
}

function Recommendations({ learners, drafts, onDone }: { learners: NonNullable<Dashboard["learners"]>; drafts: Array<Record<string, unknown>>; onDone: (value: string) => void }) {
  const [draft, setDraft] = useState<Record<string, unknown> | null>(null);
  async function requestDraft(formData: FormData) {
    const response = await fetch("/api/teacher/recommendations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ learnerId: formData.get("learnerId") }) });
    const body = await response.json();
    setDraft(body.draft ?? null);
    onDone(response.ok ? "Draft ready for your decision. Nothing was assigned." : body.error || "Could not draft.");
  }
  async function decide(insightId: string, decision: string) {
    const learnerId = learners[0]?.id;
    if (!learnerId) return;
    const response = await fetch("/api/teacher/recommendations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ learnerId, insightId, decision }) });
    onDone(response.ok ? `Recorded ${decision}.` : "Could not record the decision.");
  }
  const text = draft ? `${String(draft.nextActivityTitle)} — ${String(draft.reason)}` : "";
  return (
    <>
      <h1 className="ks-display">Recommendations</h1>
      <p>Drafts explain the next activity, domain, reason, evidence, support and what to observe. You approve, change, reject or ask for another. No automatic difficulty jump.</p>
      <form action={requestDraft} className="ks-row">
        <select name="learnerId">{learners.map((learner) => <option key={learner.id} value={learner.id}>{learner.displayName}</option>)}</select>
        <button className="ks-button">Draft from saved sessions</button>
      </form>
      {text && <article className="ks-scene"><p>{text}</p>{draft?.warning ? <p>{String(draft.warning)}</p> : null}</article>}
      <div className="ks-log">
        {drafts.map((item) => (
          <article key={String(item.id)}>
            <span className="ks-index">Draft</span>
            <div><strong>{String(item.agent)}</strong><p>{String(item.model)}</p></div>
            <span className="ks-row">
              {["APPROVED", "REJECTED", "REQUEST_ANOTHER", "REQUEST_OBSERVATION"].map((decision) => (
                <button key={decision} className="ks-button ghost" type="button" onClick={() => void decide(String(item.id), decision)}>{decision}</button>
              ))}
            </span>
          </article>
        ))}
      </div>
    </>
  );
}

function Analytics({ sessions }: { sessions: Array<Record<string, unknown>> }) {
  const counts = new Map<string, number>();
  for (const session of sessions) counts.set(String(session.category), (counts.get(String(session.category)) ?? 0) + 1);
  const chart = [...counts.entries()].map(([category, count]) => ({ category, count }));
  return (
    <>
      <h1 className="ks-display">Analytics</h1>
      <p>These counts describe saved practice. They are not a ranking, and time is not treated as ability.</p>
      <div style={{ height: 260 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chart}><XAxis dataKey="category" hide /><YAxis allowDecimals={false} /><Bar dataKey="count" fill="#e7c9a1" /></BarChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}

function Copilot({ onDone }: { onDone: (value: string) => void }) {
  const [answer, setAnswer] = useState("");
  async function ask(formData: FormData) {
    const response = await fetch("/api/ai/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: formData.get("question"), pipeline: "SUPPORT" }) });
    const body = await response.json();
    setAnswer(body.answer || body.error || "");
    onDone(body.model ? `Source: ${body.model}` : "");
  }
  return (
    <form action={ask}>
      <h1 className="ks-display">Copilot</h1>
      <label className="ks-field">Ask the support library<textarea name="question" required minLength={3} /></label>
      <button className="ks-button">Ask</button>
      {answer && <p>{answer}</p>}
    </form>
  );
}

function Knowledge({ extra }: { extra: Record<string, unknown> }) {
  return (
    <>
      <h1 className="ks-display">Knowledge centre</h1>
      <p>{String(extra.note ?? extra.warning ?? "Three pipelines: learning content, per-learner progress, and teacher/parent support.")}</p>
      <pre>{JSON.stringify({ documents: extra.documents, pipelines: extra.pipelines, provider: extra.provider }, null, 2)}</pre>
    </>
  );
}

function Agents({ extra, onDone }: { extra: Record<string, unknown>; onDone: (value: string) => void }) {
  const agents = (extra.agents as Array<{ id: string }> | undefined) ?? [];
  async function run(formData: FormData) {
    const response = await fetch("/api/ai/agents", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ agent: formData.get("agent"), goal: formData.get("goal") }) });
    const body = await response.json();
    onDone(response.ok ? JSON.stringify(body.result) : body.error || "Agent draft failed.");
  }
  return (
    <form action={run}>
      <h1 className="ks-display">Agent centre</h1>
      <p>{String((extra.provider as { warning?: string } | undefined)?.warning ?? "Agents return drafts for review.")}</p>
      <label className="ks-field">Agent<select name="agent">{agents.map((agent) => <option key={agent.id}>{agent.id}</option>)}</select></label>
      <label className="ks-field">Request<input name="goal" /></label>
      <button className="ks-button">Draft</button>
    </form>
  );
}

function Studio({ extra, onDone }: { extra: Record<string, unknown>; onDone: (value: string) => void }) {
  async function draft(formData: FormData) {
    const response = await fetch("/api/teacher/studio", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ goal: formData.get("goal") }) });
    const body = await response.json();
    onDone(response.ok ? `Template ${body.draft?.templateKey}. Preview it before publishing.` : body.error || "Studio failed.");
  }
  return (
    <>
      <h1 className="ks-display">Activity studio</h1>
      <p>A goal is matched to a validated template. Generated code is never run.</p>
      <form action={draft}><label className="ks-field">Goal<input name="goal" required /></label><button className="ks-button">Build draft</button></form>
      <p>{(extra.templates as unknown[] | undefined)?.length ?? 0} stored drafts.</p>
    </>
  );
}

function Library({ extra }: { extra: Record<string, unknown> }) {
  const domains = (extra.domains as Array<Record<string, unknown>> | undefined) ?? worlds.map((world) => ({ title: world.domain, summary: world.summary }));
  return (
    <>
      <h1 className="ks-display">Activity library</h1>
      <div className="ks-log">{domains.map((domain, index) => <article key={String(domain.title ?? index)}><span className="ks-index">Dom</span><div><strong>{String(domain.title)}</strong><p>{String(domain.summary ?? "")}</p></div><span /></article>)}</div>
    </>
  );
}

function Roadmap({ learners, stages, onDone }: { learners: NonNullable<Dashboard["learners"]>; stages: Array<Record<string, unknown>>; onDone: (value: string) => void }) {
  async function save(formData: FormData) {
    const response = await fetch("/api/teacher/roadmap", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
      learnerId: formData.get("learnerId"), objectiveKey: formData.get("objectiveKey"), stage: formData.get("stage"), status: formData.get("status"),
    }) });
    onDone(response.ok ? "Roadmap stage saved. The learner does not advance automatically." : "Could not save the stage.");
  }
  return (
    <>
      <h1 className="ks-display">Roadmaps</h1>
      <form action={save} className="ks-panel">
        <label className="ks-field">Learner<select name="learnerId">{learners.map((learner) => <option key={learner.id} value={learner.id}>{learner.displayName}</option>)}</select></label>
        <label className="ks-field">Objective key<input name="objectiveKey" defaultValue="match-word" /></label>
        <label className="ks-field">Stage<select name="stage">{["Domain", "Skill", "Objective", "Activity", "Evidence", "Review", "Next"].map((stage) => <option key={stage}>{stage}</option>)}</select></label>
        <label className="ks-field">Status<select name="status"><option>OPEN</option><option>ACTIVE</option><option>REVISIT</option><option>DONE</option></select></label>
        <button className="ks-button">Save stage</button>
      </form>
      <p>{stages.length} saved stages.</p>
    </>
  );
}

function Wellbeing({ learners, onDone }: { learners: NonNullable<Dashboard["learners"]>; onDone: (value: string) => void }) {
  async function toggle(formData: FormData) {
    const response = await fetch(`/api/teacher/learners/${formData.get("learnerId")}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ preferences: { wellbeingEnabled: formData.get("enabled") === "yes" } }) });
    onDone(response.ok ? "Wellbeing setting updated." : "Could not update wellbeing.");
  }
  return (
    <form action={toggle}>
      <h1 className="ks-display">Wellbeing</h1>
      <p>Optional, seated by default, with an immediate stop. Not therapy. You can turn it off per learner.</p>
      <label className="ks-field">Learner<select name="learnerId">{learners.map((learner) => <option key={learner.id} value={learner.id}>{learner.displayName}</option>)}</select></label>
      <label className="ks-field">Available<select name="enabled"><option value="yes">On</option><option value="no">Off</option></select></label>
      <button className="ks-button">Save</button>
    </form>
  );
}

function Planner({ learners, plans, onDone }: { learners: NonNullable<Dashboard["learners"]>; plans: Array<Record<string, unknown>>; onDone: (value: string) => void }) {
  async function save(formData: FormData) {
    const starts = new Date(String(formData.get("startsAt"))).toISOString();
    const response = await fetch("/api/teacher/planner", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
      title: formData.get("title"), startsAt: starts, agenda: formData.get("agenda"), learnerId: formData.get("learnerId") || undefined, materials: formData.get("materials"),
    }) });
    onDone(response.ok ? "Session planned." : "Could not save the plan.");
  }
  return (
    <>
      <h1 className="ks-display">Session planner</h1>
      <form action={save} className="ks-panel">
        <label className="ks-field">Title<input name="title" required /></label>
        <label className="ks-field">When<input name="startsAt" type="datetime-local" required /></label>
        <label className="ks-field">Agenda<textarea name="agenda" required /></label>
        <label className="ks-field">Materials<input name="materials" /></label>
        <label className="ks-field">Learner<select name="learnerId"><option value="">Group / unset</option>{learners.map((learner) => <option key={learner.id} value={learner.id}>{learner.displayName}</option>)}</select></label>
        <button className="ks-button">Save plan</button>
      </form>
      <div className="ks-log">{plans.map((plan) => <article key={String(plan.id)}><span className="ks-index">Cal</span><div><strong>{String(plan.title)}</strong><p>{String(plan.agenda)}</p></div><span /></article>)}</div>
    </>
  );
}

function Messages({ learners, observations, onDone }: { learners: NonNullable<Dashboard["learners"]>; observations: Array<Record<string, unknown>>; onDone: (value: string) => void }) {
  async function send(formData: FormData) {
    const response = await fetch("/api/teacher/observations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ learnerId: formData.get("learnerId"), body: formData.get("body"), visibility: formData.get("visibility") }) });
    onDone(response.ok ? "Observation saved." : "Could not save the note.");
  }
  return (
    <>
      <h1 className="ks-display">Parent communication</h1>
      <form action={send} className="ks-panel">
        <label className="ks-field">Learner<select name="learnerId">{learners.map((learner) => <option key={learner.id} value={learner.id}>{learner.displayName}</option>)}</select></label>
        <label className="ks-field">Note<textarea name="body" required /></label>
        <label className="ks-field">Who can see it<select name="visibility"><option value="TEACHER">Teacher only</option><option value="PARENT">Approved for parent</option></select></label>
        <button className="ks-button">Save note</button>
      </form>
      <div className="ks-log">{observations.map((item) => <article key={String(item.id)}><span className="ks-index">{String(item.visibility)}</span><p>{String(item.body)}</p><span /></article>)}</div>
    </>
  );
}

function Reports({ learners }: { learners: NonNullable<Dashboard["learners"]> }) {
  return (
    <>
      <h1 className="ks-display">Reports</h1>
      <div className="ks-log">
        {learners.map((learner) => (
          <article key={learner.id}>
            <span className="ks-index">PDF</span>
            <strong>{learner.displayName}</strong>
            <span className="ks-row">
              <a href={`/api/reports/csv?learnerId=${learner.id}`}>CSV</a>
              <a href={`/api/reports/pdf?learnerId=${learner.id}`}>PDF</a>
            </span>
          </article>
        ))}
      </div>
    </>
  );
}

function Notes({ items }: { items: Array<Record<string, unknown>> }) {
  return (
    <>
      <h1 className="ks-display">Notifications</h1>
      <div className="ks-log">{items.length === 0 && <p>No notifications yet.</p>}{items.map((item) => <article key={String(item.id)}><span className="ks-index">{String(item.kind)}</span><div><strong>{String(item.title)}</strong><p>{String(item.body)}</p></div><span /></article>)}</div>
    </>
  );
}
