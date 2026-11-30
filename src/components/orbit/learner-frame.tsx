'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { t, type Language } from '@/lib/platform/i18n';
import type { AgeBand } from '@/lib/experience';

type Prefs = {
  language: Language;
  reducedMotion: boolean;
  highContrast: boolean;
  sensoryFriendly: boolean;
  textSize: 'standard' | 'large' | 'largest';
  theme: 'orbit' | 'daylight';
  soundEnabled: boolean;
};

const links = [
  ['/learner', 'home'],
  ['/learner/world', 'worlds'],
  ['/learner/roadmap', 'roadmap'],
  ['/learner/activities', 'activities'],
  ['/learner/wellbeing', 'wellbeing'],
  ['/learner/progress', 'progress'],
  ['/learner/rewards', 'rewards'],
  ['/learner/gestures', 'gestures'],
  ['/learner/settings', 'settings'],
] as const;

export function LearnerFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [prefs, setPrefs] = useState<Prefs>({ language: 'en', reducedMotion: false, highContrast: false, sensoryFriendly: false, textSize: 'standard', theme: 'orbit', soundEnabled: true });
  const [profileName, setProfileName] = useState('Explorer');
  const [band, setBand] = useState<AgeBand>('adventure');
  const bare = pathname === '/learner/auth' || (pathname.startsWith('/learner/activities/') && pathname !== '/learner/activities');

  useEffect(() => {
    if (bare) return;
    let cancelled = false;
    void fetch('/api/learner/profile', { cache: 'no-store' }).then(async (response) => {
      if (response.status === 401) { router.replace('/learner/auth'); return null; }
      return response.ok ? response.json() : null;
    }).then((data) => {
      if (!data || cancelled) return;
      setProfileName(data.profile.displayName);
      setBand(data.profile.experience);
      setPrefs((current) => ({ ...current, ...data.profile.preferences }));
    }).catch(() => undefined);
    return () => { cancelled = true; };
  }, [bare, pathname, router]);

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/learner/auth');
  }

  if (bare) return <>{children}</>;
  const motion = prefs.reducedMotion || prefs.sensoryFriendly ? 'reduce' : 'full';
  return (
    <div className="orbit" lang={prefs.language} data-theme={prefs.theme} data-contrast={prefs.highContrast ? 'high' : 'default'} data-motion={motion} data-text={prefs.textSize} data-profile={band}>
      <div className="starfield" aria-hidden="true" />
      <a className="skip" href="#content">Skip to content</a>
      <header className="orbit-nav">
        <Link className="brand" href="/learner"><span className="mark">S</span><span><b>{t(prefs.language, 'brand')}</b><small>{profileName}</small></span></Link>
        <nav className="orbit-links" aria-label="Learner">
          {links.map(([href, key]) => (
            <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}>{t(prefs.language, key)}</Link>
          ))}
          <button className="text-btn" type="button" onClick={() => void logout()}>{t(prefs.language, 'signOut')}</button>
        </nav>
      </header>
      <main id="content" className="orbit-main">{children}</main>
    </div>
  );
}
