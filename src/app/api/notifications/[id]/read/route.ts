import { NextRequest } from 'next/server';
import { dbConnect } from '@/lib/mongodb';
import { NotificationService } from '@/services/notification.service';
import { getAuthenticatedUser } from '@/lib/auth';
import { apiResponse, apiError } from '@/lib/api-response';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    await dbConnect();
    const user = getAuthenticatedUser(request);
    if (!user) {
      return apiError('Unauthorized credentials.', 401);
    }

    const { id } = await context.params;
    const notification = await NotificationService.markAsRead(id, user.userId);

    return apiResponse({
      message: 'Notification marked as read successfully.',
      data: notification,
    });
  } catch (error: unknown) {
    return apiError((error instanceof Error ? error.message : String(error)) || 'Failed to update notification.', 400);
  }
}
