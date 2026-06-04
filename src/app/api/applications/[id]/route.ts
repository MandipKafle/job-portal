import { NextRequest } from 'next/server';
import { dbConnect } from '@/lib/mongodb';
import { ApplicationService } from '@/services/application.service';
import { getAuthenticatedUser } from '@/lib/auth';
import { apiResponse, apiError } from '@/lib/api-response';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    await dbConnect();
    const user = getAuthenticatedUser(request);
    if (!user) {
      return apiError('Unauthorized credentials.', 401);
    }

    const { id } = await context.params;
    const application = await ApplicationService.getApplicationById(id);

    // Security check
    const job = application.jobId as any;
    const isOwner = application.candidateId._id.toString() === user.userId;
    const isRecruiter = job && job.recruiterId.toString() === user.userId;
    const isAdmin = user.role === 'admin';

    if (!isAdmin && !isOwner && !isRecruiter) {
      return apiError('Access denied.', 403);
    }

    // Recruiters cannot view prior admin stages
    if (isRecruiter && !['forwarded', 'accepted', 'rejected'].includes(application.status)) {
      return apiError('Access denied.', 403);
    }

    return apiResponse({ data: application });
  } catch (error: any) {
    return apiError(error.message || 'Failed to fetch application.', 404);
  }
}
