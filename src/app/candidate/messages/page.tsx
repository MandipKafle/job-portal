"use client";

import React, { useEffect, useState, useRef } from "react";
const io: any = require("socket.io-client");
import { Check, Eye } from "lucide-react";
type Socket = any;

type User = { _id: string; name?: string };
type Conversation = { _id: string; participants: User[]; lastMessage?: any };
type Message = {
  _id: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: string;
  read?: boolean;
  deliveredAt?: string | null;
  readAt?: string | null;
  conversationId?: string;
};

export default function CandidateMessagesPage() {
  const [convos, setConvos] = useState<Conversation[]>([]);
  const [active, setActive] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [me, setMe] = useState<any | null>(null);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    fetch("/api/conversations")
      .then((r) => r.json())
      .then((res) => {
        const data = res?.data ?? res;
        setConvos(Array.isArray(data) ? data : [data]);
      })
      .catch(() => setConvos([]));

    // fetch current user id
    fetch("/api/users/me")
      .then((r) => r.json())
      .then((res) => setMe(res?.data || null))
      .catch(() => setMe(null));

    // initialize socket (connect once)
    try {
      const socket = io(
        process.env.NEXT_PUBLIC_REALTIME_URL || "http://localhost:4000",
        { autoConnect: true, withCredentials: true },
      );
      socketRef.current = socket;
      socket.on("connect", () => console.log("socket connected", socket.id));
      socket.on("connect_error", (err: any) =>
        console.warn("socket connect error", err),
      );
    } catch (err) {
      console.warn("Socket init failed", err);
    }
  }, []);

  useEffect(() => {
    if (!active) return;
    fetch(`/api/conversations/${active._id}/messages`)
      .then((r) => r.json())
      .then((res) => setMessages(res?.data || []))
      .catch(() => setMessages([]));
  }, [active]);

  const openConversation = (c: Conversation) => setActive(c);

  // join conversation room when active changes
  useEffect(() => {
    if (!active || !socketRef.current) return;
    const socket = socketRef.current;
    socket.emit("joinConversation", active._id);
    const onMessage = (m: Message) => {
      // append incoming message if it belongs to active convo
      if (String(m.conversationId) === String(active._id)) {
        setMessages((prev) => [...prev, m]);
        try {
          // notify server that we've received the message (delivery ack)
          if (socket && m._id) {
            socket.emit("message:delivered", {
              messageId: m._id,
              conversationId: m.conversationId,
              toUserId: m.receiverId,
            });
          }
        } catch (e) {}
      }
    };
    socket.on("message", onMessage);
    return () => {
      socket.emit("leaveConversation", active._id);
      socket.off("message", onMessage);
    };
  }, [active]);

  // when opening, mark unread messages where receiverId == me._id
  useEffect(() => {
    if (!active || !me) return;
    (async () => {
      try {
        const res = await fetch(`/api/conversations/${active._id}/messages`);
        const json = await res.json();
        const msgs: Message[] = json?.data || [];
        setMessages(msgs);
        const unreadForMe = msgs
          .filter((m) => !m.read && m.receiverId === me._id)
          .map((m) => m._id);
        if (unreadForMe.length > 0) {
          await fetch(`/api/conversations/${active._id}/messages`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ messageIds: unreadForMe }),
          });
          try {
            // emit message:read for each message so realtime server can persist readAt and notify other participants
            const sock = socketRef.current;
            if (sock) {
              for (const mid of unreadForMe) {
                sock.emit("message:read", {
                  messageId: mid,
                  conversationId: active._id,
                  readerId: me._id,
                });
              }
            }
          } catch (e) {}
          // refresh convos to update lastMessage/unread counts
          const updated = await fetch("/api/conversations").then((r) =>
            r.json(),
          );
          setConvos(updated?.data || []);
        }
      } catch (err) {
        console.error("Failed to mark messages read", err);
      }
    })();
  }, [active, me]);

  const sendMessage = async () => {
    if (!active || !text.trim()) return;
    const resp = await fetch(`/api/conversations/${active._id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: text.trim() }),
    });
    const json = await resp.json();
    const msg = json?.data || json;
    setMessages((m) => [...m, msg]);
    setText("");
    // refresh convos lastMessage
    const updated = await fetch("/api/conversations").then((r) => r.json());
    setConvos(updated?.data || []);
  };

  // auto-open a convo from query param ?convo=ID
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const convo = params.get("convo");
    if (convo && convos.length > 0) {
      const found = convos.find(
        (c) => c._id === convo || (c._id as any) === convo,
      );
      if (found) setActive(found);
    }
  }, [convos]);

  // cleanup socket on unmount
  useEffect(() => {
    return () => {
      try {
        if (socketRef.current) socketRef.current.disconnect();
      } catch (e) {}
    };
  }, []);

  return (
    <div className="flex h-[600px] border rounded overflow-hidden">
      <aside className="w-80 border-r p-4">
        <h2 className="font-semibold">Conversations</h2>
        <ul className="mt-4 space-y-2">
          {convos.map((c) => (
            <li key={c._id}>
              <button
                className="w-full text-left"
                onClick={() => openConversation(c)}
              >
                <div className="font-medium">
                  {c.participants
                    .filter((p) => !me || p._id !== me._id)
                    .map((p) => p.name ?? p._id)
                    .join(", ") || (c.participants[0]?.name ?? "Conversation")}
                </div>
                <div className="flex justify-between items-center">
                  <div className="text-sm text-gray-500">
                    {c.lastMessage ? c.lastMessage.content : "No messages yet"}
                  </div>
                  {/* simplistic unread count (messages with read=false and receiver==me) */}
                  {me && (
                    <div className="ml-2">
                      {/* server doesn't expose unread count yet, estimate from lastMessage read flag */}
                      {/* For now show a small dot when lastMessage exists and read===false and lastMessage.receiverId === me._id */}
                      {c.lastMessage &&
                        c.lastMessage.read === false &&
                        String(c.lastMessage.receiverId) === String(me._id) && (
                          <span className="inline-block w-2 h-2 bg-rose-500 rounded-full" />
                        )}
                    </div>
                  )}
                </div>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <main className="flex-1 p-4 flex flex-col">
        {!active ? (
          <div className="m-auto text-center text-gray-500">
            Select a conversation to view messages
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-auto space-y-4 mb-4 flex flex-col">
              {messages.map((m) => {
                const isOutgoing =
                  m.senderId === "me" || (me && m.senderId === me._id);
                return (
                  <div
                    key={m._id}
                    className={`p-3 rounded-2xl max-w-[70%] ${
                      isOutgoing
                        ? "bg-[#F4B400] text-black self-end ml-auto text-right font-medium"
                        : "bg-[#222222] text-white border border-white/5 self-start mr-auto text-left"
                    }`}
                  >
                    <div className="text-sm">{m.content}</div>
                    <div className={`flex items-center gap-2 justify-end text-xs mt-1 ${isOutgoing ? 'text-black/60' : 'text-gray-400'}`}>
                      <span>{new Date(m.createdAt).toLocaleTimeString()}</span>
                      {isOutgoing && (
                        <span className="flex items-center gap-2">
                          {m.readAt ? (
                            <span
                              title={`Read ${new Date(m.readAt).toLocaleString()}`}
                              className="flex items-center gap-1"
                            >
                              <Eye className="w-3 h-3 text-emerald-500" />
                            </span>
                          ) : m.deliveredAt ? (
                            <span
                              title={`Delivered ${new Date(m.deliveredAt).toLocaleString()}`}
                              className="flex items-center gap-1"
                            >
                              <Check className="w-3 h-3 text-gray-400" />
                            </span>
                          ) : (
                            <span className="text-gray-300">•</span>
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex gap-2">
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="flex-1 border rounded p-2"
                placeholder="Write a message..."
              />
              <button
                onClick={sendMessage}
                className="px-4 py-2 bg-blue-600 text-white rounded"
              >
                Send
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
