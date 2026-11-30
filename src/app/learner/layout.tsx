"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Home,
  BookOpen,
  Trophy,
  Sparkles,
  Settings,
  LogOut,
  Menu,
  X,
  Leaf,
} from "lucide-react";
import { AuthProvider, useAuth } from "@/components/auth-provider";
import "./learner.css";

const navLinks = [
  { href: "/learner", label: "Home", icon: Home },
  { href: "/learner/activities", label: "My activities", icon: BookOpen },
  { href: "/learner/progress", label: "My progress", icon: Trophy },
  { href: "/learner/rewards", label: "My rewards", icon: Sparkles },
  { href: "/learner/settings", label: "Settings", icon: Settings },
];

function LearnerShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, loading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [experience, setExperience] = useState<'early' | 'adventure' | 'creative' | 'independent'>('adventure');
  const [preferences, setPreferences] = useState<{ highContrast: boolean; reducedMotion: boolean; textSize: 'standard' | 'large' | 'largest' }>({ highContrast: false, reducedMotion: false, textSize: 'standard' });

  useEffect(() => {
    let cancelled = false;
    const load = () => { void fetch('/api/learner/profile', { cache: 'no-store' }).then((response) => response.ok ? response.json() : Promise.reject(new Error('Profile unavailable'))).then((data) => {
      if (cancelled) return;
      setExperience(data.experience ?? 'adventure');
      setPreferences({ highContrast: data.preferences?.highContrast === true, reducedMotion: data.preferences?.reducedMotion === true, textSize: data.preferences?.textSize === 'large' || data.preferences?.textSize === 'largest' ? data.preferences.textSize : 'standard' });
    }).catch(() => undefined); };
    load();
    window.addEventListener('learner-experience-updated', load);
    return () => { cancelled = true; window.removeEventListener('learner-experience-updated', load); };
  }, []);

  const navLabels: Record<string, string[]> = {
    early: ['My garden', 'Picture activities', 'My stars', 'Celebrations', 'Settings'],
    adventure: ['Home island', 'Quests', 'My trail', 'My discoveries', 'Settings'],
    creative: ['Studio', 'Projects', 'Portfolio', 'Achievements', 'Settings'],
    independent: ['Overview', 'Missions', 'Progress', 'Achievements', 'Settings'],
  };

  // Don't show layout chrome on the auth page
  if (pathname === "/learner/auth") {
    return <>{children}</>;
  }

  // Don't show layout chrome on activity pages (they have their own)
  if (pathname.startsWith("/learner/activities/") && pathname !== "/learner/activities") {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <main className="learner-loading">
        <div className="learner-loading-content">
          <div className="learner-loading-brand">
            <Leaf size={28} />
          </div>
          <strong>SAMANVAYA</strong>
          <span>Loading your learning space...</span>
        </div>
      </main>
    );
  }

  return (
    <main className={`learner-app learner-experience-${experience} ${preferences.highContrast ? 'high-contrast' : ''} ${preferences.reducedMotion ? 'reduced-motion' : ''}`} data-age-band={experience} data-text-size={preferences.textSize}>
      <aside className={`learner-sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-header">
          <div className="learner-brand">
            <div className="brand-symbol">S</div>
            <div>
              <strong>SAMANVAYA</strong>
              <span>Learning. Growth. Harmony.</span>
            </div>
          </div>
          <button
            className="sidebar-close"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-label">MY SPACE</div>

        <nav className="learner-nav">
          {navLinks.map((link, index) => {
            const Icon = link.icon;
            const isActive =
              link.href === "/learner"
                ? pathname === "/learner"
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`nav-link ${isActive ? "active" : ""}`}
                onClick={() => setMenuOpen(false)}
              >
                <Icon size={experience === 'early' ? 25 : 19} /> {navLabels[experience][index]}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-label">PREFERENCES</div>
          <button className="nav-link" onClick={logout}>
            <LogOut size={19} /> Sign out
          </button>
          <div className="sidebar-note">
            <span>🌱</span>
            <strong>Every small step matters!</strong>
            <p>Learn at your own pace. You are doing great.</p>
          </div>
        </div>
      </aside>

      <section className="learner-main">
        <header className="learner-header">
          <button
            className="mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <Menu size={22} />
          </button>
          <div className="header-greeting">
            <span>YOUR LEARNING SPACE</span>
            <strong>
              {user ? `Welcome, ${user.email.split("@")[0]}!` : "Welcome!"} 👋
            </strong>
          </div>
          <div className="header-actions">
            <div className="learner-avatar">😊</div>
          </div>
        </header>

        <div className="learner-content">{children}</div>
      </section>
    </main>
  );
}

export default function LearnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <Suspense fallback={<main className="learner-loading"><p>Loading your learning space…</p></main>}>
        <LearnerShell>{children}</LearnerShell>
      </Suspense>
    </AuthProvider>
  );
}
