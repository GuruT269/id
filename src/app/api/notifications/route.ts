import { NextResponse } from 'next/server';
import { db } from '@/prisma/db';
import { verifySession } from '@/lib/session';
import { rows } from '@/lib/server/roles';

export async function GET() {
  const session = await verifySession();
  if (!session) return NextResponse.json({ error: 'Sign in to continue.' }, { status: 401 });
  try {
    const items = await rows(db.sql.public.Notification.select('id', 'userId', 'title', 'body', 'href', 'kind', 'readAt', 'createdAt').where(({ userId }, { eq }) => eq(userId, session.userId)).build());
    items.sort((a, b) => new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime());
    return NextResponse.json({ notifications: items.slice(0, 40) });
  } catch {
    return NextResponse.json({ notifications: [], warning: 'Notifications are unavailable until the latest migration is applied.' });
  }
}

export async function PATCH(request: Request) {
  const session = await verifySession();
  if (!session) return NextResponse.json({ error: 'Sign in to continue.' }, { status: 401 });
  const id = new URL(request.url).searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Choose a notification.' }, { status: 400 });
  try {
    const runtime = await db.connect();
    const found = await rows(db.sql.public.Notification.select('id', 'userId').where(({ id: column }, { eq }) => eq(column, id)).build());
    if (found[0]?.userId !== session.userId) return NextResponse.json({ error: 'Notification not found.' }, { status: 404 });
    await runtime.execute(db.sql.public.Notification.update({ readAt: new Date() }).where(({ id: column }, { eq }) => eq(column, id)).build());
    return NextResponse.json({ read: true });
  } catch {
    return NextResponse.json({ error: 'Unable to update the notification.' }, { status: 503 });
  }
}
