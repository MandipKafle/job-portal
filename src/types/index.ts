import { UserRole, JobStatus, ApplicationStatus } from '@/lib/constants';

/**
 * Candidate Profile data
 */
export interface ICandidateProfile {
  bio?: string;
  skills: string[];
  experience: {
    title: string;
    company: string;
    startDate: string;
    endDate?: string;
    current: boolean;
    description?: string;
  }[];
  education: {
    school: string;
    degree: string;
    fieldOfStudy: string;
    startYear: number;
    endYear?: number;
  }[];
  resumeUrl?: string;
}

/**
 * Recruiter Profile data
 */
export interface IRecruiterProfile {
  companyName: string;
  companyWebsite?: string;
  companyLogo?: string;
  bio?: string;
}

/**
 * Shared User Entity
 */
export interface IUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  password?: string;
  candidateProfile?: ICandidateProfile;
  recruiterProfile?: IRecruiterProfile;
  createdAt: Date | string;
  updatedAt: Date | string;
}

/**
 * Shared Job Entity
 */
export interface IJob {
  _id: string;
  title: string;
  description: string;
  requirements: string[];
  responsibilities: string[];
  company: string;
  location: string;
  type: 'full-time' | 'part-time' | 'contract' | 'internship' | 'remote';
  salaryRange: {
    min: number;
    max: number;
    currency: string;
  };
  recruiterId: string | IUser;
  status: JobStatus;
  createdAt: Date | string;
  updatedAt: Date | string;
}

/**
 * Shared Application Entity
 */
export interface IApplication {
  _id: string;
  jobId: string | IJob;
  candidateId: string | IUser;
  resumeUrl?: string;
  coverLetter?: string;
  status: ApplicationStatus;
  createdAt: Date | string;
  updatedAt: Date | string;
}

/**
 * Shared Message Entity
 */
export interface IMessage {
  _id: string;
  senderId: string | IUser;
  receiverId: string | IUser;
  content: string;
  read: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}
