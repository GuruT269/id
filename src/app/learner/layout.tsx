"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AuthProvider, useAuth } from "@/components/auth-provider";
import { t, type Locale } from "@/lib/i18n";
import { playCue } from "@/components/learner/sounds";

const links = [
  ["/", "home", "🚀"],
  ["/world", "worlds", "🪐"],
  ["/journey", "journey", "✨"],
  ["/activities", "activities", "🎮"],
  ["/wellbeing", "wellbeing", "🌊"],
  ["/rewards", "rewards", "⭐"],
  ["/settings", "settings", "🎧"],
] as const;

function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { logout } = useAuth();
  const [locale, setLocale] = useState<Locale>("en");
  const [sound, setSound] = useState(true);
  const [prefs, setPrefs] = useState({ highContrast: false, reducedMotion: false, sensoryFriendly: false, textSize: "standard", band: "adventure" });

  useEffect(() => {
    const load = () => {
      void fetch("/api/learner/profile", { cache: "no-store" }).then(async (response) => {
        if (!response.ok) return;
        const data = await response.json();
        const preferences = data.profile?.preferences ?? {};
        setLocale(preferences.language === "kn" ? "kn" : "en");
        setSound(preferences.soundEnabled !== false);
        setPrefs({
          highContrast: preferences.highContrast === true,
          reducedMotion: preferences.reducedMotion === true,
          sensoryFriendly: preferences.sensoryFriendly === true,
          textSize: preferences.textSize || "standard",
          band: data.profile?.experience || "adventure",
        });
        document.documentElement.lang = preferences.language === "kn" ? "kn" : "en";
      }).catch(() => undefined);
    };
    load();
    window.addEventListener("learner-experience-updated", load);
    return () => window.removeEventListener("learner-experience-updated", load);
  }, []);

  if (pathname === "/learner/auth") return <div className="pocket">{children}</div>;

  return (
    <div
      className="pocket"
      data-contrast={prefs.highContrast ? "high" : "default"}
      data-sensory={prefs.sensoryFriendly || prefs.reducedMotion ? "quiet" : "full"}
      data-text={prefs.textSize}
      data-band={prefs.band}
    >
      <div className="pocket-layer far" aria-hidden="true" />
      <div className="pocket-layer mid" aria-hidden="true" />
      <div className="pocket-layer near" aria-hidden="true" />
      <div className="pocket-shell">
        <div className="pocket-stage" id="main">{children}</div>
        <nav className="planet-rail" aria-label="Learner">
          {links.map(([href, key, icon]) => {
            const path = `/learner${href === "/" ? "" : href}`;
            const current = href === "/" ? pathname === "/learner" : pathname.startsWith(path);
            return (
              <Link key={path} href={path} className="icon-pop" aria-current={current ? "page" : undefined} aria-label={t(locale, key)} onClick={() => playCue("tap", sound)}>
                <span aria-hidden="true">{icon}</span>
              </Link>
            );
          })}
          <button type="button" className="icon-pop" aria-label={sound ? "Mute sounds" : "Play sounds"} onClick={() => setSound((value) => !value)}>{sound ? "🔊" : "🔇"}</button>
          <button type="button" className="icon-pop" onClick={logout} aria-label={t(locale, "signOut")}>🚪</button>
        </nav>
      </div>
    </div>
  );
}

export default function LearnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider home="/learner/auth">
      <Suspense fallback={<main className="pocket"><p>Fuelling the rocket…</p></main>}>
        <Shell>{children}</Shell>
      </Suspense>
    </AuthProvider>
  );
}
