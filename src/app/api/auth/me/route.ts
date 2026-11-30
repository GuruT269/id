import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { verifySession, deleteSession } from '@/lib/session';

const userSchema = z.object({
  id: z.string(),
  email: z.string(),
  role: z.enum(['LEARNER', 'TEACHER', 'PARENT']),
  isActive: z.boolean(),
});

export async function GET() {
  const session = await verifySession();

  if (!session) {
    return NextResponse.json({ error: 'Not authenticated.' }, { status: 401 });
  }

  try {
    const runtime = await db.connect();

    try {
      const plan = db.sql.public.User.select('id', 'email', 'role', 'isActive')
        .where(({ id }, { eq }) => eq(id, session.userId))
        .build();

      const users: unknown[] = [];

      for await (const user of runtime.query(plan)) {
        users.push(user);
      }

      const parsed = userSchema.safeParse(users[0]);

      if (!parsed.success || !parsed.data.isActive) {
        await deleteSession();
        return NextResponse.json({ error: 'Account not found or inactive.' }, { status: 401 });
      }

      return NextResponse.json({
        user: {
          id: parsed.data.id,
          email: parsed.data.email,
          role: parsed.data.role,
        },
      });
    } finally {
      // Keep the process-wide client open for subsequent requests.
    }
  } catch (error) {
    console.error('Session verification error:', error);
    return NextResponse.json({ error: 'Unable to verify session.' }, { status: 500 });
  }
}
