"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Zip } from "@/components/mascots";

type Role = "LEARNER" | "TEACHER" | "PARENT";

const homeFor: Record<Role, string> = {
  LEARNER: "/learner",
  TEACHER: "/teacher/dashboard",
  PARENT: "/parent/dashboard",
};

export function SignIn({ role }: { role: Role }) {
  const router = useRouter();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(formData: FormData) {
    setPending(true);
    setError("");
    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");
    const payload = mode === "in"
      ? { email, password }
      : {
          email,
          password,
          displayName: String(formData.get("displayName") || ""),
          role,
          ageBand: String(formData.get("ageBand") || "adventure"),
          invitationCode: String(formData.get("invitationCode") || ""),
        };
    const response = await fetch(mode === "in" ? "/api/auth/login" : "/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => ({}));
    setPending(false);
    if (!response.ok) {
      setError(data.error || "That did not work.");
      return;
    }
    router.push(homeFor[role]);
    router.refresh();
  }

  const title = role === "LEARNER" ? "Welcome back to the sky" : role === "TEACHER" ? "Teacher desk" : "Family desk";
  return (
    <main id="main" className={role === "LEARNER" ? "pocket" : "ks-sky"}>
      <div className={role === "LEARNER" ? "pocket-layer near" : "ks-stars"} aria-hidden="true" />
      <form className="ks-auth ks-panel" action={onSubmit}>
        <Link href="/" className="ks-brand">{role === "LEARNER" ? <Zip className="h-16 w-16" /> : <Zip className="h-12 w-14" rocket="mint" />}<strong>SAMANVAYA</strong></Link>
        <h1 className="ks-display" style={{ fontSize: "3rem", margin: "12px 0" }}>{title}</h1>
        <p className="ks-note">{role === "LEARNER" ? "Use the account your teacher created, or set one up if your school allows it." : role === "TEACHER" ? "Teacher registration needs the invitation code from an administrator." : "Create an account, then accept the learner link your teacher sends."}</p>
        {mode === "up" && (
          <>
            <label className="ks-field">Display name<input name="displayName" required minLength={2} autoComplete="name" /></label>
            {role === "LEARNER" && (
              <label className="ks-field">Presentation
                <select name="ageBand" defaultValue="adventure">
                  <option value="early">Early Discovery</option>
                  <option value="adventure">Adventure Explorer</option>
                  <option value="creative">Creative Explorer</option>
                  <option value="independent">Independent Explorer</option>
                </select>
              </label>
            )}
            {role === "TEACHER" && <label className="ks-field">Invitation code<input name="invitationCode" required /></label>}
          </>
        )}
        <label className="ks-field">Email<input name="email" type="email" required autoComplete="username" /></label>
        <label className="ks-field">Password<input name="password" type="password" required minLength={mode === "up" ? 12 : 1} autoComplete={mode === "in" ? "current-password" : "new-password"} /></label>
        {error && <p className="ks-error" role="alert">{error}</p>}
        <div className="ks-row">
          <button className="ks-button" disabled={pending}>{pending ? "Working…" : mode === "in" ? "Sign in" : "Create account"}</button>
          <button className="ks-button ghost" type="button" onClick={() => setMode(mode === "in" ? "up" : "in")}>
            {mode === "in" ? "Need an account?" : "I already have an account"}
          </button>
        </div>
      </form>
    </main>
  );
}
