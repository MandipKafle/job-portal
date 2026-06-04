import { NextRequest } from 'next/server';
import { dbConnect } from '@/lib/mongodb';
import { ApplicationService } from '@/services/application.service';
import { getAuthenticatedUser } from '@/lib/auth';
import { apiResponse, apiError } from '@/lib/api-response';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    const user = getAuthenticatedUser(request);
    if (!user) {
      return apiError('Unauthorized credentials.', 401);
    }

    let query: any = {};

    if (user.role === 'candidate') {
      // Candidate sees their own applications
      query = { candidateId: user.userId };
    } else if (user.role === 'recruiter') {
      // Recruiter sees applications that are forwarded to them
      const jobs = await dbConnect().then(() =>
        require('@/models/Job').default.find({ recruiterId: user.userId }).select('_id')
      );
      const jobIds = jobs.map((j: any) => j._id);
      query = {
        jobId: { $in: jobIds },
        status: { $in: ['forwarded', 'accepted', 'rejected'] }, // Cannot view prior admin stages
      };
    } else if (user.role === 'admin') {
      // Admin sees everything
      query = {};
    }

    const applications = await ApplicationService.getApplications(query);
    return apiResponse({ data: applications });
  } catch (error: any) {
    return apiError(error.message || 'Failed to fetch applications.', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const user = getAuthenticatedUser(request);
    if (!user || user.role !== 'candidate') {
      return apiError('Forbidden. Candidate account required.', 403);
    }

    const body = await request.json();
    const application = await ApplicationService.createApplication(user.userId, body);

    return apiResponse({
      message: 'Application submitted successfully. Undergoing admin review.',
      data: application,
      status: 201,
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return apiError('Validation failed.', 400, error.errors);
    }
    return apiError(error.message || 'Failed to submit application.', 400);
  }
}
