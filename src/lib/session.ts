
import { SignJWT, jwtVerify } from 'jose';
import { cookies, headers } from 'next/headers';

const COOKIE_NAME = 'samanvaya_session';
const SESSION_DURATION = 60 * 60 * 24 * 7;

function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;

  if (!secret) {
    throw new Error('AUTH_SECRET is missing from environment variables.');
  }

  return new TextEncoder().encode(secret);
}

export async function createSession(userId: string, role: string): Promise<string> {
  const expiresAt = new Date(Date.now() + SESSION_DURATION * 1000);

  const token = await new SignJWT({ role })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuer('samanvaya-ncet')
    .setAudience('samanvaya-users')
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getSecret());

  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    expires: expiresAt,
    path: '/',
  });
  return token;
}

export async function verifySession(): Promise<{ userId: string; role: string } | null> {
  const headerStore = await headers();
  const bearer = headerStore.get('authorization');
  const cookieStore = await cookies();
  const token = bearer?.toLowerCase().startsWith('bearer ') ? bearer.slice(7).trim() : cookieStore.get(COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, getSecret(), {
      issuer: 'samanvaya-ncet',
      audience: 'samanvaya-users',
      algorithms: ['HS256'],
    });

    if (typeof payload.sub !== 'string') {
      return null;
    }

    return {
      userId: payload.sub,
      role: (payload.role as string) || 'LEARNER',
    };
  } catch {
    return null;
  }
}

export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

/**
 * Verify the JWT token from a raw string (for middleware use).
 * Does not access cookies — the caller provides the token.
 */
export async function verifyToken(token: string): Promise<{ userId: string; role: string } | null> {
  try {
    const secret = new TextEncoder().encode(process.env.AUTH_SECRET || '');
    const { payload } = await jwtVerify(token, secret, {
      issuer: 'samanvaya-ncet',
      audience: 'samanvaya-users',
      algorithms: ['HS256'],
    });

    if (typeof payload.sub !== 'string') {
      return null;
    }

    return {
      userId: payload.sub,
      role: (payload.role as string) || 'LEARNER',
    };
  } catch {
    return null;
  }
}
