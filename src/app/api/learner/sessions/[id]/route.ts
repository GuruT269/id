import { NextResponse } from 'next/server';
import { db } from '@/prisma/db';
import { requireLearner } from '@/lib/require-learner';
import { writeSync } from '@/lib/server/records';
import { z } from 'zod';

const updateSchema = z.object({
  completed: z.boolean().optional(), correctItems: z.number().int().min(0).optional(),
  attempts: z.number().int().min(0).optional(), score: z.number().min(0).max(100).optional(),
  assistanceLevel: z.number().int().min(1).max(6).optional(), durationSeconds: z.number().int().min(0).max(86400).optional(),
  starsEarned: z.number().int().min(0).max(3).optional(), metadata: z.record(z.string(), z.unknown()).optional(),
});

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireLearner();
  if (!auth.success) return auth.response;

  const { id } = await params;

  try {
    const parsed = updateSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: 'Activity results were not valid.' }, { status: 400 });
    const body = parsed.data;

    const select = db.sql.public.LearningSession.select('id', 'learnerId', 'activityKey', 'category', 'totalItems', 'attempts', 'correctItems', 'score', 'assistanceLevel', 'durationSeconds', 'starsEarned', 'completed', 'completedAt', 'startedAt', 'createdAt', 'metadata').where(({ id: sessionId }, { eq }) => eq(sessionId, id)).build();
    const found: Record<string, unknown>[] = [];
    const check = await db.connect();
    try { for await (const row of check.query(select)) found.push(row as Record<string, unknown>); }
    finally {
        // Do not close the shared client; it serves later requests.
      }
    if (!found[0] || found[0].learnerId !== auth.learnerId) return NextResponse.json({ error: 'Activity session not found.' }, { status: 404 });
    const updates: Record<string, unknown> = {};

    if (body.completed !== undefined) updates.completed = body.completed;
    if (body.correctItems !== undefined) updates.correctItems = body.correctItems;
    if (body.attempts !== undefined) updates.attempts = body.attempts;
    if (body.score !== undefined) updates.score = body.score;
    if (body.durationSeconds !== undefined) updates.durationSeconds = body.durationSeconds;
    if (body.starsEarned !== undefined) updates.starsEarned = body.starsEarned;
    if (body.assistanceLevel !== undefined) updates.assistanceLevel = body.assistanceLevel;
    if (body.metadata !== undefined) updates.metadata = JSON.stringify(body.metadata);
    if (body.completed) updates.completedAt = new Date();

    const runtime = await db.connect();

    try {
      const plan = db.sql.public.LearningSession.update(updates)
        .where(({ id: sessionId }, { eq }) => eq(sessionId, id))
        .build();

      await runtime.execute(plan);

      if (body.completed) {
        const assignmentsPlan = db.sql.public.ActivityAssignment.select('id', 'teacherId', 'learnerId', 'activityKey', 'objective', 'dueAt', 'status', 'feedback', 'createdAt', 'updatedAt').build();
        const assignments: Record<string, unknown>[] = [];
        for await (const row of runtime.query(assignmentsPlan)) assignments.push(row as Record<string, unknown>);
        for (const assignment of assignments.filter((item) => item.status === 'ASSIGNED' && item.learnerId === auth.learnerId && item.activityKey === found[0].activityKey)) {
          await runtime.execute(db.sql.public.ActivityAssignment.update({ status: 'COMPLETED_PENDING_REVIEW' })
            .where(({ id: assignmentId }, { eq }) => eq(assignmentId, String(assignment.id))).build());
        }
      }

      if (body.completed) await writeSync({ learnerId: auth.learnerId, kind: 'activity.completed', payload: { sessionId: id, activityKey: found[0].activityKey } });
      return NextResponse.json({ success: true, message: 'Session updated.' });
    } finally {
      // Keep the process-wide client open for subsequent requests.
    }
  } catch (error) {
    console.error('Session update error:', error);
    return NextResponse.json({ error: 'Unable to update session.' }, { status: 500 });
  }
}
