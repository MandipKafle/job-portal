import { NextRequest } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { getAuthenticatedUser } from "@/lib/auth";
import { apiResponse, apiError } from "@/lib/api-response";
import { JobService } from "@/services/job.service";

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const currentUser = getAuthenticatedUser(request);
    if (!currentUser || currentUser.role !== "admin") {
      return apiError("Forbidden. Administrator access required.", 403);
    }

    const { action, ids } = await request.json();
    if (!action || !Array.isArray(ids) || ids.length === 0) {
      return apiError("Invalid payload. Expect { action, ids }", 400);
    }

    const results = await Promise.allSettled(
      ids.map((id: string) =>
        action === "approve"
          ? JobService.approveJob(id)
          : JobService.rejectJob(id),
      ),
    );

    const summary = ids.map((id: string, idx: number) => ({
      id,
      status: results[idx].status,
      reason:
        results[idx].status === "rejected"
          ? (results[idx] as PromiseRejectedResult).reason
          : undefined,
    }));

    return apiResponse({ message: "Bulk action executed", data: summary });
  } catch (error: unknown) {
    return apiError((error instanceof Error ? error.message : String(error)) || "Bulk action failed", 500);
  }
}
