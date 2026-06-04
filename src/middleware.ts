import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { ROLES } from '@/lib/constants';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key-123';

async function verifyJWT(token: string, secret: string) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [headerB64, payloadB64, signatureB64] = parts;

    const base64urlDecode = (str: string) => {
      let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
      while (base64.length % 4) {
        base64 += '=';
      }
      return atob(base64);
    };

    const payload = JSON.parse(base64urlDecode(payloadB64));

    if (payload.exp && Date.now() >= payload.exp * 1000) {
      return null;
    }

    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );

    const data = encoder.encode(`${headerB64}.${payloadB64}`);
    const signatureBytes = Uint8Array.from(
      atob(signatureB64.replace(/-/g, '+').replace(/_/g, '/')),
      (c) => c.charCodeAt(0)
    );

    const isValid = await crypto.subtle.verify('HMAC', key, signatureBytes, data);
    return isValid ? payload : null;
  } catch (err) {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const sessionToken = request.cookies.get('session-token')?.value;

  // Define paths that are protected by specific roles
  const isAdminPath = pathname.startsWith('/admin') || pathname.startsWith('/api/admin');
  const isRecruiterPath = pathname.startsWith('/recruiter') || pathname.startsWith('/api/recruiter');
  const isCandidatePath = pathname.startsWith('/candidate') || pathname.startsWith('/api/candidate');
  const isAuthPath = pathname.startsWith('/login') || pathname.startsWith('/register');

  let userRole: string | undefined;
  let decoded: any;

  if (sessionToken) {
    decoded = await verifyJWT(sessionToken, JWT_SECRET);
    if (decoded) {
      userRole = decoded.role;
    } else {
      // Invalid JWT token - clear cookie
      const response = NextResponse.redirect(new URL('/login', request.url));
      response.cookies.delete('session-token');
      response.cookies.delete('user-role');
      return response;
    }
  }

  // 1. Redirect unauthenticated users trying to access protected dashboards
  if ((isAdminPath || isRecruiterPath || isCandidatePath) && !sessionToken) {
    // API routes should receive 401 instead of redirect
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ success: false, error: 'Unauthorized credentials.' }, { status: 401 });
    }
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Prevent logged-in users from viewing login/register pages
  if (isAuthPath && sessionToken && userRole) {
    if (userRole === ROLES.ADMIN) {
      return NextResponse.redirect(new URL('/admin', request.url));
    } else if (userRole === ROLES.RECRUITER) {
      return NextResponse.redirect(new URL('/recruiter', request.url));
    } else {
      return NextResponse.redirect(new URL('/candidate', request.url));
    }
  }

  // 3. Role Authorization Guards
  if (isAdminPath && userRole !== ROLES.ADMIN) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ success: false, error: 'Access forbidden. Administrator permissions needed.' }, { status: 403 });
    }
    return NextResponse.redirect(new URL('/unauthorized', request.url));
  }

  if (isRecruiterPath && userRole !== ROLES.RECRUITER) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ success: false, error: 'Access forbidden. Recruiter permissions needed.' }, { status: 403 });
    }
    return NextResponse.redirect(new URL('/unauthorized', request.url));
  }

  if (isCandidatePath && userRole !== ROLES.CANDIDATE) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ success: false, error: 'Access forbidden. Candidate permissions needed.' }, { status: 403 });
    }
    return NextResponse.redirect(new URL('/unauthorized', request.url));
  }

  return NextResponse.next();
}

// Matching paths config
export const config = {
  matcher: [
    '/admin/:path*',
    '/recruiter/:path*',
    '/candidate/:path*',
    '/login',
    '/register',
    '/api/admin/:path*',
    '/api/recruiter/:path*',
  ],
};
