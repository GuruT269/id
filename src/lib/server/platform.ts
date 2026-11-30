import { randomUUID } from 'node:crypto';
import { db } from '@/prisma/db';
import { execute } from '@/lib/server/roles';

export async function notifyUser(userId: string, input: { title: string; body: string; href?: string | null; kind?: string }) {
  await execute(db.sql.public.Notification.insert([{
    id: randomUUID(),
    userId,
    title: input.title,
    body: input.body,
    href: input.href ?? null,
    kind: input.kind ?? 'info',
  }]).build());
}

export async function writeAudit(input: { actorUserId?: string | null; action: string; entityType: string; entityId?: string | null; metadata?: Record<string, unknown> }) {
  await execute(db.sql.public.AuditEvent.insert([{
    id: randomUUID(),
    actorUserId: input.actorUserId ?? null,
    action: input.action,
    entityType: input.entityType,
    entityId: input.entityId ?? null,
    metadata: input.metadata ? JSON.stringify(input.metadata) : null,
  }]).build());
}

export async function writeSync(userId: string, kind: string, payload: Record<string, unknown>) {
  await execute(db.sql.public.SyncEvent.insert([{
    id: randomUUID(),
    userId,
    kind,
    payload: JSON.stringify(payload),
  }]).build());
}

export async function safePlatform(work: () => Promise<void>) {
  try {
    await work();
  } catch (error) {
    console.error('Platform record skipped:', error);
  }
}
