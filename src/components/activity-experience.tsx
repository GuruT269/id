'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import type { AgeBand } from '@/lib/experience';

type ActivityExperienceState = { ageBand: AgeBand; soundEnabled: boolean; environment: string; reducedMotion: boolean; highContrast: boolean; textSize: string };
const ActivityExperienceContext = createContext<ActivityExperienceState>({ ageBand: 'adventure', soundEnabled: true, environment: 'adventure-islands', reducedMotion: false, highContrast: false, textSize: 'standard' });

export function ActivityExperienceProvider({ children }: { children: React.ReactNode }) {
  const [experience, setExperience] = useState<ActivityExperienceState>({ ageBand: 'adventure', soundEnabled: true, environment: 'adventure-islands', reducedMotion: false, highContrast: false, textSize: 'standard' });
  useEffect(() => {
    let cancelled = false;
    void fetch('/api/learner/profile', { cache: 'no-store' }).then((response) => response.ok ? response.json() : Promise.reject(new Error('Could not load learner experience.'))).then((data) => {
      if (!cancelled) setExperience({ ageBand: data.experience ?? 'adventure', soundEnabled: data.preferences?.soundEnabled !== false, environment: data.preferences?.environment ?? 'adventure-islands', reducedMotion: data.preferences?.reducedMotion === true, highContrast: data.preferences?.highContrast === true, textSize: data.preferences?.textSize ?? 'standard' });
    }).catch(() => undefined);
    return () => { cancelled = true; };
  }, []);
  return <ActivityExperienceContext.Provider value={experience}><div className={`activity-experience activity-experience-${experience.ageBand} ${experience.reducedMotion ? 'activity-reduced-motion' : ''} ${experience.highContrast ? 'activity-high-contrast' : ''}`} data-age-band={experience.ageBand} data-environment={experience.environment} data-text-size={experience.textSize}>{children}</div></ActivityExperienceContext.Provider>;
}

export function useActivityExperience() { return useContext(ActivityExperienceContext); }
