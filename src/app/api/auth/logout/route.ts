import { NextResponse } from 'next/server';

export async function POST() {
  const response = NextResponse.json({
    success: true,
    message: 'Logged out successfully.',
  });

  // Clear httpOnly session-token cookie
  response.cookies.set('session-token', '', {
    httpOnly: true,
    expires: new Date(0),
    path: '/',
  });

  // Clear user-role cookie
  response.cookies.set('user-role', '', {
    expires: new Date(0),
    path: '/',
  });

  return response;
}
