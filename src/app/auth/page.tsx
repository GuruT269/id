"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, GraduationCap, Users, ArrowLeft, Eye, EyeOff, Sparkles } from "lucide-react";

type Role = "LEARNER" | "TEACHER" | "PARENT";

const roleOptions = [
  { id: "LEARNER" as Role, label: "Learner", description: "Explore and enjoy learning", icon: BookOpen },
  { id: "TEACHER" as Role, label: "Teacher", description: "Guide and support learners", icon: GraduationCap },
  { id: "PARENT" as Role, label: "Parent", description: "Follow learning and growth", icon: Users },
];

export default function AuthPage() {
  const router = useRouter();
  const [role, setRole] = useState<Role>("LEARNER");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (mode === "register" && role === "TEACHER") {
      setError("Teacher accounts require an invitation from the platform administrator.");
      return;
    }

    setLoading(true);

    try {
      const endpoint = mode === "login"
        ? "/api/auth/login"
        : "/api/auth/register";

      const payload = mode === "login"
        ? { email, password }
        : { displayName, email, password, role };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        return;
      }

      if (data.role !== role) {
        await fetch("/api/auth/logout", { method: "POST" });
        setError("This account belongs to a different role. Please select the correct role.");
        return;
      }

      if (role === "LEARNER") {
        router.push("/learner");
      } else {
        setMessage(
          role === "TEACHER"
            ? "Your teacher account is authenticated. The teacher dashboard is being prepared."
            : "Your parent account is authenticated. The parent dashboard is being prepared."
        );
      }

      router.refresh();
    } catch {
      setError("Unable to connect. Please check your internet connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <Link href="/" className="auth-back"><ArrowLeft size={17} /> Back to home</Link>

        <div className="auth-brand">
          <div className="auth-brand-mark">S</div>
          <div>
            <strong>SAMANVAYA</strong>
            <span>Learning. Growth. Harmony.</span>
          </div>
        </div>

        <div className="auth-heading">
          <span className="auth-kicker"><Sparkles size={15} /> YOUR LEARNING JOURNEY</span>
          <h1>{mode === "login" ? "Welcome back!" : "Create your account"}</h1>
          <p>{mode === "login"
            ? "Sign in to continue your journey with SAMANVAYA."
            : "Let's create a space for learning, growth and discovery."}</p>
        </div>

        <div className="auth-role-label">I AM A</div>
        <div className="auth-roles">
          {roleOptions.map((item) => {
            const Icon = item.icon;
            return (
              <button
                type="button"
                key={item.id}
                className={`auth-role ${role === item.id ? "selected" : ""}`}
                onClick={() => {
                  setRole(item.id);
                  setError("");
                  setMessage("");
                }}
              >
                <Icon size={21} />
                <strong>{item.label}</strong>
                <span>{item.description}</span>
              </button>
            );
          })}
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === "register" && (
            <label>
              Full name
              <input
                type="text"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder="Enter your name"
                minLength={2}
                maxLength={80}
                autoComplete="name"
                required
              />
            </label>
          )}

          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              maxLength={254}
              required
            />
          </label>

          <label>
            Password
            <div className="auth-password">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={mode === "register" ? "At least 12 characters" : "Enter your password"}
                minLength={mode === "register" ? 12 : 1}
                maxLength={72}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                required
              />
              <button
                type="button"
                className="auth-eye"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </label>

          {error && <p className="auth-error" role="alert">{error}</p>}
          {message && <p className="auth-success" role="status">{message}</p>}

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}
          </button>
        </form>

        <div className="auth-switch">
          {mode === "login" ? "New to SAMANVAYA?" : "Already have an account?"}
          <button type="button" onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setError("");
            setMessage("");
          }}>
            {mode === "login" ? "Create an account" : "Sign in"}
          </button>
        </div>

        <p className="auth-footer">A safe and supportive space where every small step matters.</p>
      </section>

      <aside className="auth-visual">
        <div className="auth-visual-content">
          <span className="auth-visual-symbol">S</span>
          <h2>Every learner has a unique way to shine.</h2>
          <p>Discover abilities, celebrate progress and grow together through meaningful learning experiences.</p>
          <div className="auth-visual-note">
            <span>Learning</span><span>Growth</span><span>Harmony</span>
          </div>
        </div>
        <div className="auth-decoration auth-decoration-one" />
        <div className="auth-decoration auth-decoration-two" />
      </aside>
    </main>
  );
}
