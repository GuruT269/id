import { NextResponse } from 'next/server';
import { db } from '@/prisma/db';
import { requireLearner } from '@/lib/require-learner';
import { rows } from '@/lib/server/roles';

export async function GET() {
  const auth = await requireLearner();
  if (!auth.success) return auth.response;
  try {
    const assignments = await rows(db.sql.public.ActivityAssignment.select('id', 'teacherId', 'learnerId', 'activityKey', 'objective', 'dueAt', 'status', 'feedback', 'createdAt', 'updatedAt').where(({ learnerId }, { eq }) => eq(learnerId, auth.learnerId)).build());
    return NextResponse.json({
      assignments: assignments.sort((a, b) => new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime()),
    });
  } catch (error) {
    console.error('Learner assignments error:', error);
    return NextResponse.json({ error: 'Unable to load assigned activities.' }, { status: 503 });
  }
}
