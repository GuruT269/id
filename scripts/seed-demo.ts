import { randomUUID } from 'node:crypto';
import { db } from '../src/prisma/db';
import { hashPassword } from '../src/lib/password';
import { curriculumSeed } from '../src/lib/platform/curriculum';

const password = process.env.DEMO_PASSWORD;
if (!password || password.length < 12) {
  console.error('Set DEMO_PASSWORD to at least 12 characters before seeding.');
  process.exit(1);
}

async function one(plan: unknown) {
  const runtime = await db.connect();
  const rows: Record<string, unknown>[] = [];
  for await (const row of runtime.query(plan as never)) rows.push(row as Record<string, unknown>);
  return rows[0] ?? null;
}

async function ensureUser(email: string, role: 'LEARNER' | 'TEACHER' | 'PARENT', displayName: string) {
  const existing = await one(db.sql.public.User.select('id', 'email', 'role').where(({ email: column }, { eq }) => eq(column, email)).build());
  if (existing) return String(existing.id);
  const userId = randomUUID();
  const passwordHash = await hashPassword(password!);
  await db.transaction(async (tx) => {
    await tx.execute(tx.sql.public.User.insert([{ id: userId, email, passwordHash, role, isActive: true }]).build());
    if (role === 'LEARNER') {
      await tx.execute(tx.sql.public.LearnerProfile.insert([{
        id: randomUUID(), userId, displayName,
        accessibilityConfig: JSON.stringify({
          ageBand: 'adventure', onboardingComplete: true, interests: ['Stories', 'Animals'], goal: 'Tell a short story',
          preferences: { language: 'en', textSize: 'standard', reducedMotion: false, highContrast: false, sensoryFriendly: false, theme: 'orbit', soundEnabled: true },
        }),
      }]).build());
    }
    if (role === 'TEACHER') await tx.execute(tx.sql.public.TeacherProfile.insert([{ id: randomUUID(), userId, displayName }]).build());
    if (role === 'PARENT') await tx.execute(tx.sql.public.ParentProfile.insert([{ id: randomUUID(), userId, displayName }]).build());
  });
  return userId;
}

