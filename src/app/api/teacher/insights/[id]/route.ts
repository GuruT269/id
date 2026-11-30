import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { getProfileId, requireRole, rows } from '@/lib/server/roles';

const reviewSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED', 'DRAFT']),
  decision: z.enum(['approve', 'modify', 'reject', 'request_another', 'assign_alternative', 'request_observation']).optional(),
  decisionNote: z.string().trim().max(1000).optional(),
  outcome: z.record(z.string(), z.unknown()).optional(),
});

export async function PATCH(request: Request, context: RouteContext<'/api/teacher/insights/[id]'>) {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  const { id } = await context.params;
  const parsed = reviewSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Choose what to do with this draft.' }, { status: 400 });
  try {
    const insight = (await rows(db.sql.public.AiInsight.select('id', 'learnerId', 'requestedByUserId', 'agent', 'pipeline', 'promptVersion', 'model', 'response', 'evidenceRefs', 'status', 'reviewedByUserId', 'reviewedAt', 'decision', 'decisionNote', 'outcome', 'createdAt').build())).find((item) => item.id === id);
    if (!insight) return NextResponse.json({ error: 'Draft insight was not found.' }, { status: 404 });
    const teacherId = await getProfileId('TEACHER', auth.userId);
    if (insight.learnerId) {
      const linked = (await rows(db.sql.public.TeacherLearner.select('id', 'teacherId', 'learnerId', 'status', 'createdAt', 'updatedAt').build())).some((link) => link.teacherId === teacherId && link.learnerId === insight.learnerId && link.status === 'ACTIVE');
      if (!linked) return NextResponse.json({ error: 'That learner is not assigned to your account.' }, { status: 403 });
    } else if (insight.requestedByUserId !== auth.userId) {
      return NextResponse.json({ error: 'Only the requesting teacher can review this general guidance draft.' }, { status: 403 });
    }
    const runtime = await db.connect();
    try {
      await runtime.execute(db.sql.public.AiInsight.update({
        status: parsed.data.status,
        reviewedByUserId: auth.userId,
        reviewedAt: new Date(),
        decision: parsed.data.decision ?? null,
        decisionNote: parsed.data.decisionNote ?? null,
        outcome: parsed.data.outcome ? JSON.stringify(parsed.data.outcome) : null,
      }).where(({ id: insightId }, { eq }) => eq(insightId, id)).build());
    } finally {
        // Do not close the shared client; it serves later requests.
      }
    return NextResponse.json({ status: parsed.data.status });
  } catch { return NextResponse.json({ error: 'Unable to review this draft.' }, { status: 503 }); }
}
