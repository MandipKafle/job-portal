import { NextRequest } from 'next/server';
import { AuthService, UserJWTPayload } from '@/services/auth.service';

/**
 * Helper to retrieve verified user payload context from incoming API request cookie.
 */
export function getAuthenticatedUser(request: NextRequest): UserJWTPayload | null {
  const token = request.cookies.get('session-token')?.value;
  if (!token) return null;
  try {
    return AuthService.verifyToken(token);
  } catch {
    return null;
  }
}
