import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { execute, requireRole, rows } from '@/lib/server/roles';
import { activitySpecSchema, draftSpecFromGoal, libraryCatalog } from '@/lib/platform/curriculum';
import { writeAudit } from '@/lib/server/records';

export async function GET() {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  try {
    const custom = await rows(db.sql.public.ActivitySpec.select('id', 'key', 'version', 'title', 'domainKey', 'objective', 'interaction', 'spec', 'status', 'createdByUserId', 'createdAt', 'updatedAt').where(({ createdByUserId }, { eq }) => eq(createdByUserId, auth.userId)).build());
    return NextResponse.json({ library: libraryCatalog(), custom });
  } catch {
    return NextResponse.json({ library: libraryCatalog(), custom: [], warning: 'Custom activities need the latest migration.' });
  }
}

const createSchema = z.object({
  goal: z.string().trim().min(3).max(400),
  spec: activitySpecSchema.optional(),
  status: z.enum(['DRAFT', 'APPROVED', 'PUBLISHED']).default('DRAFT'),
});

export async function POST(request: Request) {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'The activity spec did not match a validated template.' }, { status: 400 });
  const drafted = parsed.data.spec ? { spec: parsed.data.spec, reason: 'Teacher-edited spec.' } : draftSpecFromGoal(parsed.data.goal);
  const spec = activitySpecSchema.parse(drafted.spec);
  try {
    const id = randomUUID();
    await execute(db.sql.public.ActivitySpec.insert([{
      id,
      key: `${spec.key}-${id.slice(0, 8)}`,
      version: '1',
      title: spec.title,
      domainKey: spec.domainKey,
      objective: spec.objective,
      interaction: spec.interaction,
      spec: JSON.stringify({ ...spec, key: `${spec.key}-${id.slice(0, 8)}` }),
      status: parsed.data.status,
      createdByUserId: auth.userId,
    }]).build());
    await writeAudit({ actorId: auth.userId, action: 'activity.spec.save', entityType: 'ActivitySpec', entityId: id, detail: { status: parsed.data.status } });
    return NextResponse.json({ id, spec: { ...spec, key: `${spec.key}-${id.slice(0, 8)}` }, reason: drafted.reason, status: parsed.data.status }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to save the activity spec.' }, { status: 503 });
  }
}
