import { NextRequest } from 'next/server';
import { dbConnect } from '@/lib/mongodb';
import { AuthService } from '@/services/auth.service';
import { apiResponse, apiError } from '@/lib/api-response';

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const body = await request.json();
    const user = await AuthService.register(body);

    return apiResponse({
      message: 'Account created successfully.',
      data: user,
      status: 201,
    });
  } catch (error: unknown) {
    if ((error instanceof Error && error.name === "ZodError")) {
      return apiError('Validation failed.', 400, (error as { errors?: unknown }).errors);
    }
    return apiError((error instanceof Error ? error.message : String(error)) || 'Registration failed.', 400);
  }
}
