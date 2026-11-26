"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import io from "socket.io-client";
import {
  Briefcase,
  LayoutDashboard,
  MessageSquare,
  PlusCircle,
  Users,
} from "lucide-react";
import AppShell, { type NavItem } from "@/components/AppShell";
import { initials } from "@/lib/format";

type Me = {
  name?: string;
  companyName?: string;
  recruiterProfile?: {
    companyName?: string;
  };
};

type Conversation = {
  unreadCount?: number;
};

export default function RecruiterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [me, setMe] = useState<Me | null>(null);
  const [unreadTotal, setUnreadTotal] = useState<number>(0);
  const socketRef = useRef<ReturnType<typeof io> | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch("/api/users/me");
        const json = await res.json();
        if (!mounted) return;
        if (!json || !json.success || json?.data?.role !== "recruiter") {
          router.push("/login");
          return;
        }
        setMe(json.data as Me);
      } catch {
        if (mounted) router.push("/login");
      } finally {
        if (mounted) setCheckingAuth(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [router]);

  useEffect(() => {
    let mounted = true;

    const countUnread = (conversations: Conversation[]) =>
      conversations.reduce(
        (total, conversation) => total + (conversation.unreadCount || 0),
        0,
      );

    (async () => {
      try {
        const response = await fetch("/api/conversations");
        const json = await response.json();
        const conversations = Array.isArray(json?.data)
          ? (json.data as Conversation[])
          : [];
        if (!mounted) return;
        setUnreadTotal(countUnread(conversations));
      } catch {
        // Unread counts are non-critical.
      }
    })();

    try {
      const socket = io(
        process.env.NEXT_PUBLIC_REALTIME_URL || "http://localhost:4000",
        { withCredentials: true },
      );
      socketRef.current = socket;
      socket.on("unread_update", () => {
        fetch("/api/conversations")
          .then((response) => response.json())
          .then((json) => {
            const conversations = Array.isArray(json?.data)
              ? (json.data as Conversation[])
              : [];
            setUnreadTotal(countUnread(conversations));
          })
          .catch(() => {});
      });
    } catch {
      // Socket initialization is best-effort.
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

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (err) {
      console.error("Error during logout:", err);
    }
    document.cookie =
      "user-role=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT";
    window.location.href = "/login";
  };

  const navItems: NavItem[] = [
    { href: "/recruiter", label: "Overview", icon: LayoutDashboard },
    { href: "/recruiter/jobs", label: "Jobs", icon: Briefcase },
    { href: "/recruiter/jobs/new", label: "New job", icon: PlusCircle },
    { href: "/recruiter/applications", label: "Applications", icon: Users },
    {
      href: "/recruiter/messages",
      label: "Messages",
      icon: MessageSquare,
      badge: unreadTotal,
    },
  ];

  const company =
    me?.recruiterProfile?.companyName || me?.companyName || "Your organization";

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="eyebrow">Checking session…</p>
      </div>
    );
  }

  return (
    <AppShell
      roleLabel="Recruiter"
      homeHref="/recruiter"
      navItems={navItems}
      user={{
        name: me?.name,
        subtitle: company,
        initials: initials(me?.name),
      }}
      headerNote={
        <div className="flex items-baseline gap-2">
          <span className="eyebrow">Organization</span>
          <span className="max-w-56 truncate text-[12px] font-medium text-foreground">
            {company}
          </span>
        </div>
      }
      headerActions={
        <Link href="/recruiter/jobs/new" className="btn btn-primary btn-sm">
          <PlusCircle
            className="h-3.5 w-3.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span className="hidden sm:inline">New job</span>
        </Link>
      }
      onLogout={handleLogout}
    >
      {children}
    </AppShell>
  );
}
