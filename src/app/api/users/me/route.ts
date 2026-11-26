import { NextRequest } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import User from "@/models/User";
import { getAuthenticatedUser } from "@/lib/auth";
import { apiResponse, apiError } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    const payload = getAuthenticatedUser(request);
    if (!payload) return apiError("Unauthorized.", 401);

    const user = await User.findById(payload.userId).select("-password");
    if (!user) return apiError("User not found.", 404);

    return apiResponse({ data: user });
  } catch (err: unknown) {
    return apiError((err instanceof Error ? err.message : String(err)) || "Failed to fetch user.", 500);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await dbConnect();
    const payload = getAuthenticatedUser(request);
    if (!payload) return apiError("Unauthorized.", 401);

    const body = await request.json();
    const { resumeUrl, name, bio, skills, interests } = body;

    const update: Record<string, unknown> = {};
    if (resumeUrl !== undefined)
      update["candidateProfile.resumeUrl"] = resumeUrl;
    if (name !== undefined) update["name"] = name;
    if (bio !== undefined) update["candidateProfile.bio"] = bio;
    if (skills !== undefined) {
      update["candidateProfile.skills"] = Array.isArray(skills)
        ? skills
        : String(skills)
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
    }
    if (interests !== undefined) {
      update["candidateProfile.interests"] = Array.isArray(interests)
        ? interests
        : String(interests)
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
    }

    if (Object.keys(update).length === 0)
      return apiError("No valid fields to update", 400);

    const user = await User.findByIdAndUpdate(
      payload.userId,
      { $set: update },
      { new: true },
    ).select("-password");
    if (!user) return apiError("User not found.", 404);

    return apiResponse({ data: user });
  } catch (err: unknown) {
    return apiError((err instanceof Error ? err.message : String(err)) || "Failed to update profile.", 500);
  }
}
