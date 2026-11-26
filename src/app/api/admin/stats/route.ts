import { NextRequest } from 'next/server';
import mongoose from 'mongoose';
import { dbConnect } from '@/lib/mongodb';
import { getAuthenticatedUser } from '@/lib/auth';
import { apiResponse, apiError } from '@/lib/api-response';
import User from '@/models/User';
import Job from '@/models/Job';
import Application from '@/models/Application';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    const user = getAuthenticatedUser(request);
    if (!user || user.role !== 'admin') {
      return apiError('Forbidden. Administrator access required.', 403);
    }

    const totalUsers = await User.countDocuments();
    const activeJobs = await Job.countDocuments({ status: 'approved' });
    const pendingJobs = await Job.countDocuments({ status: 'pending' });
    const totalJobs = await Job.countDocuments();
    const totalApplications = await Application.countDocuments();

    // Mongoose pool info (approximate)
    const mongooseState = mongoose.connection.readyState;
    const states = ['Disconnected', 'Connected', 'Connecting', 'Disconnecting'];
    const connectionStatus = states[mongooseState] || 'Unknown';

    return apiResponse({
      data: {
        stats: {
          totalUsers,
          activeJobs,
          pendingJobs,
          totalJobs,
          totalApplications,
        },
        telemetry: {
          dbStatus: connectionStatus,
          poolSize: mongoose.connection.db ? 'Active' : 'Offline',
        }
      }
    });
  } catch (error: unknown) {
    return apiError((error instanceof Error ? error.message : String(error)) || 'Failed to fetch admin stats.', 500);
  }
}
