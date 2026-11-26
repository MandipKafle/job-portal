import { NextRequest } from 'next/server';
import { dbConnect } from '@/lib/mongodb';
import { JobService } from '@/services/job.service';
import { apiResponse, apiError } from '@/lib/api-response';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    await dbConnect();
    const { id } = await context.params;
    const job = await JobService.approveJob(id);

    return apiResponse({
      message: 'Job posting approved successfully.',
      data: job,
    });
  } catch (error: unknown) {
    return apiError((error instanceof Error ? error.message : String(error)) || 'Failed to approve job.', 400);
  }
}
