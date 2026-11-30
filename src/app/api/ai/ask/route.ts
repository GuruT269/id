import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { ensureLearnerLink, getProfileId, requireRole, rows } from '@/lib/server/roles';
import { generateGroundedAnswer, retrieveContent, retrieveProgress, retrieveSupport, storeInsight } from '@/lib/server/rag';
import { decideNextActivity } from '@/lib/adaptation';

const schema = z.object({
  question: z.string().trim().min(3).max(1200),
  pipeline: z.enum(['LEARNING_CONTENT', 'LEARNER_PROGRESS', 'SUPPORT', 'ACTIVITY_RECOMMENDATION']),
  learnerId: z.string().uuid().optional(),
});

export async function POST(request: Request) {
  const session = await (async () => {
    for (const role of ['LEARNER', 'TEACHER', 'PARENT'] as const) {
      const auth = await requireRole(role);
      if (auth.ok) return { role, userId: auth.userId };
    }
    return null;
  })();
  if (!session) return NextResponse.json({ error: 'Sign in to use the learning assistant.' }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Ask a short question and choose an information source.' }, { status: 400 });
  const { question, pipeline, learnerId } = parsed.data;

  try {
    if (pipeline === 'LEARNING_CONTENT') {
      const sources = await retrieveContent(question);
      const result = await generateGroundedAnswer(question, sources, session.role);
      const insightId = await storeInsight({ requestedByUserId: session.userId, agent: 'Learning Content Retrieval Agent', pipeline, model: result.model, response: { answer: result.answer }, evidenceRefs: sources.map(({ id, title, source }) => ({ id, title, source })) });
      return NextResponse.json({ answer: result.answer, citations: sources.map(({ id, title, source }) => ({ id, title, source })), insightId, model: result.model, reviewStatus: 'DRAFT' });
    }

    if (pipeline === 'SUPPORT') {
      if (session.role === 'LEARNER') return NextResponse.json({ error: 'This guidance assistant is for teachers and parents.' }, { status: 403 });
      const sources = await retrieveSupport(question, session.role);
      const result = await generateGroundedAnswer(question, sources, session.role);
      const insightId = await storeInsight({ requestedByUserId: session.userId, agent: session.role === 'TEACHER' ? 'Teacher Assistance and Reporting Agent' : 'Parent Progress Communication Agent', pipeline, model: result.model, response: { answer: result.answer }, evidenceRefs: sources.map(({ id, title, source }) => ({ id, title, source })) });
      return NextResponse.json({ answer: result.answer, citations: sources.map(({ id, title, source }) => ({ id, title, source })), insightId, model: result.model, reviewStatus: 'DRAFT' });
    }

    if (pipeline === 'ACTIVITY_RECOMMENDATION') {
      if (session.role !== 'TEACHER' || !learnerId) return NextResponse.json({ error: 'Only a teacher can request an activity recommendation for an assigned learner.' }, { status: 403 });
      if (!(await ensureLearnerLink('TEACHER', session.userId, learnerId))) return NextResponse.json({ error: 'That learner is not assigned to your account.' }, { status: 403 });
      const sessionRows = await rows(db.sql.public.LearningSession.select('id', 'learnerId', 'activityKey', 'category', 'totalItems', 'attempts', 'correctItems', 'score', 'assistanceLevel', 'durationSeconds', 'starsEarned', 'completed', 'completedAt', 'startedAt', 'createdAt', 'metadata').where(({ learnerId: column }, { eq }) => eq(column, learnerId)).build());
      const relevant = sessionRows.sort((a, b) => new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime());
      const last = relevant[0];
      if (!last) return NextResponse.json({ answer: 'No saved learning sessions are available yet. Assign an activity and try again after the learner has practiced.', citations: [], reviewStatus: 'DRAFT' });
      const meta = (typeof last.metadata === 'string' ? JSON.parse(last.metadata) : last.metadata ?? {}) as Record<string, unknown>;
      const recommendation = decideNextActivity({ correct: Number(last.correctItems ?? 0), total: Number(last.totalItems ?? 1), attempts: Number(last.attempts ?? 0), assistanceLevel: Number(last.assistanceLevel ?? 1), hints: Number(meta.hints ?? 0), activityKey: String(last.activityKey) });
      const answer = `${recommendation.nextActivity.title} — ${recommendation.nextActivity.objective}\n\nWhy: ${recommendation.reason}\n\nSuggested support: ${recommendation.decision === 'REPEAT_WITH_VISUAL_CUE' ? 'offer a visual cue and repeat the current objective' : 'let the learner choose whether to continue'}\n\nThis is a rule-based draft from the latest saved session. A teacher should review it before assigning.`;
      const insightId = await storeInsight({ learnerId, requestedByUserId: session.userId, agent: 'Personalized Activity Recommendation Agent', pipeline, model: recommendation.ruleVersion, response: { answer, decision: recommendation.decision }, evidenceRefs: [{ id: String(last.id), title: `${String(last.activityKey)} session`, source: 'Authorized learner activity record' }] });
      return NextResponse.json({ answer, citations: [{ id: String(last.id), title: `${String(last.activityKey)} session`, source: 'Authorized learner activity record' }], insightId, model: recommendation.ruleVersion, reviewStatus: 'DRAFT' });
    }

    if (session.role === 'LEARNER' || !learnerId) return NextResponse.json({ error: 'Only an authorized teacher or linked parent can request learner progress analysis.' }, { status: 403 });
    if (!(await ensureLearnerLink(session.role, session.userId, learnerId))) return NextResponse.json({ error: 'That learner is not linked to your account.' }, { status: 403 });
    const profileId = session.role === 'TEACHER' ? await getProfileId('TEACHER', session.userId) : null;
    const [sessionRows, observationRows] = await Promise.all([
      rows(db.sql.public.LearningSession.select('id', 'learnerId', 'activityKey', 'category', 'totalItems', 'attempts', 'correctItems', 'score', 'assistanceLevel', 'durationSeconds', 'starsEarned', 'completed', 'completedAt', 'startedAt', 'createdAt', 'metadata').where(({ learnerId: column }, { eq }) => eq(column, learnerId)).build()),
      rows(db.sql.public.TeacherObservation.select('id', 'teacherId', 'learnerId', 'sessionId', 'body', 'visibility', 'createdAt').where(({ learnerId: column }, { eq }) => eq(column, learnerId)).build()),
    ]);
    const observations = observationRows.filter((item) => session.role === 'TEACHER'
      ? item.teacherId === profileId
      : ['PARENT', 'APPROVED'].includes(String(item.visibility)));
    const evidence = [
      ...sessionRows.map((item) => ({ id: String(item.id), title: `${String(item.activityKey)} session`, createdAt: String(item.createdAt), content: `Observed record: activity ${String(item.activityKey)}; category ${String(item.category)}; completed ${String(item.completed)}; correct responses ${String(item.correctItems)} of ${String(item.totalItems)}; assistance level ${String(item.assistanceLevel)}; attempts ${String(item.attempts)}; hints and response details are stored in session metadata.` })),
      ...observations.map((item) => ({ id: String(item.id), title: 'Teacher observation', createdAt: String(item.createdAt), content: `Teacher recorded: ${String(item.body)}` })),
    ];
    const sources = await retrieveProgress(question, evidence);
    if (session.role === 'PARENT' && sources.length === 0) {
      return NextResponse.json({ answer: 'There are no matching saved records to share yet. You can review approved session totals on your dashboard or ask the teacher for an update.', citations: [], reviewStatus: 'NO_MATCHING_RECORDS' });
    }
    let answer = sources.length
      ? `This draft summarizes the matching approved records. ${sources.slice(0, 4).map((source, index) => `\n\n[${index + 1}] ${source.content}`).join('')}\n\nPlease review the source records before sharing or using this summary. These observations do not diagnose ability or a condition.`
      : 'There are no stored records that match this question yet. Complete and save learning sessions or add an authorized teacher observation, then try again.';
    let model = 'evidence-summary-v1';
    const aiConsents = await rows(db.sql.public.ConsentRecord.select('id', 'learnerId', 'recordedByUserId', 'purpose', 'status', 'consentVersion', 'recordedAt', 'revokedAt').where(({ learnerId: column }, { eq }) => eq(column, learnerId)).build());
    const latestAiConsent = aiConsents.filter((item) => item.purpose === 'ai_progress_analysis')
      .sort((a, b) => new Date(String(b.recordedAt)).getTime() - new Date(String(a.recordedAt)).getTime())[0];
    const hasAiConsent = latestAiConsent?.status === 'GRANTED';
    const modelSafeSources = sources.filter((source) => source.title !== 'Teacher observation');
    if (modelSafeSources.length && hasAiConsent && process.env.AI_LEARNER_INSIGHTS_ENABLED === 'true' && process.env.AI_API_KEY) {
      const generated = await generateGroundedAnswer(question, modelSafeSources, session.role);
      answer = `${generated.answer}\n\nThis is an AI-generated draft from de-identified activity evidence. An assigned teacher must review it before it is shared.`;
      model = generated.model;
    }
    const insightId = await storeInsight({ learnerId, requestedByUserId: session.userId, agent: session.role === 'TEACHER' ? 'Learner Progress Analysis Agent' : 'Parent Progress Communication Agent', pipeline, model, response: { answer, uncertainty: sources.length ? 'This summary reflects only available stored records and needs human review.' : 'No matching records were found.' }, evidenceRefs: sources.map(({ id, title, source }) => ({ id, title, source })) });
    if (session.role === 'PARENT') {
      return NextResponse.json({ answer: 'Your question was sent to the teaching team for review. Any AI-generated progress interpretation will appear here only after an assigned teacher approves it.', citations: [], insightId, model, reviewStatus: 'PENDING_TEACHER_REVIEW' });
    }
    return NextResponse.json({ answer, citations: sources.map(({ id, title, source }) => ({ id, title, source })), insightId, model, reviewStatus: 'DRAFT' });
  } catch (error) {
    console.error('AI request error:', error);
    return NextResponse.json({ error: 'The assistant could not complete that request.' }, { status: 503 });
  }
}
