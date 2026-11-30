import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { ensureLearnerLink, requireRole, rows } from '@/lib/server/roles';

const schema = z.object({
  learnerId: z.string().uuid(),
  objectiveKey: z.string().min(2).max(80),
  stage: z.enum(['Domain', 'Skill', 'Objective', 'Activity', 'Evidence', 'Review', 'Next']),
  status: z.enum(['OPEN', 'ACTIVE', 'REVISIT', 'DONE']).default('OPEN'),
  activityKey: z.string().max(80).optional(),
  note: z.string().max(400).optional(),
});

export async function GET(request: Request) {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  const learnerId = new URL(request.url).searchParams.get('learnerId');
  try {
    const stages = await rows(db.sql.public.RoadmapStage.select('id', 'learnerId', 'objectiveKey', 'stage', 'status', 'activityKey', 'note', 'createdAt', 'updatedAt').build());
    const visible = learnerId ? stages.filter((stage) => stage.learnerId === learnerId) : stages;
    return NextResponse.json({ stages: visible });
  } catch {
    return NextResponse.json({ stages: [], warning: 'Roadmap stages need the latest migration.' });
  }
}

export async function POST(request: Request) {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Roadmap details were not valid.' }, { status: 400 });
  if (!(await ensureLearnerLink('TEACHER', auth.userId, parsed.data.learnerId))) return NextResponse.json({ error: 'That learner is not assigned to your account.' }, { status: 403 });
  try {
    await db.transaction(async (tx) => tx.execute(tx.sql.public.RoadmapStage.insert([{
      id: randomUUID(),
      learnerId: parsed.data.learnerId,
      objectiveKey: parsed.data.objectiveKey,
      stage: parsed.data.stage,
      status: parsed.data.status,
      activityKey: parsed.data.activityKey ?? null,
      note: parsed.data.note ?? null,
    }]).build()));
    return NextResponse.json({ saved: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to save the roadmap stage.' }, { status: 503 });
  }
}
