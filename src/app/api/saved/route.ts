import { NextRequest } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { getAuthenticatedUser } from "@/lib/auth";
import SavedJob from "@/models/SavedJob";
import { apiResponse, apiError } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    const user = getAuthenticatedUser(request);
    if (!user) return apiError("Unauthorized.", 401);

    const saved = await SavedJob.find({ userId: user.userId }).populate(
      "jobId",
    );
    return apiResponse({ data: saved });
  } catch (err: unknown) {
    return apiError((err instanceof Error ? err.message : String(err)) || "Failed to fetch saved jobs.", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const user = getAuthenticatedUser(request);
    if (!user) return apiError("Unauthorized.", 401);

    const body = await request.json();
    const { jobId } = body;
    if (!jobId) return apiError("jobId is required.", 400);

    // Avoid duplicates
    const exists = await SavedJob.findOne({ userId: user.userId, jobId });
    if (exists) return apiResponse({ message: "Already saved", data: exists });

    const created = await SavedJob.create({ userId: user.userId, jobId });
    return apiResponse({ data: created, status: 201 });
  } catch (err: unknown) {
    return apiError((err instanceof Error ? err.message : String(err)) || "Failed to save job.", 500);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await dbConnect();
    const user = getAuthenticatedUser(request);
    if (!user) return apiError("Unauthorized.", 401);

    const jobId = request.nextUrl.searchParams.get("jobId");
    if (!jobId) return apiError("jobId query parameter is required.", 400);

    const removed = await SavedJob.findOneAndDelete({
      userId: user.userId,
      jobId,
    });
    if (!removed) return apiError("Saved job not found.", 404);

    return apiResponse({ data: removed });
  } catch (err: unknown) {
    return apiError((err instanceof Error ? err.message : String(err)) || "Failed to remove saved job.", 500);
  }
}
