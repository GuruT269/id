import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const COOKIE_NAME = 'samanvaya_session';

async function verifyTokenFromRequest(request: NextRequest) {
  const token = request.cookies.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const secret = new TextEncoder().encode(process.env.AUTH_SECRET || '');
    const { payload } = await jwtVerify(token, secret, { issuer: 'samanvaya-ncet', audience: 'samanvaya-users', algorithms: ['HS256'] });
    if (typeof payload.sub !== 'string') return null;
    return { userId: payload.sub, role: typeof payload.role === 'string' ? payload.role : 'LEARNER' };
  } catch { return null; }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const authPath = pathname === '/learner/auth' || pathname === '/teacher/login' || pathname === '/parent/login';
  if (authPath) {
    const session = await verifyTokenFromRequest(request);
    const expected = pathname.startsWith('/teacher') ? 'TEACHER' : pathname.startsWith('/parent') ? 'PARENT' : 'LEARNER';
    if (session?.role === expected) return NextResponse.redirect(new URL(expected === 'LEARNER' ? '/learner' : `/${expected.toLowerCase()}/dashboard`, request.url));
    return NextResponse.next();
  }
  const role = pathname.startsWith('/learner') ? 'LEARNER' : pathname.startsWith('/teacher') ? 'TEACHER' : pathname.startsWith('/parent') ? 'PARENT' : null;
  if (!role) return NextResponse.next();
  const session = await verifyTokenFromRequest(request);
  if (!session) return NextResponse.redirect(new URL(role === 'LEARNER' ? '/learner/auth' : `/${role.toLowerCase()}/login`, request.url));
  if (session.role !== role) return NextResponse.redirect(new URL(role === 'LEARNER' ? '/learner/auth' : `/${role.toLowerCase()}/login`, request.url));
  return NextResponse.next();
}

export const config = { matcher: ['/learner/:path*', '/teacher/:path*', '/parent/:path*'] };
