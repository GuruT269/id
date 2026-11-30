import { NextResponse } from 'next/server';
import { db } from '@/prisma/db';
import { ensureLearnerLink, requireRole, rows } from '@/lib/server/roles';
import { updateLinkedLearnerExperience } from '@/lib/server/roles';
import { z } from 'zod';

const experienceUpdateSchema = z.object({
  ageBand: z.enum(['early', 'adventure', 'creative', 'independent']).optional(),
  preferences: z.object({
    soundEnabled: z.boolean().optional(), reducedMotion: z.boolean().optional(), highContrast: z.boolean().optional(),
    textSize: z.enum(['standard', 'large', 'largest']).optional(), favoriteCharacter: z.string().max(40).optional(), environment: z.string().max(40).optional(),
  }).strict().optional(),
}).strict();

export async function GET(_request: Request, context: RouteContext<'/api/parent/learners/[id]'>) {
  const auth = await requireRole('PARENT');
  if (!auth.ok) return auth.response;
  const { id } = await context.params;
  if (!(await ensureLearnerLink('PARENT', auth.userId, id))) return NextResponse.json({ error: 'That learner is not linked to your account.' }, { status: 403 });
  try {
    const learner = (await rows(db.sql.public.LearnerProfile.select('id', 'userId', 'displayName', 'preferredTheme', 'accessibilityConfig').build())).find((item) => item.id === id);
    if (!learner) return NextResponse.json({ error: 'Learner profile not found.' }, { status: 404 });
    const [sessions, observationRows, assignmentRows, insightRows] = await Promise.all([
      rows(db.sql.public.LearningSession.select('id', 'learnerId', 'activityKey', 'category', 'totalItems', 'attempts', 'correctItems', 'score', 'assistanceLevel', 'durationSeconds', 'starsEarned', 'completed', 'completedAt', 'startedAt', 'createdAt', 'metadata').where(({ learnerId }, { eq }) => eq(learnerId, id)).build()),
      rows(db.sql.public.TeacherObservation.select('id', 'teacherId', 'learnerId', 'sessionId', 'body', 'visibility', 'createdAt').where(({ learnerId }, { eq }) => eq(learnerId, id)).build()),
      rows(db.sql.public.ActivityAssignment.select('id', 'teacherId', 'learnerId', 'activityKey', 'objective', 'dueAt', 'status', 'feedback', 'createdAt', 'updatedAt').where(({ learnerId }, { eq }) => eq(learnerId, id)).build()),
      rows(db.sql.public.AiInsight.select('id', 'learnerId', 'requestedByUserId', 'agent', 'pipeline', 'promptVersion', 'model', 'response', 'evidenceRefs', 'status', 'reviewedByUserId', 'reviewedAt', 'createdAt').where(({ learnerId }, { eq }) => eq(learnerId, id)).build()),
    ]);
    return NextResponse.json({
      learner,
      sessions,
      observations: observationRows.filter((item) => ['PARENT', 'APPROVED'].includes(String(item.visibility))),
      assignments: assignmentRows.filter((item) => item.status === 'APPROVED_FOR_PARENT'),
      insights: insightRows.filter((item) => item.status === 'APPROVED'),
    });
  } catch { return NextResponse.json({ error: 'Unable to load this learner record.' }, { status: 503 }); }
}

export async function PATCH(request: Request, context: RouteContext<'/api/parent/learners/[id]'>) {
  const auth = await requireRole('PARENT');
  if (!auth.ok) return auth.response;
  const { id } = await context.params;
  const parsed = experienceUpdateSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: 'Experience settings were not valid.' }, { status: 400 });
  try {
    const updated = await updateLinkedLearnerExperience('PARENT', auth.userId, id, parsed.data);
    return updated ? NextResponse.json({ success: true }) : NextResponse.json({ error: 'That learner is not linked to your account.' }, { status: 403 });
  } catch { return NextResponse.json({ error: 'Could not update experience settings.' }, { status: 503 }); }
}
