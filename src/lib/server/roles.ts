import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { db } from '@/prisma/db';
import { verifySession } from '@/lib/session';
import { readAccessibilityConfig } from '@/lib/experience';

export type Role = 'LEARNER' | 'TEACHER' | 'PARENT';

export async function requireRole(role: Role) {
  const session = await verifySession();
  if (!session) return { ok: false as const, response: NextResponse.json({ error: 'Sign in to continue.' }, { status: 401 }) };
  if (session.role !== role) return { ok: false as const, response: NextResponse.json({ error: 'This space is not available to your account.' }, { status: 403 }) };
  try {
    const user = (await rows(db.sql.public.User.select('id', 'role', 'isActive').where(({ id }, { eq }) => eq(id, session.userId)).build()))[0];
    if (!user || user.isActive !== true || user.role !== role) return { ok: false as const, response: NextResponse.json({ error: 'Account is inactive or no longer has access.' }, { status: 401 }) };
  } catch {
    return { ok: false as const, response: NextResponse.json({ error: 'Unable to verify account access.' }, { status: 503 }) };
  }
  return { ok: true as const, userId: session.userId };
}

export async function rows(plan: unknown): Promise<Record<string, unknown>[]> {
  const runtime = await db.connect();
  try {
    const result: Record<string, unknown>[] = [];
    for await (const row of runtime.query(plan as never)) result.push(row as Record<string, unknown>);
    return result;
  } finally {
    // Keep the process-wide client open for subsequent requests.
  }
}

export async function execute(plan: unknown): Promise<void> {
  const runtime = await db.connect();
  try { await runtime.execute(plan as never); } finally {
        // Do not close the shared client; it serves later requests.
      }
}

export async function getProfileId(role: 'TEACHER' | 'PARENT', userId: string): Promise<string | null> {
  const plan = role === 'TEACHER'
    ? db.sql.public.TeacherProfile.select('id', 'userId').where(({ userId: column }, { eq }) => eq(column, userId)).build()
    : db.sql.public.ParentProfile.select('id', 'userId').where(({ userId: column }, { eq }) => eq(column, userId)).build();
  return String((await rows(plan))[0]?.id ?? '') || null;
}

export async function linkedLearners(role: 'TEACHER' | 'PARENT', userId: string) {
  const profileId = await getProfileId(role, userId);
  if (!profileId) return [];
  const plan = role === 'TEACHER'
    ? db.sql.public.TeacherLearner.select('id', 'teacherId', 'learnerId', 'status').where(({ teacherId }, { eq }) => eq(teacherId, profileId)).build()
    : db.sql.public.ParentLearner.select('id', 'parentId', 'learnerId', 'status').where(({ parentId }, { eq }) => eq(parentId, profileId)).build();
  const links = await rows(plan);
  const learners = await rows(db.sql.public.LearnerProfile.select('id', 'displayName', 'preferredTheme', 'userId').build());
  const users = await rows(db.sql.public.User.select('id', 'email').build());
  const active = new Set(links.filter((link) => link.status === 'ACTIVE').map((link) => String(link.learnerId)));
  return learners.filter((learner) => active.has(String(learner.id))).map((learner) => ({
    id: String(learner.id),
    displayName: String(learner.displayName),
    preferredTheme: String(learner.preferredTheme),
    userId: String(learner.userId),
    email: String(users.find((user) => user.id === learner.userId)?.email ?? ''),
  }));
}

export async function ensureLearnerLink(role: 'TEACHER' | 'PARENT', userId: string, learnerId: string) {
  const learners = await linkedLearners(role, userId);
  return learners.some((learner) => learner.id === learnerId);
}

export async function updateLinkedLearnerExperience(role: 'TEACHER' | 'PARENT', userId: string, learnerId: string, updates: { ageBand?: string; preferences?: Record<string, unknown> }) {
  if (!(await ensureLearnerLink(role, userId, learnerId))) return false;
  const learner = (await rows(db.sql.public.LearnerProfile.select('id', 'accessibilityConfig').where(({ id }, { eq }) => eq(id, learnerId)).build()))[0];
  if (!learner) return false;
  const current = readAccessibilityConfig(learner.accessibilityConfig);
  const preferences = updates.preferences ? { ...(current.preferences && typeof current.preferences === 'object' ? current.preferences as Record<string, unknown> : {}), ...updates.preferences } : current.preferences;
  const accessibilityConfig = { ...current, ...(updates.ageBand ? { ageBand: updates.ageBand } : {}), ...(preferences ? { preferences } : {}) };
  await execute(db.sql.public.LearnerProfile.update({ accessibilityConfig: JSON.stringify(accessibilityConfig) }).where(({ id }, { eq }) => eq(id, learnerId)).build());
  return true;
}

export async function createObservation(input: { teacherId: string; learnerId: string; body: string; visibility: string }) {
  const teacherId = await getProfileId('TEACHER', input.teacherId);
  if (!teacherId) throw new Error('Teacher profile not found.');
  await execute(db.sql.public.TeacherObservation.insert([{
    id: randomUUID(), teacherId, learnerId: input.learnerId,
    body: input.body, visibility: input.visibility,
  }]).build());
}
