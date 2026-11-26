"use client";

import { useEffect, useRef, useState } from "react";
import io from "socket.io-client";
import {
  ArrowLeft,
  Check,
  CheckCheck,
  MessageSquare,
  Send,
} from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import { formatDate, formatTime, initials } from "@/lib/format";

type Participant = {
  _id: string;
  name?: string;
  email?: string;
  role?: string;
};

type Conversation = {
  _id: string;
  participants: Participant[];
  lastMessage?: {
    content?: string;
    createdAt?: string;
    senderId?: string;
    read?: boolean;
  } | null;
  unreadCount?: number;
};

type Message = {
  _id: string;
  senderId: string | { _id: string };
  content: string;
  createdAt: string;
  read?: boolean;
  readAt?: string | null;
  deliveredAt?: string | null;
  conversationId?: string;
};

type Me = {
  _id: string;
  name?: string;
};

function senderIdOf(message: Message): string {
  return typeof message.senderId === "string"
    ? message.senderId
    : message.senderId?._id;
}

export default function MessagesWorkspace({
  role,
}: {
  role: "candidate" | "recruiter";
}) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [active, setActive] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const socketRef = useRef<ReturnType<typeof io> | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const [conversationsRes, meRes] = await Promise.all([
          fetch("/api/conversations"),
          fetch("/api/users/me"),
        ]);
        const conversationsJson = await conversationsRes.json();
        const meJson = await meRes.json();
        if (!mounted) return;

        const data = conversationsJson?.data;
        const loadedConversations: Conversation[] = Array.isArray(data)
          ? data
          : [];
        setConversations(loadedConversations);
        setMe(meJson?.data || null);

        const convoId = new URLSearchParams(window.location.search).get(
          "convo",
        );
        if (convoId) {
          const found = loadedConversations.find(
            (conversation) => conversation._id === convoId,
          );
          if (found) setActive(found);
        }
      } catch (err: unknown) {
        if (mounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load conversations.",
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    try {
      const socket = io(
        process.env.NEXT_PUBLIC_REALTIME_URL || "http://localhost:4000",
        { autoConnect: true, withCredentials: true },
      );
      socketRef.current = socket;
      socket.on("connect_error", () => {
        // Messaging still works over HTTP if the realtime server is offline.
      });
    } catch {
      // Ignore socket initialization failures.
    }

    return () => {
      mounted = false;
      try {
        socketRef.current?.disconnect();
      } catch {
        // Ignore disconnect errors.
      }
    };
  }, []);

  useEffect(() => {
    if (!active) return;
    let mounted = true;

    (async () => {
      try {
        const res = await fetch(
          `/api/conversations/${active._id}/messages`,
        );
        const json = await res.json();
        if (mounted) setMessages(Array.isArray(json?.data) ? json.data : []);
      } catch {
        if (mounted) setMessages([]);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [active]);

  useEffect(() => {
    if (!active || !socketRef.current) return;
    const socket = socketRef.current;
    socket.emit("joinConversation", active._id);

    const onMessage = (message: Message) => {
      if (String(message.conversationId) === String(active._id)) {
        setMessages((previous) => [...previous, message]);
        socket.emit("message:delivered", {
          messageId: message._id,
          conversationId: message.conversationId,
          toUserId:
            typeof message.senderId === "string"
              ? message.senderId
              : message.senderId?._id,
        });
      }
    };

    socket.on("message", onMessage);
    return () => {
      socket.emit("leaveConversation", active._id);
      socket.off("message", onMessage);
    };
  }, [active]);

  useEffect(() => {
    if (!active || !me) return;
    let mounted = true;

    (async () => {
      try {
        const res = await fetch(
          `/api/conversations/${active._id}/messages`,
        );
        const json = await res.json();
        const loaded: Message[] = Array.isArray(json?.data) ? json.data : [];
        if (!mounted) return;
        setMessages(loaded);

        const unreadForMe = loaded
          .filter(
            (message) =>
              !message.read && senderIdOf(message) !== String(me._id),
          )
          .map((message) => message._id);

        if (unreadForMe.length > 0) {
          await fetch(`/api/conversations/${active._id}/messages`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ messageIds: unreadForMe }),
          });

          const socket = socketRef.current;
          if (socket) {
            for (const messageId of unreadForMe) {
              socket.emit("message:read", {
                messageId,
                conversationId: active._id,
                readerId: me._id,
              });
            }
          }

          setConversations((previous) =>
            previous.map((conversation) =>
              conversation._id === active._id
                ? { ...conversation, unreadCount: 0 }
                : conversation,
            ),
          );
        }
      } catch {
        // Reading state is best-effort.
      }
    })();

    return () => {
      mounted = false;
    };
  }, [active, me]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  const otherParticipant = (conversation: Conversation) =>
    conversation.participants?.find(
      (participant) => participant._id !== me?._id,
    ) || conversation.participants?.[0];

  const sendMessage = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!active || !text.trim() || sending) return;

    setSending(true);
    setError("");
    try {
      const res = await fetch(
        `/api/conversations/${active._id}/messages`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: text.trim() }),
        },
      );
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Could not send the message.");
      }

      setMessages((previous) => [...previous, json.data]);
      setText("");

      const updatedRes = await fetch("/api/conversations");
      const updatedJson = await updatedRes.json();
      setConversations(
        Array.isArray(updatedJson?.data) ? updatedJson.data : [],
      );
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Could not send the message.",
      );
    } finally {
      setSending(false);
    }
  };

  const unreadFor = (conversation: Conversation) =>
    conversation.unreadCount ||
    (conversation.lastMessage &&
    conversation.lastMessage.senderId &&
    String(conversation.lastMessage.senderId) !== String(me?._id) &&
    conversation.lastMessage.read === false
      ? 1
      : 0);

  return (
    <div className="flex h-[calc(100vh-11rem)] min-h-[520px] overflow-hidden rounded-[10px] border border-border bg-card">
      <aside
        className={`${
          active ? "hidden sm:flex" : "flex"
        } w-full shrink-0 flex-col border-r border-border sm:w-80`}
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4">
          <h2 className="text-[13px] font-medium">Conversations</h2>
          <span className="font-mono text-[10px] text-muted">
            {conversations.length}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <p className="px-4 py-8 text-center text-[12px] text-muted">
              Loading conversations…
            </p>
          ) : conversations.length === 0 ? (
            <p className="px-4 py-8 text-center text-[12px] leading-5 text-muted">
              No conversations yet. Messages start when a recruiter or candidate
              contacts you about an application.
            </p>
          ) : (
            conversations.map((conversation) => {
              const other = otherParticipant(conversation);
              const unread = unreadFor(conversation);
              const isActive = active?._id === conversation._id;

              return (
                <button
                  key={conversation._id}
                  type="button"
                  onClick={() => setActive(conversation)}
                  className={`flex w-full items-start gap-3 border-b border-border px-4 py-3 text-left transition-colors ${
                    isActive
                      ? "border-l-2 border-l-primary bg-card-secondary"
                      : "border-l-2 border-l-transparent hover:bg-card-secondary/60"
                  }`}
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-background font-mono text-[10px] text-foreground">
                    {initials(other?.name)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-[12px] font-medium">
                        {other?.name || "Conversation"}
                      </span>
                      {conversation.lastMessage?.createdAt ? (
                        <span className="shrink-0 font-mono text-[9px] text-muted">
                          {formatDate(conversation.lastMessage.createdAt)}
                        </span>
                      ) : null}
                    </span>
                    <span className="mt-0.5 flex items-center justify-between gap-2">
                      <span className="truncate text-[11px] text-muted">
                        {conversation.lastMessage?.content || "No messages yet"}
                      </span>
                      {unread > 0 ? (
                        <span className="inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-primary px-1 font-mono text-[9px] text-on-primary">
                          {unread}
                        </span>
                      ) : null}
                    </span>
                  </span>
                </button>
              );
            })
          )}
        </div>
      </aside>

      <main
        className={`${active ? "flex" : "hidden sm:flex"} min-w-0 flex-1 flex-col`}
      >
        {!active ? (
          <div className="flex flex-1 items-center justify-center p-6">
            <EmptyState
              icon={MessageSquare}
              title="Select a conversation."
              description="Threads with recruiters and candidates appear here. Choose one on the left to read and reply."
            />
          </div>
        ) : (
          <>
            <div className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-4">
              <button
                type="button"
                onClick={() => setActive(null)}
                className="btn btn-ghost btn-icon sm:hidden"
                aria-label="Back to conversations"
              >
                <ArrowLeft
                  className="h-4 w-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </button>
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card-secondary font-mono text-[10px]">
                {initials(otherParticipant(active)?.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium">
                  {otherParticipant(active)?.name || "Conversation"}
                </p>
                {otherParticipant(active)?.email ? (
                  <p className="truncate text-[10px] text-muted">
                    {otherParticipant(active)?.email}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-5">
              {messages.length === 0 ? (
                <p className="py-10 text-center text-[12px] text-muted">
                  No messages yet. Say hello.
                </p>
              ) : (
                <div className="space-y-3">
                  {messages.map((message) => {
                    const isOutgoing =
                      senderIdOf(message) === String(me?._id);
                    return (
                      <div
                        key={message._id}
                        className={`flex flex-col ${
                          isOutgoing ? "items-end" : "items-start"
                        }`}
                      >
                        <div
                          className={`max-w-[80%] rounded-[8px] px-3.5 py-2.5 text-[13px] leading-5 ${
                            isOutgoing
                              ? "bg-foreground text-background"
                              : "bg-card-secondary text-foreground"
                          }`}
                        >
                          {message.content}
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 font-mono text-[9px] text-muted">
                          <span>{formatTime(message.createdAt)}</span>
                          {isOutgoing ? (
                            message.readAt ? (
                              <CheckCheck
                                className="h-3 w-3"
                                strokeWidth={1.75}
                                aria-label="Read"
                              />
                            ) : message.deliveredAt ? (
                              <Check
                                className="h-3 w-3"
                                strokeWidth={1.75}
                                aria-label="Delivered"
                              />
                            ) : null
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                  <div ref={bottomRef} />
                </div>
              )}
            </div>

            {error ? (
              <div className="border-t border-border px-4 py-2 text-[11px] text-error">
                {error}
              </div>
            ) : null}

            <form
              onSubmit={sendMessage}
              className="flex shrink-0 items-center gap-2 border-t border-border p-3"
            >
              <label htmlFor={`message-${role}`} className="sr-only">
                Message
              </label>
              <input
                id={`message-${role}`}
                value={text}
                onChange={(event) => setText(event.target.value)}
                className="input"
                placeholder="Write a message…"
                autoComplete="off"
              />
              <button
                type="submit"
                disabled={sending || !text.trim()}
                className="btn btn-primary"
              >
                <Send
                  className="h-3.5 w-3.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">
                  {sending ? "Sending…" : "Send"}
                </span>
              </button>
            </form>
          </>
        )}
      </main>
    </div>
  );
}
