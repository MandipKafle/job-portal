import Application from '@/models/Application';
import Job from '@/models/Job';
import User from '@/models/User';
import { applicationSchema } from '@/lib/validation';
import { NotificationService } from './notification.service';

export class ApplicationService {
  static async createApplication(candidateId: string, applicationData: any) {
    const parsed = applicationSchema.parse(applicationData);

    // Verify Job exists and is approved
    const job = await Job.findById(parsed.jobId);
    if (!job || job.status !== 'approved') {
      throw new Error('Applications cannot be submitted for this job role.');
    }

    const application = await Application.create({
      ...parsed,
      candidateId,
      status: 'applied', // Starts as applied (goes to admin review)
    });

    // Notify admins
    const admins = await User.find({ role: 'admin' });
    for (const admin of admins) {
      await NotificationService.createNotification(
        admin._id.toString(),
        'New Job Application Submitted',
        `A candidate has applied for "${job.title}". Awaiting admin forwarding review.`
      );
    }

    return application;
  }

  static async getApplications(query: any = {}) {
    return await Application.find(query)
      .populate('jobId')
      .populate('candidateId', '-password')
      .sort({ createdAt: -1 });
  }

  static async getApplicationById(applicationId: string) {
    const application = await Application.findById(applicationId)
      .populate('jobId')
      .populate('candidateId', '-password');
    if (!application) {
      throw new Error('Job application not found.');
    }
    return application;
  }

  static async forwardToRecruiter(applicationId: string) {
    const application = await Application.findById(applicationId).populate('jobId');
    if (!application) {
      throw new Error('Job application not found.');
    }

    if (application.status !== 'applied') {
      throw new Error('Application status is not in review mode.');
    }

    application.status = 'forwarded';
    await application.save();

    // Notify Recruiter of the application
    const job = application.jobId as any;
    if (job && job.recruiterId) {
      await NotificationService.createNotification(
        job.recruiterId.toString(),
        'Application Forwarded for Review',
        `The administrator has forwarded a candidate application for your job post "${job.title}".`
      );
    }

    return application;
  }

  static async acceptApplication(applicationId: string, recruiterId: string) {
    const application = await Application.findById(applicationId).populate('jobId');
    if (!application) {
      throw new Error('Job application not found.');
    }

    const job = application.jobId as any;
    if (!job || job.recruiterId.toString() !== recruiterId) {
      throw new Error('You do not have permission to accept this application.');
    }

    application.status = 'accepted';
    await application.save();

    // Notify admin
    const admins = await User.find({ role: 'admin' });
    for (const admin of admins) {
      await NotificationService.createNotification(
        admin._id.toString(),
        'Application Accepted by Recruiter',
        `Recruiter accepted application for "${job.title}". Candidate ID: ${application.candidateId}`
      );
    }

    return application;
  }

  static async rejectApplication(applicationId: string, recruiterId: string) {
    const application = await Application.findById(applicationId).populate('jobId');
    if (!application) {
      throw new Error('Job application not found.');
    }

    const job = application.jobId as any;
    if (!job || job.recruiterId.toString() !== recruiterId) {
      throw new Error('You do not have permission to reject this application.');
    }

    application.status = 'rejected';
    await application.save();

    // Notify admin
    const admins = await User.find({ role: 'admin' });
    for (const admin of admins) {
      await NotificationService.createNotification(
        admin._id.toString(),
        'Application Rejected by Recruiter',
        `Recruiter rejected application for "${job.title}".`
      );
    }

    return application;
  }
}
