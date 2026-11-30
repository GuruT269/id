import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { hashPassword } from '@/lib/password';
import { getProfileId, linkedLearners, requireRole, rows } from '@/lib/server/roles';
import { safePlatform, writeAudit } from '@/lib/server/platform';

const schema = z.object({
  displayName: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(12).max(72),
  ageBand: z.enum(['early', 'adventure', 'creative', 'independent']).default('adventure'),
});

export async function GET() {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  try {
    const learners = await linkedLearners('TEACHER', auth.userId);
    return NextResponse.json({ learners });
  } catch {
    return NextResponse.json({ error: 'Unable to load learners.' }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Enter a name, email and a password of at least 12 characters.' }, { status: 400 });
  try {
    const teacherId = await getProfileId('TEACHER', auth.userId);
    if (!teacherId) return NextResponse.json({ error: 'Teacher profile was not found.' }, { status: 404 });
    const existing = await rows(db.sql.public.User.select('id', 'email').where(({ email }, { eq }) => eq(email, parsed.data.email)).build());
    if (existing.length) return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    const userId = randomUUID();
    const learnerId = randomUUID();
    const passwordHash = await hashPassword(parsed.data.password);
    await db.transaction(async (tx) => {
      await tx.execute(tx.sql.public.User.insert([{ id: userId, email: parsed.data.email, passwordHash, role: 'LEARNER', isActive: true }]).build());
      await tx.execute(tx.sql.public.LearnerProfile.insert([{
        id: learnerId,
        userId,
        displayName: parsed.data.displayName,
        preferredTheme: 'kindred-night',
        accessibilityConfig: JSON.stringify({ ageBand: parsed.data.ageBand, preferences: { onboardingComplete: false, wellbeingEnabled: true, language: 'en' } }),
      }]).build());
      await tx.execute(tx.sql.public.TeacherLearner.insert([{ id: randomUUID(), teacherId, learnerId, status: 'ACTIVE' }]).build());
    });
    await safePlatform(() => writeAudit({ actorUserId: auth.userId, action: 'learner.create', entityType: 'LearnerProfile', entityId: learnerId }));
    return NextResponse.json({ created: true, learnerId }, { status: 201 });
  } catch (error) {
    console.error('Create learner error:', error);
    return NextResponse.json({ error: 'Unable to create the learner account.' }, { status: 503 });
  }
}
