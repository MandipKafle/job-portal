import { NextResponse } from 'next/server';
import { dbConnect } from '@/lib/mongodb';

export async function POST(request: Request) {
  try {
    // 1. Check database connection pool availability
    await dbConnect();

    // 2. Parse request parameters
    const body = await request.json();
    const { email, password, role } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required credentials.' },
        { status: 400 }
      );
    }

    // 3. Return authenticated user mock package
    const response = NextResponse.json({
      success: true,
      message: 'Authentication completed successfully (mock mode).',
      user: {
        id: 'mock-user-123',
        name: 'Jane Doe',
        email: email.toLowerCase(),
        role: role || 'candidate',
      },
    });

    // 4. Set session token cookies
    response.cookies.set('session-token', 'mock-jwt-auth-token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 7, // 1 week
      path: '/',
    });

    response.cookies.set('user-role', role || 'candidate', {
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 7, // 1 week
      path: '/',
    });

    return response;
  } catch (error: unknown) {
    console.error('Auth API Error:', error);
    return NextResponse.json(
      { error: 'Internal system error occurred.', details: (error instanceof Error ? error.message : String(error)) },
      { status: 500 }
    );
  }
}
