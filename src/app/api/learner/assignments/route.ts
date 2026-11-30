import { NextResponse } from 'next/server';
import { db } from '@/prisma/db';
import { requireLearner } from '@/lib/require-learner';
import { rows } from '@/lib/server/roles';

export async function GET() {
  const auth = await requireLearner();
  if (!auth.success) return auth.response;
  try {
    const assignments = await rows(db.sql.public.ActivityAssignment.select('id', 'learnerId', 'activityKey', 'objective', 'dueAt', 'status', 'feedback', 'createdAt').where(({ learnerId }, { eq }) => eq(learnerId, auth.learnerId)).build());
    const stages = await rows(db.sql.public.RoadmapStage.select('id', 'learnerId', 'objectiveKey', 'stage', 'status', 'activityKey', 'note', 'updatedAt').where(({ learnerId }, { eq }) => eq(learnerId, auth.learnerId)).build());
    return NextResponse.json({
      assignments: assignments.filter((item) => item.status !== 'CANCELLED'),
      stages,
    });
  } catch {
    return NextResponse.json({ assignments: [], stages: [], warning: 'Assignments could not be loaded.' }, { status: 503 });
  }
}
