"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
const io: any = require("socket.io-client");
import {
  LayoutDashboard,
  PlusCircle,
  Users,
  MessageSquare,
  Building2,
  LogOut,
  Briefcase,
} from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

export default function RecruiterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [unreadTotal, setUnreadTotal] = useState<number>(0);
  const socketRef = useRef<any | null>(null);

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
      } catch (err) {
        if (mounted) router.push("/login");
      } finally {
        if (mounted) setCheckingAuth(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [router]);

  // initialize socket and unread counts
  useEffect(() => {
    // fetch initial conversations to compute unread total
    let mounted = true;
    (async () => {
      try {
        const r = await fetch("/api/conversations");
        const json = await r.json();
        const convos = json?.data || [];
        if (!mounted) return;
        const total = (convos || []).reduce(
          (acc: number, c: any) => acc + (c.unreadCount || 0),
          0,
        );
        setUnreadTotal(total);
      } catch (e) {
        // ignore
      }
    })();

    try {
      const socket = io(
        process.env.NEXT_PUBLIC_REALTIME_URL || "http://localhost:4000",
        { withCredentials: true },
      );
      socketRef.current = socket;
      socket.on("connect", () => {
        // console.log('recruiter socket connected', socket.id);
      });
      socket.on("unread_update", (payload: any) => {
        // payload: { conversationId, userId, unreadCount }
        // adjust only if it concerns this user
        try {
          // fetch latest convos (simple and robust)
          fetch("/api/conversations")
            .then((r) => r.json())
            .then((j) => {
              const convs = j?.data || [];
              const tot = (convs || []).reduce(
                (acc: number, c: any) => acc + (c.unreadCount || 0),
                0,
              );
              setUnreadTotal(tot);
            })
            .catch(() => {});
        } catch (e) {}
      });
    } catch (e) {
      console.warn("socket init failed", e);
    }

    return () => {
      mounted = false;
      try {
        if (socketRef.current) socketRef.current.disconnect();
      } catch (e) {}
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

  const navItems = [
    {
      href: "/recruiter",
      label: "Hiring Board",
      icon: LayoutDashboard,
      color: "text-[#F4B400]",
    },
    {
      href: "/recruiter/jobs/new",
      label: "Post new Job",
      icon: PlusCircle,
      color: "text-emerald-500",
    },
    {
      href: "/recruiter/jobs",
      label: "Manage Jobs",
      icon: Briefcase,
      color: "text-blue-500",
    },
    {
      href: "/recruiter/applications",
      label: "Candidates & Applications",
      icon: Users,
      color: "text-indigo-500",
    },
    {
      href: "/recruiter/messages",
      label: "Messages",
      icon: MessageSquare,
      color: "text-pink-400",
    },
  ];

  if (checkingAuth) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#111111] text-white">
        <div>Checking authentication…</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground transition-colors duration-200">
      {/* Sidebar Panel */}
      <aside className="w-64 bg-sidebar text-text-secondary hidden md:flex flex-col border-r border-border transition-colors duration-200">
        {/* Brand */}
        <div className="h-18 px-6 flex items-center gap-2 border-b border-border shrink-0 transition-colors duration-200">
          <span className="w-7 h-7 rounded bg-[#F4B400] flex items-center justify-center text-black font-extrabold text-sm">
            R
          </span>
          <span className="font-bold text-foreground tracking-tight">
            HireWave{" "}
            <span className="text-[#F4B400] font-extrabold text-xs">
              RECRUITER
            </span>
          </span>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 px-4 py-6 flex flex-col gap-1.5 text-sm font-medium">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all border ${
                  isActive
                    ? "bg-white/5 text-white border-white/5"
                    : "border-transparent text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${isActive ? item.color : "text-gray-500"}`}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Footer Actions */}
        <div className="p-4 border-t border-border">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs font-semibold bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/20 hover:text-white transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Wrapper */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-18 bg-sidebar border-b border-border flex items-center justify-between px-6 shrink-0 shadow-sm transition-colors duration-200">
          {/* Mobile logo indicator */}
          <div className="flex items-center gap-2 md:hidden">
            <span className="w-6 h-6 rounded bg-[#F4B400] flex items-center justify-center text-black font-extrabold text-xs">
              R
            </span>
            <span className="font-bold text-white text-sm">HireWave</span>
          </div>

          <div className="hidden sm:block text-sm text-gray-400 font-semibold">
            Organization:{" "}
            <span className="text-foreground">GlobalTech Solutions</span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/recruiter/jobs/new"
              className="gradient-bg text-black px-4 py-2 rounded-full text-xs font-semibold hover:brightness-110 shadow-sm transition-all flex items-center gap-1.5 hover:scale-105"
            >
              <PlusCircle className="w-4 h-4" />
              Create Job Post
            </Link>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center text-[#F4B400] font-bold text-xs">
                GT
              </div>
              <span className="hidden sm:block text-xs font-semibold text-gray-300">
                Hiring Admin
              </span>
              <div className="ml-3">
                {unreadTotal > 0 && (
                  <span className="inline-flex items-center justify-center px-2 py-0.5 text-[11px] font-semibold rounded-full bg-rose-500 text-white">
                    {unreadTotal}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-4">
              <ThemeToggle />
            </div>
          </div>
        </header>

        {/* Content Portal */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-background transition-colors duration-200">
          {children}
        </main>
      </div>
    </div>
  );
}
