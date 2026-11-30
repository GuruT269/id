import { NextResponse } from 'next/server';
import { db } from '@/prisma/db';
import { verifySession } from '@/lib/session';
import { rows } from '@/lib/server/roles';
import { resolvePlayable } from '@/lib/platform/curriculum';

export async function GET(_request: Request, context: { params: Promise<{ key: string }> }) {
  const session = await verifySession();
  if (!session) return NextResponse.json({ error: 'Sign in to continue.' }, { status: 401 });
  const { key } = await context.params;
  const builtin = resolvePlayable(key);
  if (builtin) return NextResponse.json({ activity: builtin, source: 'library' });
  try {
    const specs = await rows(db.sql.public.ActivitySpec.select('id', 'key', 'version', 'title', 'domainKey', 'objective', 'interaction', 'spec', 'status', 'createdByUserId', 'createdAt', 'updatedAt').where(({ key: column }, { eq }) => eq(column, key)).build());
    const published = specs.find((item) => item.status === 'PUBLISHED');
    if (!published) return NextResponse.json({ error: 'Activity not found.' }, { status: 404 });
    const spec = typeof published.spec === 'string' ? JSON.parse(published.spec) : published.spec;
    return NextResponse.json({ activity: spec, source: 'published' });
  } catch {
    return NextResponse.json({ error: 'Unable to load that activity.' }, { status: 503 });
  }
}
