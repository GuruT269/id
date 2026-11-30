import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { verifySession } from '@/lib/session';
import { execute, rows } from '@/lib/server/roles';

export async function GET() {
  const session = await verifySession();
  if (!session) return NextResponse.json({ error: 'Sign in to continue.' }, { status: 401 });
  try {
    const notifications = await rows(db.sql.public.Notification.select('id', 'userId', 'title', 'body', 'href', 'kind', 'readAt', 'createdAt').where(({ userId }, { eq }) => eq(userId, session.userId)).build());
    return NextResponse.json({
      notifications: notifications.sort((a, b) => new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime()).slice(0, 40),
    });
  } catch {
    return NextResponse.json({ error: 'Unable to load notifications.' }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  const session = await verifySession();
  if (!session) return NextResponse.json({ error: 'Sign in to continue.' }, { status: 401 });
  const parsed = z.object({ id: z.string().uuid() }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Choose a notification.' }, { status: 400 });
  const owned = (await rows(db.sql.public.Notification.select('id', 'userId', 'title', 'body', 'href', 'kind', 'readAt', 'createdAt').build())).find((item) => item.id === parsed.data.id && item.userId === session.userId);
  if (!owned) return NextResponse.json({ error: 'Notification not found.' }, { status: 404 });
  await execute(db.sql.public.Notification.update({ readAt: new Date() }).where(({ id }, { eq }) => eq(id, parsed.data.id)).build());
  return NextResponse.json({ read: true });
}
