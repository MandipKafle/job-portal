/* Simple Socket.IO realtime server for messages

Run separately:
  node realtime-server.js

This server expects an environment variable MONGODB_URI and JWT_SECRET (same as app).
It listens for socket connections and maps userId -> socket, and emits 'message' events when a message is created.
*/

const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const cookie = require("cookie");
const jwt = require("jsonwebtoken");
const Message = require("./src/models/Message").default;
const Conversation = require("./src/models/Conversation").default;

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/job-portal";
const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-key-123";

async function main() {
  await mongoose.connect(MONGODB_URI, { bufferCommands: false });
  console.log("Realtime server connected to MongoDB");

  const server = http.createServer();
  const allowedOrigins = (
    process.env.REALTIME_CORS || "http://localhost:3002,http://localhost:3000"
  ).split(",");
  const io = new Server(server, { cors: { origin: allowedOrigins } });

  // map userId -> socket id(s)
  const userSockets = new Map();

  io.use((socket, next) => {
    try {
      const headers = socket.handshake.headers;
      const cookieHeader = headers.cookie || "";
      const cookies = cookie.parse(cookieHeader || "");
      const token = cookies["session-token"];
      if (!token) return next(new Error("Auth token missing"));
      const payload = jwt.verify(token, JWT_SECRET);
      socket.user = payload; // attach
      next();
    } catch (err) {
      console.error("Socket auth failed", err.message || err);
      return next(new Error("Authentication error"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.user.userId;
    console.log("Socket connected for user", userId);
    if (!userSockets.has(userId)) userSockets.set(userId, new Set());
    userSockets.get(userId).add(socket.id);

    socket.on("joinConversation", (convoId) => {
      socket.join(`convo:${convoId}`);
    });

    socket.on("leaveConversation", (convoId) => {
      socket.leave(`convo:${convoId}`);
    });

    socket.on("disconnect", () => {
      console.log("Socket disconnected", socket.id);
      const set = userSockets.get(userId);
      if (set) {
        set.delete(socket.id);
        if (set.size === 0) userSockets.delete(userId);
      }
    });

    // delivery/read receipts from clients
    socket.on("message:delivered", (payload) => {
      try {
        // payload: { messageId, conversationId, toUserId }
        const { messageId, conversationId, toUserId } = payload || {};
        // notify conversation room and sender sockets that message was delivered
        io.to(`convo:${conversationId}`).emit("message:delivered", {
          messageId,
          conversationId,
          toUserId,
        });
        const senderSet = userSockets.get(String(toUserId));
        if (senderSet) {
          for (const sid of senderSet)
            io.to(sid).emit("message:delivered", { messageId, conversationId });
        }

        // persist deliveredAt timestamp in DB for this message (if not already set)
        try {
          if (messageId) {
            Message.findById(messageId)
              .then((doc) => {
                if (doc && !doc.deliveredAt) {
                  doc.deliveredAt = new Date();
                  doc
                    .save()
                    .catch((e) =>
                      console.warn("failed to persist deliveredAt", e),
                    );
                }
              })
              .catch((e) =>
                console.warn("failed to lookup message to set deliveredAt", e),
              );
          }
        } catch (e) {
          console.warn("persist deliveredAt failed", e);
        }
      } catch (err) {
        console.error("message:delivered handler error", err);
      }
    });

    socket.on("message:read", (payload) => {
      try {
        // payload: { messageId, conversationId, readerId }
        const { messageId, conversationId, readerId } = payload || {};
        io.to(`convo:${conversationId}`).emit("message:read", {
          messageId,
          conversationId,
          readerId,
        });

        // persist readAt on the message as well
        try {
          if (messageId) {
            Message.findById(messageId)
              .then((doc) => {
                if (doc && !doc.readAt) {
                  doc.readAt = new Date();
                  doc.read = true;
                  doc
                    .save()
                    .catch((e) => console.warn("failed to persist readAt", e));
                }
              })
              .catch((e) =>
                console.warn("failed to lookup message to set readAt", e),
              );
          }
        } catch (e) {
          console.warn("persist readAt failed", e);
        }
      } catch (err) {
        console.error("message:read handler error", err);
      }
    });

    // accept server-side emits from short-lived sockets (from API emit helper)
    socket.on("server:message", (msg) => {
      try {
        const convoId = String(msg.conversationId);
        io.to(`convo:${convoId}`).emit("message", msg);
        const receiverId = String(msg.receiverId);
        const set2 = userSockets.get(receiverId);
        if (set2) {
          for (const sid of set2) {
            io.to(sid).emit("message", msg);
          }
        }
      } catch (err) {
        console.error("server:message handling error", err);
      }
    });
  });
  // (change streams removed) server will now accept 'server:message' emits from API to broadcast

  const port = process.env.REALTIME_PORT || 4000;
  server.listen(port, () => console.log("Realtime server listening on", port));
}

main().catch((err) => {
  console.error("Realtime server failed", err);
  process.exit(1);
});
