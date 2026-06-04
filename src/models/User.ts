import mongoose, { Schema } from 'mongoose';
import { ROLES } from '@/lib/constants';

const ExperienceSchema = new Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  startDate: { type: String, required: true },
  endDate: { type: String },
  current: { type: Boolean, default: false },
  description: { type: String },
});

const EducationSchema = new Schema({
  school: { type: String, required: true },
  degree: { type: String, required: true },
  fieldOfStudy: { type: String, required: true },
  startYear: { type: Number, required: true },
  endYear: { type: Number },
});

const CandidateProfileSchema = new Schema({
  bio: { type: String },
  skills: [{ type: String }],
  experience: [ExperienceSchema],
  education: [EducationSchema],
  resumeUrl: { type: String },
  interests: [{ type: String }],
});

const RecruiterProfileSchema = new Schema({
  companyName: { type: String, required: true },
  companyWebsite: { type: String },
  companyLogo: { type: String },
  bio: { type: String },
});

const UserSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.CANDIDATE,
      required: true,
    },
    isVerified: { type: Boolean, default: false },
    candidateProfile: CandidateProfileSchema,
    recruiterProfile: RecruiterProfileSchema,
  },
  {
    timestamps: true,
  }
);

// Prevent mongoose from compiling the model multiple times during Next.js live development reload
export default mongoose.models.User || mongoose.model('User', UserSchema);
