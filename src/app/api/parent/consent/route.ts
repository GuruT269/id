import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { getProfileId, requireRole, rows } from '@/lib/server/roles';

const schema = z.object({ learnerId: z.string().uuid(), granted: z.literal(true), aiAnalysis: z.boolean().default(false) });

export async function POST(request: Request) {
  const auth = await requireRole('PARENT');
  if (!auth.ok) return auth.response;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Confirm consent to view progress.' }, { status: 400 });
  try {
    const parentId = await getProfileId('PARENT', auth.userId);
    const link = (await rows(db.sql.public.ParentLearner.select('id', 'parentId', 'learnerId', 'status', 'createdAt', 'updatedAt').build())).find((item) => item.parentId === parentId && item.learnerId === parsed.data.learnerId && item.status === 'PENDING');
    if (!link) return NextResponse.json({ error: 'No pending learner link was found.' }, { status: 404 });
    await db.transaction(async (tx) => {
      await tx.execute(tx.sql.public.ParentLearner.update({ status: 'ACTIVE' }).where(({ id }, { eq }) => eq(id, String(link.id))).build());
      await tx.execute(tx.sql.public.ConsentRecord.insert([{
        id: randomUUID(), learnerId: parsed.data.learnerId, recordedByUserId: auth.userId,
        purpose: 'parent_progress_sharing', status: 'GRANTED', consentVersion: '1.0',
      }]).build());
      await tx.execute(tx.sql.public.ConsentRecord.insert([{
        id: randomUUID(), learnerId: parsed.data.learnerId, recordedByUserId: auth.userId,
        purpose: 'ai_progress_analysis', status: parsed.data.aiAnalysis ? 'GRANTED' : 'DENIED', consentVersion: '1.0',
      }]).build());
    });
    return NextResponse.json({ consent: 'granted', linked: true });
  } catch (error) {
    console.error('Parent consent error:', error);
    return NextResponse.json({ error: 'Unable to record consent.' }, { status: 503 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireRole('PARENT');
  if (!auth.ok) return auth.response;
  const learnerId = new URL(request.url).searchParams.get('learnerId');
  if (!learnerId) return NextResponse.json({ error: 'Choose a linked learner.' }, { status: 400 });
  try {
    const parentId = await getProfileId('PARENT', auth.userId);
    const link = (await rows(db.sql.public.ParentLearner.select('id', 'parentId', 'learnerId', 'status', 'createdAt', 'updatedAt').build())).find((item) => item.parentId === parentId && item.learnerId === learnerId && item.status === 'ACTIVE');
    if (!link) return NextResponse.json({ error: 'No active learner link was found.' }, { status: 404 });
    await db.transaction(async (tx) => {
      await tx.execute(tx.sql.public.ParentLearner.update({ status: 'REVOKED' }).where(({ id }, { eq }) => eq(id, String(link.id))).build());
      await tx.execute(tx.sql.public.ConsentRecord.insert([{
        id: randomUUID(), learnerId, recordedByUserId: auth.userId,
        purpose: 'parent_progress_sharing', status: 'REVOKED', consentVersion: '1.0',
      }]).build());
      await tx.execute(tx.sql.public.ConsentRecord.insert([{
        id: randomUUID(), learnerId, recordedByUserId: auth.userId,
        purpose: 'ai_progress_analysis', status: 'REVOKED', consentVersion: '1.0',
      }]).build());
    });
    return NextResponse.json({ consent: 'revoked', linked: false });
  } catch { return NextResponse.json({ error: 'Unable to revoke progress sharing.' }, { status: 503 }); }
}
