import { NextRequest } from 'next/server';
import { dbConnect } from '@/lib/mongodb';
import { JobService } from '@/services/job.service';
import { getAuthenticatedUser } from '@/lib/auth';
import { apiResponse, apiError } from '@/lib/api-response';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    await dbConnect();
    const { id } = await context.params;
    const job = await JobService.getJobById(id);

    // Security check: only show pending/rejected if owner or admin
    if (job.status !== 'approved') {
      const user = getAuthenticatedUser(request);
      if (!user || (user.role !== 'admin' && job.recruiterId.toString() !== user.userId)) {
        return apiError('Access denied.', 403);
      }
    }

    return apiResponse({ data: job });
  } catch (error: unknown) {
    return apiError((error instanceof Error ? error.message : String(error)) || 'Failed to fetch job.', 404);
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    await dbConnect();
    const user = getAuthenticatedUser(request);
    if (!user || user.role !== 'recruiter') {
      return apiError('Forbidden. Recruiter access required.', 403);
    }

    const { id } = await context.params;
    const body = await request.json();
    const updatedJob = await JobService.updateJob(id, user.userId, body);

    return apiResponse({
      message: 'Job posting updated successfully and is awaiting review.',
      data: updatedJob,
    });
  } catch (error: unknown) {
    if ((error instanceof Error && error.name === "ZodError")) {
      return apiError('Validation failed.', 400, (error as { errors?: unknown }).errors);
    }
    return apiError((error instanceof Error ? error.message : String(error)) || 'Failed to update job.', 400);
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    await dbConnect();
    const user = getAuthenticatedUser(request);
    if (!user || user.role !== 'recruiter') {
      return apiError('Forbidden. Recruiter access required.', 403);
    }

    const { id } = await context.params;
    await JobService.deleteJob(id, user.userId);

    return apiResponse({ message: 'Job posting deleted successfully.' });
  } catch (error: unknown) {
    return apiError((error instanceof Error ? error.message : String(error)) || 'Failed to delete job.', 400);
  }
}
