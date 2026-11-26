import { NextRequest } from 'next/server';
import { dbConnect } from '@/lib/mongodb';
import { NotificationService } from '@/services/notification.service';
import { getAuthenticatedUser } from '@/lib/auth';
import { apiResponse, apiError } from '@/lib/api-response';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    const user = getAuthenticatedUser(request);
    if (!user) {
      return apiError('Unauthorized credentials.', 401);
    }

    const notifications = await NotificationService.getNotificationsByUser(user.userId);
    return apiResponse({ data: notifications });
  } catch (error: unknown) {
    return apiError((error instanceof Error ? error.message : String(error)) || 'Failed to fetch notifications.', 500);
  }
}
