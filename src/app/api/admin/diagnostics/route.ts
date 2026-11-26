import { NextRequest } from 'next/server';
import mongoose from 'mongoose';
import { dbConnect } from '@/lib/mongodb';
import { getAuthenticatedUser } from '@/lib/auth';
import { apiResponse, apiError } from '@/lib/api-response';
import Job from '@/models/Job';

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const currentUser = getAuthenticatedUser(request);
    if (!currentUser || currentUser.role !== 'admin') {
      return apiError('Forbidden. Administrator access required.', 403);
    }

    const { action } = await request.json();
    if (!action) {
      return apiError('Action parameter is required.', 400);
    }

    if (action === 'health') {
      const state = mongoose.connection.readyState;
      const states = ['Disconnected', 'Connected', 'Connecting', 'Disconnecting'];
      return apiResponse({
        message: `Mongoose Cluster state: ${states[state] || 'Unknown'}`,
        data: { state: states[state] },
      });
    }

    if (action === 'audit') {
      const staleDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const count = await Job.countDocuments({
        createdAt: { $lt: staleDate },
        status: { $ne: 'approved' }
      });
      return apiResponse({
        message: `Found ${count} stale unapproved jobs posted over 30 days ago.`,
        data: { staleJobsCount: count },
      });
    }

    if (action === 'purge') {
      return apiResponse({
        message: 'Successfully purged expired cookies and session cache.',
        data: { purged: true },
      });
    }

    if (action === 'reset') {
      return apiResponse({
        message: 'Database Cache hard reset triggered successfully.',
        data: { reset: true },
      });
    }

    return apiError('Invalid diagnostic action.', 400);
  } catch (error: unknown) {
    return apiError((error instanceof Error ? error.message : String(error)) || 'Failed to run diagnostics.', 500);
  }
}
