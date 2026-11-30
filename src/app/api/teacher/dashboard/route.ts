import { NextResponse } from 'next/server';
import { db } from '@/prisma/db';
import { linkedLearners, requireRole, rows } from '@/lib/server/roles';

export async function GET() {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  try {
    const learners = await linkedLearners('TEACHER', auth.userId);
    const ids = new Set(learners.map((learner) => learner.id));
    const [sessionRows, observationRows, assignmentRows, insightRows] = await Promise.all([
      rows(db.sql.public.LearningSession.select('id', 'learnerId', 'activityKey', 'category', 'totalItems', 'attempts', 'correctItems', 'score', 'assistanceLevel', 'durationSeconds', 'starsEarned', 'completed', 'completedAt', 'startedAt', 'createdAt', 'metadata').build()),
      rows(db.sql.public.TeacherObservation.select('id', 'teacherId', 'learnerId', 'sessionId', 'body', 'visibility', 'createdAt').build()),
      rows(db.sql.public.ActivityAssignment.select('id', 'teacherId', 'learnerId', 'activityKey', 'objective', 'dueAt', 'status', 'feedback', 'createdAt', 'updatedAt').build()),
      rows(db.sql.public.AiInsight.select('id', 'learnerId', 'requestedByUserId', 'agent', 'pipeline', 'promptVersion', 'model', 'response', 'evidenceRefs', 'status', 'reviewedByUserId', 'reviewedAt', 'createdAt').build()),
    ]);
    const sessions = sessionRows.filter((row) => ids.has(String(row.learnerId)));
    const observations = observationRows.filter((row) => ids.has(String(row.learnerId)));
    const assignments = assignmentRows.filter((row) => ids.has(String(row.learnerId)));
    return NextResponse.json({
      learners,
      summary: {
        learnerCount: learners.length,
        activeLearners: new Set(sessions.filter((row) => new Date(String(row.createdAt)).getTime() > Date.now() - 30 * 86400000).map((row) => row.learnerId)).size,
        activitiesCompleted: sessions.filter((row) => row.completed === true).length,
        objectivesPracticed: new Set(assignments.map((row) => row.objective)).size,
        pendingAssignments: assignments.filter((row) => row.status === 'ASSIGNED').length,
        observationCount: observations.length,
      },
      sessions: sessions.sort((a, b) => new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime()).slice(0, 30),
      observations: observations.sort((a, b) => new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime()).slice(0, 20),
      assignments: assignments.sort((a, b) => new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime()),
      draftInsights: insightRows.filter((item) => item.learnerId && ids.has(String(item.learnerId)) && item.status === 'DRAFT').sort((a, b) => new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime()),
    });
  } catch (error) {
    console.error('Teacher dashboard error:', error);
    return NextResponse.json({ error: 'Unable to load teacher data. Apply the current database migrations first.' }, { status: 503 });
  }
}
