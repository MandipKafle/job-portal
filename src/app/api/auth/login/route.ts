import { NextRequest, NextResponse } from 'next/server';
import { dbConnect } from '@/lib/mongodb';
import { AuthService } from '@/services/auth.service';
import { apiResponse, apiError } from '@/lib/api-response';

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const body = await request.json();
    const { token, user } = await AuthService.login(body);

    const response = apiResponse({
      message: 'Login successful.',
      data: user,
    });

    // Set secure cookies
    response.cookies.set('session-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 7, // 1 week
      path: '/',
    });

    response.cookies.set('user-role', user.role, {
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 7, // 1 week
      path: '/',
    });

    return response;
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return apiError('Validation failed.', 400, error.errors);
    }
    return apiError(error.message || 'Login failed.', 401);
  }
}
