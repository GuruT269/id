import { NextResponse } from 'next/server';
import { db } from '@/prisma/db';
import { getProfileId, linkedLearners, requireRole, rows } from '@/lib/server/roles';
import { latestConsent } from '@/lib/platform/consent';

export async function GET() {
  const auth = await requireRole('PARENT');
  if (!auth.ok) return auth.response;
  try {
    const learners = await linkedLearners('PARENT', auth.userId);
    const consentRecords = await rows(db.sql.public.ConsentRecord.select('id', 'learnerId', 'recordedByUserId', 'purpose', 'status', 'consentVersion', 'recordedAt', 'revokedAt').build());
    const sharingOpen = (learnerId: string) => {
      const latest = latestConsent(consentRecords.filter((item) => item.learnerId === learnerId).map((item) => ({ purpose: String(item.purpose), status: String(item.status), recordedAt: String(item.recordedAt) })), 'data_sharing');
      return !latest || latest.status === 'GRANTED';
    };
    const visibleLearners = learners.filter((learner) => sharingOpen(learner.id));
    const parentId = await getProfileId('PARENT', auth.userId);
    const parentLinks = await rows(db.sql.public.ParentLearner.select('id', 'parentId', 'learnerId', 'status', 'createdAt', 'updatedAt').build());
    const pendingIds = new Set(parentLinks.filter((link) => link.parentId === parentId && link.status === 'PENDING').map((link) => String(link.learnerId)));
    const learnerProfiles = await rows(db.sql.public.LearnerProfile.select('id', 'userId', 'displayName', 'preferredTheme', 'accessibilityConfig').build());
    const pendingLearners = learnerProfiles.filter((learner) => pendingIds.has(String(learner.id))).map((learner) => ({ id: String(learner.id), displayName: String(learner.displayName) }));
    const ids = new Set(visibleLearners.map((learner) => learner.id));
    const [sessionRows, observationRows, assignmentRows, insightRows] = await Promise.all([
      rows(db.sql.public.LearningSession.select('id', 'learnerId', 'activityKey', 'category', 'totalItems', 'attempts', 'correctItems', 'score', 'assistanceLevel', 'durationSeconds', 'starsEarned', 'completed', 'completedAt', 'startedAt', 'createdAt', 'metadata').build()),
      rows(db.sql.public.TeacherObservation.select('id', 'teacherId', 'learnerId', 'sessionId', 'body', 'visibility', 'createdAt').build()),
      rows(db.sql.public.ActivityAssignment.select('id', 'teacherId', 'learnerId', 'activityKey', 'objective', 'dueAt', 'status', 'feedback', 'createdAt', 'updatedAt').build()),
      rows(db.sql.public.AiInsight.select('id', 'learnerId', 'requestedByUserId', 'agent', 'pipeline', 'promptVersion', 'model', 'response', 'evidenceRefs', 'status', 'reviewedByUserId', 'reviewedAt', 'createdAt').build()),
    ]);
    const sessions = sessionRows.filter((row) => ids.has(String(row.learnerId)));
    const observations = observationRows.filter((row) => ids.has(String(row.learnerId)) && ['PARENT', 'APPROVED'].includes(String(row.visibility)));
    const assignments = assignmentRows.filter((row) => ids.has(String(row.learnerId)) && row.status === 'APPROVED_FOR_PARENT');
    return NextResponse.json({
      learners: visibleLearners,
      pendingLearners,
      summaries: visibleLearners.map((learner) => {
        const learnerSessions = sessions.filter((session) => session.learnerId === learner.id);
        return {
          learner,
          completedCount: learnerSessions.filter((session) => session.completed === true).length,
          practicedCount: learnerSessions.length,
          recentSessions: learnerSessions.sort((a, b) => new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime()).slice(0, 8),
          observations: observations.filter((item) => item.learnerId === learner.id).slice(0, 5),
          homeActivities: assignments.filter((item) => item.learnerId === learner.id),
          insights: insightRows.filter((item) => item.learnerId === learner.id && item.status === 'APPROVED'),
        };
      }),
    });
  } catch (error) {
    console.error('Parent dashboard error:', error);
    return NextResponse.json({ error: 'Unable to load parent data. Apply the current database migrations first.' }, { status: 503 });
  }
}
