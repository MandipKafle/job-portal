import { NextRequest } from 'next/server';
import { dbConnect } from '@/lib/mongodb';
import { ApplicationService } from '@/services/application.service';
import { getAuthenticatedUser } from '@/lib/auth';
import { apiResponse, apiError } from '@/lib/api-response';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    await dbConnect();
    const user = getAuthenticatedUser(request);
    if (!user || user.role !== 'recruiter') {
      return apiError('Forbidden. Recruiter access required.', 403);
    }

    const { id } = await context.params;
    const application = await ApplicationService.acceptApplication(id, user.userId);

    return apiResponse({
      message: 'Application accepted successfully.',
      data: application,
    });
  } catch (error: unknown) {
    return apiError((error instanceof Error ? error.message : String(error)) || 'Failed to accept application.', 400);
  }
}
