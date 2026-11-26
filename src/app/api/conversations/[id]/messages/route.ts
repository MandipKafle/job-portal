import { NextRequest } from "next/server";
import { dbConnect } from "../../../../../../src/lib/mongodb";
import Conversation from "../../../../../../src/models/Conversation";
import Message from "../../../../../../src/models/Message";
import MessageModel from "../../../../../../src/models/Message";
import { getAuthenticatedUser } from "../../../../../../src/lib/auth";
import { apiResponse, apiError } from "../../../../../../src/lib/api-response";
import { NotificationService } from "../../../../../../src/services/notification.service";
import emitMessage from "../../../../../../src/lib/realtime";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) return apiError("Unauthorized", 401);

    const convoId = id;
    await dbConnect();

    const convo = await Conversation.findById(convoId);
    if (!convo) return apiError("Conversation not found", 404);

    // ensure participant
    if (!convo.participants.map(String).includes(String(user.userId)))
      return apiError("Forbidden", 403);

    const messages = await Message.find({ conversationId: convoId })
      .sort({ createdAt: 1 })
      .lean();

    return apiResponse({ data: messages });
  } catch (err: unknown) {
    return apiError((err instanceof Error ? err.message : String(err)) || "Failed to list messages");
  }
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) return apiError("Unauthorized", 401);

    const convoId = id;
    const body = await request.json();
    const { content } = body;
    if (!content) return apiError("content is required", 400);

    await dbConnect();

    const convo = await Conversation.findById(convoId);
    if (!convo) return apiError("Conversation not found", 404);
    if (!convo.participants.map(String).includes(String(user.userId)))
      return apiError("Forbidden", 403);

    // determine receiver as the other participant
    const other = convo.participants.find(
      (p: { toString: () => string }) => String(p) !== String(user.userId),
    );

    const msg = await Message.create({
      conversationId: convoId,
      senderId: user.userId,
      receiverId: other,
      content,
      deliveredAt: new Date(),
    });

    convo.lastMessage = msg._id;
    await convo.save();

    // create a notification for the receiver
    try {
      await NotificationService.createNotification(
        String(other),
        `New message from ${user.email || "Someone"}`,
        content,
      );
    } catch (nerr) {
      console.warn("Failed to create notification for message:", nerr);
    }

    // emit to realtime server so sockets receive it immediately
    try {
      // include conversationId and receiverId explicitly
      await emitMessage({
        ...msg.toObject(),
        conversationId: convoId,
        receiverId: String(other),
      });
    } catch (e) {
      console.warn("emitMessage failed", e);
    }

    // also emit unread-count update for the receiver on the conversation
    try {
      const unreadCount = await MessageModel.countDocuments({
        conversationId: convoId,
        receiverId: String(other),
        read: false,
      });
      await emitMessage({
        type: "unread_update",
        conversationId: convoId,
        userId: String(other),
        unreadCount,
      });
    } catch (e) {
      console.warn("emit unread update failed", e);
    }

    return apiResponse({ data: msg });
  } catch (err: unknown) {
    return apiError((err instanceof Error ? err.message : String(err)) || "Failed to send message");
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) return apiError("Unauthorized", 401);

    const convoId = id;
    const body = await request.json();
    const { messageIds } = body; // array of message ids to mark read
    if (!Array.isArray(messageIds) || messageIds.length === 0)
      return apiError("messageIds is required", 400);

    await dbConnect();

    // ensure conversation exists and user participates
    const convo = await Conversation.findById(convoId);
    if (!convo) return apiError("Conversation not found", 404);
    if (!convo.participants.map(String).includes(String(user.userId)))
      return apiError("Forbidden", 403);

    const res = await Message.updateMany(
      { _id: { $in: messageIds }, conversationId: convoId },
      { read: true, readAt: new Date() },
    );

    // support different mongoose/mongo return shapes
    const modifiedCount =
      (res as { modifiedCount?: number; nModified?: number })?.modifiedCount ?? (res as { nModified?: number })?.nModified ?? 0;

    // emit unread count update for this conversation and the receiver (user)
    try {
      const unreadNow = await MessageModel.countDocuments({
        conversationId: convoId,
        receiverId: user.userId,
        read: false,
      });
      await emitMessage({
        type: "unread_update",
        conversationId: convoId,
        userId: user.userId,
        unreadCount: unreadNow,
      });
    } catch (e) {
      console.warn("emit unread update after mark-read failed", e);
    }

    return apiResponse({ data: { modifiedCount } });
  } catch (err: unknown) {
    return apiError((err instanceof Error ? err.message : String(err)) || "Failed to mark messages as read");
  }
}
