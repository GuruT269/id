import { randomUUID } from 'node:crypto';
import { db } from '@/prisma/db';
import { execute, rows } from '@/lib/server/roles';
import { latestConsent, type ConsentRow } from '@/lib/platform/consent';

export async function writeAudit(input: { actorId?: string | null; action: string; entityType: string; entityId?: string | null; detail?: unknown }) {
  try {
    await execute(db.sql.public.AuditEvent.insert([{
      id: randomUUID(),
      actorId: input.actorId ?? null,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId ?? null,
      detail: input.detail === undefined ? null : JSON.stringify(input.detail),
    }]).build());
  } catch (error) {
    console.error('Audit write failed:', error);
  }
}

export async function notifyUser(input: { userId: string; title: string; body: string; href?: string; kind: string }) {
  await execute(db.sql.public.Notification.insert([{
    id: randomUUID(),
    userId: input.userId,
    title: input.title,
    body: input.body,
    href: input.href ?? null,
    kind: input.kind,
  }]).build());
}

export async function writeSync(input: { learnerId?: string | null; kind: string; payload: unknown }) {
  try {
    await execute(db.sql.public.SyncEvent.insert([{
      id: randomUUID(),
      learnerId: input.learnerId ?? null,
      kind: input.kind,
      payload: JSON.stringify(input.payload),
    }]).build());
  } catch (error) {
    console.error('Sync event failed:', error);
  }
}

export async function consentRows(learnerId: string): Promise<ConsentRow[]> {
  const records = await rows(db.sql.public.ConsentRecord.select('id', 'learnerId', 'recordedByUserId', 'purpose', 'status', 'consentVersion', 'recordedAt', 'revokedAt').where(({ learnerId: column }, { eq }) => eq(column, learnerId)).build());
  return records.map((record) => ({ purpose: String(record.purpose), status: String(record.status), recordedAt: String(record.recordedAt) }));
}

export async function grantedConsent(learnerId: string, purpose: string) {
  return latestConsent(await consentRows(learnerId), purpose)?.status === 'GRANTED';
}
