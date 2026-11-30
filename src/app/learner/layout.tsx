"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AuthProvider, useAuth } from "@/components/auth-provider";
import { useEffect, useState } from "react";
import { t, type Locale } from "@/lib/i18n";

const links = [
  ["/", "home"],
  ["/world", "worlds"],
  ["/journey", "journey"],
  ["/activities", "activities"],
  ["/wellbeing", "wellbeing"],
  ["/progress", "progress"],
  ["/rewards", "rewards"],
  ["/settings", "settings"],
] as const;

function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { logout } = useAuth();
  const [locale, setLocale] = useState<Locale>("en");
  const [prefs, setPrefs] = useState({ highContrast: false, reducedMotion: false, sensoryFriendly: false, textSize: "standard", band: "adventure", theme: "kindred-night" });

  useEffect(() => {
    const load = () => {
      void fetch("/api/learner/profile", { cache: "no-store" }).then(async (response) => {
        if (!response.ok) return;
        const data = await response.json();
        const preferences = data.profile?.preferences ?? {};
        setLocale(preferences.language === "kn" ? "kn" : "en");
        setPrefs({
          highContrast: preferences.highContrast === true,
          reducedMotion: preferences.reducedMotion === true,
          sensoryFriendly: preferences.sensoryFriendly === true,
          textSize: preferences.textSize || "standard",
          band: data.profile?.experience || "adventure",
          theme: preferences.theme === "kindred-dawn" ? "kindred-dawn" : "kindred-night",
        });
        document.documentElement.lang = preferences.language === "kn" ? "kn" : "en";
      }).catch(() => undefined);
    };
    load();
    window.addEventListener("learner-experience-updated", load);
    return () => window.removeEventListener("learner-experience-updated", load);
  }, []);

  if (pathname === "/learner/auth") return <>{children}</>;

  return (
    <div
      className="ks-sky ks-learner"
      data-theme={prefs.theme === "kindred-dawn" ? "dawn" : "night"}
      data-contrast={prefs.highContrast ? "high" : "default"}
      data-sensory={prefs.sensoryFriendly || prefs.reducedMotion ? "quiet" : "full"}
      data-text={prefs.textSize}
      data-band={prefs.band}
    >
      <div className="ks-stars" aria-hidden="true" />
      <nav className="ks-dock" aria-label="Learner">
        {links.map(([href, key]) => {
          const path = `/learner${href === "/" ? "" : href}`;
          const current = href === "/" ? pathname === "/learner" : pathname.startsWith(path);
          return <Link key={path} href={path} aria-current={current ? "page" : undefined}>{t(locale, key)}</Link>;
        })}
        <button type="button" onClick={logout}>{t(locale, "signOut")}</button>
      </nav>
      <div className="ks-stage" id="main">{children}</div>
    </div>
  );
}

export default function LearnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider home="/learner/auth">
      <Suspense fallback={<main className="ks-sky"><p className="ks-wrap">Opening the sky…</p></main>}>
        <Shell>{children}</Shell>
      </Suspense>
    </AuthProvider>
  );
}
