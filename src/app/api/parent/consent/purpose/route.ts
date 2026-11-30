import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { ensureLearnerLink, requireRole } from '@/lib/server/roles';
import { writeAudit, writeSync } from '@/lib/server/records';

const schema = z.object({
  learnerId: z.string().uuid(),
  purpose: z.enum(['ai_progress_analysis', 'data_sharing', 'camera_processing', 'parent_progress_sharing']),
  status: z.enum(['GRANTED', 'DENIED', 'REVOKED']),
});

export async function POST(request: Request) {
  const auth = await requireRole('PARENT');
  if (!auth.ok) return auth.response;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Choose a consent purpose and a decision.' }, { status: 400 });
  if (!(await ensureLearnerLink('PARENT', auth.userId, parsed.data.learnerId))) return NextResponse.json({ error: 'That learner is not linked to your account.' }, { status: 403 });
  try {
    await db.transaction(async (tx) => {
      await tx.execute(tx.sql.public.ConsentRecord.insert([{
        id: randomUUID(),
        learnerId: parsed.data.learnerId,
        recordedByUserId: auth.userId,
        purpose: parsed.data.purpose,
        status: parsed.data.status,
        consentVersion: '1.1',
        revokedAt: parsed.data.status === 'REVOKED' ? new Date() : null,
      }]).build());
    });
    await writeAudit({ actorId: auth.userId, action: 'consent.update', entityType: 'ConsentRecord', entityId: parsed.data.learnerId, detail: { purpose: parsed.data.purpose, status: parsed.data.status } });
    await writeSync({ learnerId: parsed.data.learnerId, kind: 'consent.updated', payload: { purpose: parsed.data.purpose, status: parsed.data.status } });
    return NextResponse.json({ saved: true, purpose: parsed.data.purpose, status: parsed.data.status });
  } catch {
    return NextResponse.json({ error: 'Unable to record consent.' }, { status: 503 });
  }
}
