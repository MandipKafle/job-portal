import { NextRequest } from "next/server";
import { dbConnect } from "../../../../src/lib/mongodb";
import Conversation from "../../../../src/models/Conversation";
import MessageModel from "@/models/Message";
import { getAuthenticatedUser } from "../../../../src/lib/auth";
import { apiResponse, apiError } from "../../../../src/lib/api-response";

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) return apiError("Unauthorized", 401);

    await dbConnect();

    const convos = await Conversation.find({ participants: user.userId })
      .populate({
        path: "participants",
        select: "name candidateProfile recruiterProfile",
      })
      .populate({ path: "lastMessage" })
      .sort({ updatedAt: -1 })
      .lean();

    // compute unread counts per conversation for this user
    const convosWithUnread = await Promise.all(
      convos.map(async (c: { _id: unknown; toObject: () => Record<string, unknown> }) => {
        const unreadCount = await MessageModel.countDocuments({
          conversationId: c._id,
          receiverId: user.userId,
          read: false,
        });
        return { ...c, unreadCount };
      }),
    );

    return apiResponse({ data: convosWithUnread });
  } catch (err: unknown) {
    return apiError((err instanceof Error ? err.message : String(err)) || "Failed to list conversations");
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) return apiError("Unauthorized", 401);

    const body = await req.json();
    const { participantId } = body; // other user to chat with
    if (!participantId) return apiError("participantId is required", 400);

    await dbConnect();

    // Find existing conversation with these two participants
    let convo = await Conversation.findOne({
      participants: { $all: [user.userId, participantId] },
    });
    if (!convo) {
      convo = await Conversation.create({
        participants: [user.userId, participantId],
      });
    }

    convo = await convo.populate({
      path: "participants",
      select: "name candidateProfile recruiterProfile",
    });

    return apiResponse({ data: convo });
  } catch (err: unknown) {
    return apiError((err instanceof Error ? err.message : String(err)) || "Failed to create/open conversation");
  }
}
