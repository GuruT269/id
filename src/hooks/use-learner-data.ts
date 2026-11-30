"use client";

import { useState, useEffect, useCallback } from "react";

interface Profile {
  id: string;
  displayName: string;
  preferredTheme: string;
  accessibilityConfig: Record<string, unknown> | null;
  experience: 'early' | 'adventure' | 'creative' | 'independent';
  preferences: { soundEnabled: boolean; reducedMotion: boolean; highContrast: boolean; textSize: 'standard' | 'large' | 'largest'; favoriteCharacter: string; environment: string };
}

interface Gamification {
  totalStars: number;
  activitiesCompleted: number;
  currentStreak: number;
  longestStreak: number;
  badges: string[];
  lastActivityAt: string | null;
}

interface Session {
  id: string;
  activityKey: string;
  category: string;
  completed: boolean;
  score: number | null;
  correctItems: number;
  totalItems: number;
  attempts: number;
  assistanceLevel: number;
  starsEarned: number;
  createdAt: string;
  completedAt: string | null;
}

interface LearnerData {
  profile: Profile | null;
  gamification: Gamification | null;
  sessions: Session[];
  stats: { totalSessions: number; completedSessions: number } | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useLearnerData(): LearnerData {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [gamification, setGamification] = useState<Gamification | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [stats, setStats] = useState<{ totalSessions: number; completedSessions: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [profileRes, sessionsRes, gamRes] = await Promise.allSettled([
        fetch("/api/learner/profile", { credentials: "same-origin" }),
        fetch("/api/learner/sessions", { credentials: "same-origin" }),
        fetch("/api/learner/gamification", { credentials: "same-origin" }),
      ]);

      if (profileRes.status === "fulfilled" && profileRes.value.ok) {
        const data = await profileRes.value.json();
        setProfile(data.profile);
        setGamification(data.gamification);
        setStats(data.stats);
      } else {
        const reason = profileRes.status === 'fulfilled' ? `Profile service returned ${profileRes.value.status}.` : 'Profile service is unavailable.';
        setError(reason);
      }

      if (sessionsRes.status === "fulfilled" && sessionsRes.value.ok) {
        const data = await sessionsRes.value.json();
        setSessions(data.sessions || []);
      }

      if (gamRes.status === "fulfilled" && gamRes.value.ok) {
        const data = await gamRes.value.json();
        setGamification(data);
      }
    } catch {
      setError("Unable to load your learning data. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void fetchData(); }, 0);
    return () => window.clearTimeout(timer);
  }, [fetchData]);

  return { profile, gamification, sessions, stats, loading, error, refetch: fetchData };
}
