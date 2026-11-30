import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { db } from '@/prisma/db';
import { hashPassword } from '@/lib/password';
import { registerSchema } from '@/lib/auth-validation';
import { createSession } from '@/lib/session';
import { clientKey, rateLimit } from '@/lib/security/rate-limit';
import { safePlatform, writeAudit } from '@/lib/server/platform';

function isEmailUniqueViolation(error: unknown): boolean {
  let current: unknown = error;
  for (let depth = 0; depth < 5 && current && typeof current === 'object'; depth += 1) {
    const details = current as {
      sqlState?: unknown;
      code?: unknown;
      constraint?: unknown;
      constraintName?: unknown;
      message?: unknown;
      cause?: unknown;
    };
    const constraint = String(details.constraint ?? details.constraintName ?? '');
    const message = String(details.message ?? '');
    if (
      (details.sqlState === '23505' || details.code === '23505') &&
      (constraint === 'User_email_key' || message.includes('User_email_key'))
    ) return true;
    current = details.cause;
  }
  return false;
}

export async function POST(request: Request) {
  const limit = rateLimit(clientKey(request, 'register'), 5, 60 * 60 * 1000);
  if (!limit.ok) return NextResponse.json({ error: 'Too many registration attempts. Try again later.' }, { status: 429 });
  try {
    const body: unknown = await request.json();
    const validation = registerSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: 'Invalid registration details.',
          details: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { displayName, email, password, role, invitationCode, ageBand } = validation.data;

    if (role === 'LEARNER' && process.env.LEARNER_OPEN_REGISTRATION === 'false') {
      return NextResponse.json({ error: 'A teacher creates learner accounts. Ask your teacher to sign you in.' }, { status: 403 });
    }

    if (role === 'TEACHER' && (!process.env.TEACHER_INVITE_CODE || invitationCode !== process.env.TEACHER_INVITE_CODE)) {
      return NextResponse.json(
        { error: 'Teacher registration requires an invitation.' },
        { status: 403 }
      );
    }

    const runtime = await db.connect();
    const existingUsers = runtime.query(
      db.sql.public.User.select('id')
        .where(({ email: emailColumn }, { eq }) => eq(emailColumn, email))
        .build()
    );
    for await (const _user of existingUsers) {
      return NextResponse.json(
        { error: 'An account with this email already exists. Please sign in instead.' },
        { status: 409 }
      );
    }

    const userId = randomUUID();
    const passwordHash = await hashPassword(password);

    await db.transaction(async (tx) => {
      await tx.execute(
        tx.sql.public.User.insert([
          {
            id: userId,
            email,
            passwordHash,
            role,
            isActive: true,
          },
        ]).build()
      );

      if (role === 'LEARNER') {
        await tx.execute(
          tx.sql.public.LearnerProfile.insert([
            {
              id: randomUUID(),
              userId,
              displayName,
              accessibilityConfig: JSON.stringify({ ageBand: ageBand || 'adventure' }),
            },
          ]).build()
        );
      }

      if (role === 'PARENT') {
        await tx.execute(
          tx.sql.public.ParentProfile.insert([
            {
              id: randomUUID(),
              userId,
              displayName,
            },
          ]).build()
        );
      }

      if (role === 'TEACHER') {
        await tx.execute(
          tx.sql.public.TeacherProfile.insert([
            { id: randomUUID(), userId, displayName },
          ]).build()
        );
      }
    });

    await createSession(userId, role);
    await safePlatform(() => writeAudit({ actorUserId: userId, action: 'auth.register', entityType: 'User', entityId: userId, metadata: { role } }));

    return NextResponse.json(
      {
        success: true,
        message: 'Account created successfully.',
        role,
      },
      { status: 201 }
    );
  } catch (error) {
    if (isEmailUniqueViolation(error)) {
      return NextResponse.json(
        { error: 'An account with this email already exists. Please sign in instead.' },
        { status: 409 }
      );
    }

    console.error('Registration error:', error);

    return NextResponse.json(
      { error: 'Registration could not be completed.' },
      { status: 500 }
    );
  }
}
