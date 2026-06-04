import mongoose, { Schema } from "mongoose";

const SavedJobSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    jobId: { type: Schema.Types.ObjectId, ref: "Job", required: true },
  },
  { timestamps: true },
);

export default mongoose.models.SavedJob ||
  mongoose.model("SavedJob", SavedJobSchema);
