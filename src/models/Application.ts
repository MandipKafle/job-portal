import mongoose, { Schema } from 'mongoose';

const ApplicationSchema = new Schema(
  {
    jobId: {
      type: Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
      index: true,
    },
    candidateId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    resumeUrl: { type: String, required: true },
    coverLetter: { type: String, required: true },
    status: {
      type: String,
      enum: ['applied', 'admin_review', 'forwarded', 'accepted', 'rejected'],
      default: 'applied',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent compound index duplicate submissions
ApplicationSchema.index({ jobId: 1, candidateId: 1 }, { unique: true });

// Prevent mongoose from compiling the model multiple times during Next.js live development reload
export default mongoose.models.Application || mongoose.model('Application', ApplicationSchema);
