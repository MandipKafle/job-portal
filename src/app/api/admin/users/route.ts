import { NextRequest } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { getAuthenticatedUser } from "@/lib/auth";
import { apiResponse, apiError } from "@/lib/api-response";
import User from "@/models/User";

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    const currentUser = getAuthenticatedUser(request);
    if (!currentUser || currentUser.role !== "admin") {
      return apiError("Forbidden. Administrator access required.", 403);
    }

    const users = await User.find({})
      .select("-password")
      .sort({ createdAt: -1 });
    return apiResponse({ data: users });
  } catch (error: unknown) {
    return apiError((error instanceof Error ? error.message : String(error)) || "Failed to fetch users.", 500);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await dbConnect();
    const currentUser = getAuthenticatedUser(request);
    if (!currentUser || currentUser.role !== "admin") {
      return apiError("Forbidden. Administrator access required.", 403);
    }

    const { userId, isVerified, role } = await request.json();
    if (!userId) {
      return apiError("User ID is required.", 400);
    }

    const updates: Record<string, unknown> = {};
    if (typeof isVerified === "boolean") updates.isVerified = isVerified;
    if (role && typeof role === "string") updates.role = role;

    if (Object.keys(updates).length === 0) {
      return apiError("No valid fields to update.", 400);
    }

    const updatedUser = await User.findByIdAndUpdate(userId, updates, {
      new: true,
    }).select("-password");

    if (!updatedUser) {
      return apiError("User not found.", 404);
    }

    return apiResponse({
      message: "User verification status updated.",
      data: updatedUser,
    });
  } catch (error: unknown) {
    return apiError((error instanceof Error ? error.message : String(error)) || "Failed to update user.", 500);
  }
}
