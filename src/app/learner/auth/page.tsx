"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Sparkles, Volume2, Leaf } from "lucide-react";
import "./auth.css";

export default function LearnerAuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [displayName, setDisplayName] = useState("");
  const [ageBand, setAgeBand] = useState("adventure");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const speak = (text: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const speech = new SpeechSynthesisUtterance(text);
      speech.lang = "en-IN";
      speech.rate = 0.85;
      window.speechSynthesis.speak(speech);
    }
  };

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";

      const payload =
        mode === "login"
          ? { email, password }
          : { displayName, email, password, role: "LEARNER", ageBand };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        speak("There was a problem. Please check your details and try again.");
        return;
      }

      if (data.role !== "LEARNER") {
        await fetch("/api/auth/logout", { method: "POST" });
        setError(
          "This account is not a learner account. Please use the correct login."
        );
        speak("This is not a learner account.");
        return;
      }

      speak(
        mode === "login"
          ? "Welcome back! Let's start learning!"
          : "Your account is ready! Let's explore!"
      );

      router.push("/learner");
      router.refresh();
    } catch {
      setError(
        "Unable to connect. Please check your internet connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="learner-auth-page">
      <section className="learner-auth-panel">
        <Link href="/" className="learner-auth-back">
          <ArrowLeft size={17} /> Back to home
        </Link>

        <div className="learner-auth-brand">
          <div className="learner-auth-brand-mark">
            <Leaf size={22} />
          </div>
          <div>
            <strong>SAMANVAYA</strong>
            <span>Your Learning Space</span>
          </div>
        </div>

        <div className="learner-auth-heading">
          <span className="learner-auth-kicker">
            <Sparkles size={15} /> YOUR LEARNING ADVENTURE
          </span>
          <h1>
            {mode === "login"
              ? "Welcome back, learner! 👋"
              : "Join the adventure! 🌟"}
          </h1>
          <p>
            {mode === "login"
              ? "Sign in to continue your learning journey."
              : "Create your account and start exploring fun activities."}
          </p>
        </div>

        <button
          type="button"
          className="learner-auth-listen"
          onClick={() =>
            speak(
              mode === "login"
                ? "Welcome back to SAMANVAYA! Type your email and password to sign in and continue learning."
                : "Let's create your learning account! Enter your name, email, and choose a password."
            )
          }
        >
          <Volume2 size={18} /> Listen to instructions
        </button>

        <form className="learner-auth-form" onSubmit={handleSubmit}>
          {mode === "register" && (
            <>
              <label>
                <span className="label-text">What is your name?</span>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your name"
                  minLength={2}
                  maxLength={80}
                  autoComplete="name"
                  required
                />
              </label>
              <label>
                <span className="label-text">Choose an experience to start with</span>
                <select value={ageBand} onChange={(event) => setAgeBand(event.target.value)}>
                  <option value="early">Early Discovery · ages 2–5</option>
                  <option value="adventure">Adventure Explorer · ages 6–9</option>
                  <option value="creative">Creative Explorer · ages 10–13</option>
                  <option value="independent">Independent Explorer · ages 14+</option>
                </select>
                <small>You can change this later. Choose what feels right for the learner.</small>
              </label>
            </>
          )}

          <label>
            <span className="label-text">Email address</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              maxLength={254}
              required
            />
          </label>

          <label>
            <span className="label-text">Password</span>
            <div className="learner-auth-password">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={
                  mode === "register"
                    ? "At least 12 characters"
                    : "Enter your password"
                }
                minLength={mode === "register" ? 12 : 1}
                maxLength={72}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                required
              />
              <button
                type="button"
                className="learner-auth-eye"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </label>

          {error && (
            <p className="learner-auth-error" role="alert">
              {error}
            </p>
          )}
          {message && (
            <p className="learner-auth-success" role="status">
              {message}
            </p>
          )}

          <button
            className="learner-auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Sign in and learn! 🚀"
              : "Create my account! ✨"}
          </button>
        </form>

        <div className="learner-auth-switch">
          {mode === "login"
            ? "New to SAMANVAYA?"
            : "Already have an account?"}
          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
              setMessage("");
            }}
          >
            {mode === "login" ? "Create an account" : "Sign in"}
          </button>
        </div>

        <p className="learner-auth-footer">
          🌱 A safe, supportive space where every small step matters.
        </p>
      </section>

      <aside className="learner-auth-visual">
        <div className="learner-auth-visual-content">
          <span className="learner-auth-visual-emoji">🦁</span>
          <h2>Every learner is unique and amazing!</h2>
          <p>
            Discover fun activities, celebrate your progress and grow at your
            own pace.
          </p>
          <div className="learner-auth-visual-tags">
            <span>🎨 Create</span>
            <span>🧩 Explore</span>
            <span>⭐ Achieve</span>
            <span>🌈 Grow</span>
          </div>
        </div>
        <div className="learner-auth-deco learner-auth-deco-one" />
        <div className="learner-auth-deco learner-auth-deco-two" />
      </aside>
    </main>
  );
}
