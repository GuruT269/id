import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { getProfileId, requireRole, rows } from '@/lib/server/roles';
import { guardUntrusted, localActivityDraft } from '@/lib/ai/orchestrator';

const schema = z.object({
  goal: z.string().trim().min(3).max(800),
  status: z.enum(['DRAFT', 'APPROVED', 'PUBLISHED']).default('DRAFT'),
  templateId: z.string().uuid().optional(),
});

export async function GET() {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  try {
    const teacherId = await getProfileId('TEACHER', auth.userId);
    const templates = await rows(db.sql.public.ActivityTemplate.select('id', 'teacherId', 'activityKey', 'title', 'goal', 'status', 'spec', 'createdAt').where(({ teacherId: column }, { eq }) => eq(column, teacherId ?? '')).build());
    return NextResponse.json({ templates });
  } catch {
    return NextResponse.json({ templates: [], warning: 'Activity studio storage needs the latest migration.' });
  }
}

export async function POST(request: Request) {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Describe the learning goal in a short sentence.' }, { status: 400 });
  const guarded = guardUntrusted(parsed.data.goal);
  if (!guarded.ok) return NextResponse.json({ error: guarded.reason }, { status: 400 });
  const draft = localActivityDraft(guarded.text);
  if (!draft.ok) return NextResponse.json({ error: draft.reason }, { status: 400 });
  try {
    const teacherId = await getProfileId('TEACHER', auth.userId);
    if (!teacherId) return NextResponse.json({ error: 'Teacher profile was not found.' }, { status: 404 });
    if (parsed.data.templateId) {
      const runtime = await db.connect();
      await runtime.execute(db.sql.public.ActivityTemplate.update({ status: parsed.data.status }).where(({ id }, { eq }) => eq(id, parsed.data.templateId!)).build());
      return NextResponse.json({ updated: true, draft });
    }
    await db.transaction(async (tx) => tx.execute(tx.sql.public.ActivityTemplate.insert([{
      id: randomUUID(),
      teacherId,
      activityKey: draft.templateKey,
      title: draft.spec.title,
      goal: guarded.text,
      status: parsed.data.status,
      spec: JSON.stringify(draft.spec),
    }]).build()));
    return NextResponse.json({ saved: true, draft }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to store the activity draft.', draft }, { status: 503 });
  }
}
