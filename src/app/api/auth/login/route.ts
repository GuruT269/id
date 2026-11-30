import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { verifyPassword } from '@/lib/password';
import { loginSchema } from '@/lib/auth-validation';
import { createSession } from '@/lib/session';
import { clientKey, rateLimit } from '@/lib/security/rate-limit';
import { safePlatform, writeAudit } from '@/lib/server/platform';

const userSchema = z.object({
  id: z.string(),
  email: z.string(),
  passwordHash: z.string(),
  role: z.enum(['LEARNER', 'TEACHER', 'PARENT']),
  isActive: z.boolean(),
});

export async function POST(request: Request) {
  const limit = rateLimit(clientKey(request, 'login'), 8, 15 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json({ error: 'Too many sign-in attempts. Wait a moment and try again.' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } });
  }
  try {
    const body: unknown = await request.json();
    const validation = loginSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 400 }
      );
    }

    const { email, password } = validation.data;
    const runtime = await db.connect();

    const users: unknown[] = [];

    try {
      const plan = db.sql.public.User.select('id', 'email', 'passwordHash', 'role', 'isActive')
        .where(({ email: emailColumn }, { eq }) => eq(emailColumn, email))
        .build();

      for await (const user of runtime.query(plan)) {
        users.push(user);
      }
    } finally {
      // Keep the process-wide client open for subsequent requests.
    }

    const parsed = userSchema.safeParse(users[0]);

    if (
      !parsed.success ||
      !parsed.data.isActive ||
      !(await verifyPassword(password, parsed.data.passwordHash))
    ) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const sessionToken = await createSession(parsed.data.id, parsed.data.role);
    await safePlatform(() => writeAudit({ actorUserId: parsed.data.id, action: 'auth.login', entityType: 'User', entityId: parsed.data.id, metadata: { role: parsed.data.role } }));
    const mobile = request.headers.get('x-samanvaya-client') === 'flutter';

    return NextResponse.json({
      success: true,
      message: 'Login successful.',
      role: parsed.data.role,
      ...(mobile ? { sessionToken } : {}),
    });
  } catch (error) {
    console.error('Login error:', error);

    return NextResponse.json(
      { error: 'Login could not be completed.' },
      { status: 500 }
    );
  }
}
