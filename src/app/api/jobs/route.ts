import { NextRequest } from 'next/server';
import { dbConnect } from '@/lib/mongodb';
import { JobService } from '@/services/job.service';
import { getAuthenticatedUser } from '@/lib/auth';
import { apiResponse, apiError } from '@/lib/api-response';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    const user = getAuthenticatedUser(request);

    let query: Record<string, unknown> = { status: 'approved' }; // Default is only approved jobs

    if (user) {
      if (user.role === 'admin') {
        query = {}; // Admin can see all jobs
      } else if (user.role === 'recruiter') {
        const ownOnly = request.nextUrl.searchParams.get('own') === 'true';
        if (ownOnly) {
          query = { recruiterId: user.userId };
        } else {
          // Recruiters see approved jobs plus their own pending/rejected posts
          query = {
            $or: [
              { status: 'approved' },
              { recruiterId: user.userId },
            ],
          };
        }
      }
    }

    const jobs = await JobService.getJobs(query);
    return apiResponse({ data: jobs });
  } catch (error: unknown) {
    return apiError((error instanceof Error ? error.message : String(error)) || 'Failed to fetch jobs.', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const user = getAuthenticatedUser(request);
    if (!user || user.role !== 'recruiter') {
      return apiError('Forbidden. Recruiter access required.', 403);
    }

    const body = await request.json();
    const job = await JobService.createJob(user.userId, body);

    return apiResponse({
      message: 'Job posting created successfully and is awaiting review.',
      data: job,
      status: 201,
    });
  } catch (error: unknown) {
    if ((error instanceof Error && error.name === "ZodError")) {
      return apiError('Validation failed.', 400, (error as { errors?: unknown }).errors);
    }
    return apiError((error instanceof Error ? error.message : String(error)) || 'Failed to create job.', 400);
  }
}
