import Job from '@/models/Job';
import User from '@/models/User';
import { jobSchema } from '@/lib/validation';
import { NotificationService } from './notification.service';

export class JobService {
  static async createJob(recruiterId: string, jobData: any) {
    const parsed = jobSchema.parse(jobData);

    const job = await Job.create({
      ...parsed,
      recruiterId,
      status: 'pending', // Starts as pending review
    });

    // Notify Admins
    const admins = await User.find({ role: 'admin' });
    for (const admin of admins) {
      await NotificationService.createNotification(
        admin._id.toString(),
        'New Job Pending Review',
        `Job post "${job.title}" at "${job.company}" requires validation review.`
      );
    }

    return job;
  }

  static async getJobs(query: { status?: string; recruiterId?: string } = {}) {
    return await Job.find(query).sort({ createdAt: -1 });
  }

  static async getJobById(jobId: string) {
    const job = await Job.findById(jobId);
    if (!job) {
      throw new Error('Job listing not found.');
    }
    return job;
  }

  static async updateJob(jobId: string, recruiterId: string, updates: any) {
    // Only allow updating if owner
    const job = await Job.findOne({ _id: jobId, recruiterId });
    if (!job) {
      throw new Error('Job listing not found or permission denied.');
    }

    // Retain validation
    const merged = {
      title: updates.title !== undefined ? updates.title : job.title,
      description: updates.description !== undefined ? updates.description : job.description,
      company: updates.company !== undefined ? updates.company : job.company,
      location: updates.location !== undefined ? updates.location : job.location,
      salaryMin: updates.salaryMin !== undefined ? Number(updates.salaryMin) : job.salaryMin,
      salaryMax: updates.salaryMax !== undefined ? Number(updates.salaryMax) : job.salaryMax,
    };

    const validated = jobSchema.parse(merged);

    // Apply & reset status to pending for review upon edits
    const updatedJob = await Job.findByIdAndUpdate(
      jobId,
      { ...validated, status: 'pending' },
      { new: true }
    );
    return updatedJob;
  }

  static async deleteJob(jobId: string, recruiterId: string) {
    const job = await Job.findOneAndDelete({ _id: jobId, recruiterId });
    if (!job) {
      throw new Error('Job listing not found or permission denied.');
    }
    return { deleted: true };
  }

  static async approveJob(jobId: string) {
    const job = await Job.findByIdAndUpdate(jobId, { status: 'approved' }, { new: true });
    if (!job) {
      throw new Error('Job listing not found.');
    }

    // Notify Recruiter
    await NotificationService.createNotification(
      job.recruiterId.toString(),
      'Job Listing Approved',
      `Your job listing "${job.title}" has been approved and is now live for candidates.`
    );

    return job;
  }

  static async rejectJob(jobId: string) {
    const job = await Job.findByIdAndUpdate(jobId, { status: 'rejected' }, { new: true });
    if (!job) {
      throw new Error('Job listing not found.');
    }

    // Notify Recruiter
    await NotificationService.createNotification(
      job.recruiterId.toString(),
      'Job Listing Rejected',
      `Your job listing "${job.title}" was rejected by the administrator.`
    );

    return job;
  }
}