async function main() {
  const teacherUserId = await ensureUser('teacher.demo@ncet.samanvaya.test', 'TEACHER', 'Ananya Rao');
  const learnerUserId = await ensureUser('learner.demo@ncet.samanvaya.test', 'LEARNER', 'Mira');
  const parentUserId = await ensureUser('parent.demo@ncet.samanvaya.test', 'PARENT', 'Sanjay Kumar');
  const teacher = await one(db.sql.public.TeacherProfile.select('id', 'userId').where(({ userId }, { eq }) => eq(userId, teacherUserId)).build());
  const learner = await one(db.sql.public.LearnerProfile.select('id', 'userId').where(({ userId }, { eq }) => eq(userId, learnerUserId)).build());
  const parent = await one(db.sql.public.ParentProfile.select('id', 'userId').where(({ userId }, { eq }) => eq(userId, parentUserId)).build());
  if (!teacher || !learner || !parent) throw new Error('Profiles were not created.');
  const teacherId = String(teacher.id);
  const learnerId = String(learner.id);
  const parentId = String(parent.id);

  const teacherLink = await one(db.sql.public.TeacherLearner.select('id', 'teacherId', 'learnerId').where(({ teacherId: column }, { eq }) => eq(column, teacherId)).build());
  if (!teacherLink) await db.transaction(async (tx) => tx.execute(tx.sql.public.TeacherLearner.insert([{ id: randomUUID(), teacherId, learnerId, status: 'ACTIVE' }]).build()));
  const parentLink = await one(db.sql.public.ParentLearner.select('id', 'parentId', 'learnerId').where(({ parentId: column }, { eq }) => eq(column, parentId)).build());
  if (!parentLink) await db.transaction(async (tx) => tx.execute(tx.sql.public.ParentLearner.insert([{ id: randomUUID(), parentId, learnerId, status: 'ACTIVE' }]).build()));

  for (const purpose of ['parent_progress_sharing', 'ai_progress_analysis', 'data_sharing', 'camera_processing']) {
    await db.transaction(async (tx) => tx.execute(tx.sql.public.ConsentRecord.insert([{
      id: randomUUID(), learnerId, recordedByUserId: parentUserId, purpose, status: 'GRANTED', consentVersion: '1.1',
    }]).build()));
  }

  const sessionId = randomUUID();
  await db.transaction(async (tx) => {
    await tx.execute(tx.sql.public.LearningSession.insert([{
      id: sessionId, learnerId, activityKey: 'picture-match', category: 'language', totalItems: 4, attempts: 5, correctItems: 2,
      assistanceLevel: 3, completed: true, completedAt: new Date(), starsEarned: 1, durationSeconds: 180,
      metadata: JSON.stringify({ objective: 'Match a familiar picture to its word.', hints: 2, assistance: 'visual' }),
    }]).build());
    await tx.execute(tx.sql.public.ActivityAssignment.insert([{
      id: randomUUID(), teacherId, learnerId, activityKey: 'story-next', objective: 'Follow a story and choose what happens next.', status: 'ASSIGNED',
    }]).build());
    await tx.execute(tx.sql.public.ActivityAssignment.insert([{
      id: randomUUID(), teacherId, learnerId, activityKey: 'morning-sequence', objective: 'Order familiar morning steps at home.', status: 'APPROVED_FOR_PARENT', feedback: 'Approved for home practice. Stop if it feels frustrating.',
    }]).build());
    await tx.execute(tx.sql.public.TeacherObservation.insert([{
      id: randomUUID(), teacherId, learnerId, body: 'Mira asked for the picture to be repeated and then matched two words with a visual cue.', visibility: 'PARENT',
    }]).build());
    await tx.execute(tx.sql.public.AiInsight.insert([{
      id: randomUUID(), learnerId, requestedByUserId: teacherUserId, agent: 'activity-recommendation', pipeline: 'activity-recommendation',
      promptVersion: '1.0', model: 'rule-based-v1', status: 'DRAFT',
      response: JSON.stringify({ summary: 'Repeat picture matching with a visual cue.', recommendation: { nextActivityKey: 'picture-match' } }),
      evidenceRefs: JSON.stringify([{ id: sessionId, title: 'picture-match session', source: 'Authorized learner record' }]),
    }]).build());
    await tx.execute(tx.sql.public.Notification.insert([{
      id: randomUUID(), userId: teacherUserId, kind: 'review', title: 'A draft is waiting', body: 'Review the picture-match recommendation before assigning it.', href: '/teacher/recommendations',
    }]).build());
  });

  for (const domain of curriculumSeed) {
    const existing = await one(db.sql.public.LearningDomain.select('id', 'key').where(({ key }, { eq }) => eq(key, domain.key)).build());
    if (existing) continue;
    const domainId = randomUUID();
    const skillId = randomUUID();
    await db.transaction(async (tx) => {
      await tx.execute(tx.sql.public.LearningDomain.insert([{ id: domainId, key: domain.key, title: domain.title, summary: domain.summary }]).build());
      await tx.execute(tx.sql.public.LearningSkill.insert([{ id: skillId, domainId, key: domain.skill.key, title: domain.skill.title }]).build());
      await tx.execute(tx.sql.public.LearningObjective.insert([{ id: randomUUID(), skillId, key: domain.objective.key, statement: domain.objective.statement }]).build());
    });
  }

  console.log('Seeded demo accounts:');
  console.log(' teacher.demo@ncet.samanvaya.test');
  console.log(' learner.demo@ncet.samanvaya.test');
  console.log(' parent.demo@ncet.samanvaya.test');
  console.log(' Password is the DEMO_PASSWORD in your local environment, not stored in git.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
