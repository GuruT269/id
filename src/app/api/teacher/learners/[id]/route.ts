import { NextResponse } from 'next/server';
import { db } from '@/prisma/db';
import { ensureLearnerLink, requireRole, rows } from '@/lib/server/roles';
import { updateLinkedLearnerExperience } from '@/lib/server/roles';
import { z } from 'zod';

const experienceUpdateSchema = z.object({
  ageBand: z.enum(['early', 'adventure', 'creative', 'independent']).optional(),
  preferences: z.object({
    soundEnabled: z.boolean().optional(), reducedMotion: z.boolean().optional(), highContrast: z.boolean().optional(),
    sensoryFriendly: z.boolean().optional(), wellbeingEnabled: z.boolean().optional(), tts: z.boolean().optional(),
    language: z.enum(['en', 'kn']).optional(),
    textSize: z.enum(['standard', 'large', 'largest']).optional(), favoriteCharacter: z.string().max(40).optional(), environment: z.string().max(40).optional(),
  }).strict().optional(),
}).strict();

export async function GET(_request: Request, context: RouteContext<'/api/teacher/learners/[id]'>) {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  const { id } = await context.params;
  if (!(await ensureLearnerLink('TEACHER', auth.userId, id))) return NextResponse.json({ error: 'That learner is not assigned to your account.' }, { status: 403 });
  try {
    const learner = (await rows(db.sql.public.LearnerProfile.select('id', 'userId', 'displayName', 'preferredTheme', 'accessibilityConfig').build())).find((item) => item.id === id);
    if (!learner) return NextResponse.json({ error: 'Learner profile not found.' }, { status: 404 });
    const [sessions, observations, assignments, insights] = await Promise.all([
      rows(db.sql.public.LearningSession.select('id', 'learnerId', 'activityKey', 'category', 'totalItems', 'attempts', 'correctItems', 'score', 'assistanceLevel', 'durationSeconds', 'starsEarned', 'completed', 'completedAt', 'startedAt', 'createdAt', 'metadata').where(({ learnerId }, { eq }) => eq(learnerId, id)).build()),
      rows(db.sql.public.TeacherObservation.select('id', 'teacherId', 'learnerId', 'sessionId', 'body', 'visibility', 'createdAt').where(({ learnerId }, { eq }) => eq(learnerId, id)).build()),
      rows(db.sql.public.ActivityAssignment.select('id', 'teacherId', 'learnerId', 'activityKey', 'objective', 'dueAt', 'status', 'feedback', 'createdAt', 'updatedAt').where(({ learnerId }, { eq }) => eq(learnerId, id)).build()),
      rows(db.sql.public.AiInsight.select('id', 'learnerId', 'requestedByUserId', 'agent', 'pipeline', 'promptVersion', 'model', 'response', 'evidenceRefs', 'status', 'reviewedByUserId', 'reviewedAt', 'createdAt').where(({ learnerId }, { eq }) => eq(learnerId, id)).build()),
    ]);
    return NextResponse.json({ learner, sessions, observations, assignments, insights });
  } catch { return NextResponse.json({ error: 'Unable to load this learner record.' }, { status: 503 }); }
}

export async function PATCH(request: Request, context: RouteContext<'/api/teacher/learners/[id]'>) {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  const { id } = await context.params;
  const parsed = experienceUpdateSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: 'Experience settings were not valid.' }, { status: 400 });
  try {
    const updated = await updateLinkedLearnerExperience('TEACHER', auth.userId, id, parsed.data);
    return updated ? NextResponse.json({ success: true }) : NextResponse.json({ error: 'That learner is not assigned to your account.' }, { status: 403 });
  } catch { return NextResponse.json({ error: 'Could not update experience settings.' }, { status: 503 }); }
}
