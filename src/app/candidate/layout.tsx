"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  Briefcase,
  Compass,
  MessageSquare,
  Target,
  User,
} from "lucide-react";
import AppShell, { type NavItem } from "@/components/AppShell";
import { initials } from "@/lib/format";

type Me = {
  name?: string;
  candidateProfile?: {
    bio?: string;
    skills?: string[];
    interests?: string[];
    resumeUrl?: string;
  };
};

const NAV_ITEMS: NavItem[] = [
  { href: "/candidate", label: "Explore jobs", icon: Compass },
  { href: "/candidate/applications", label: "Applications", icon: Briefcase },
  { href: "/candidate/interests", label: "Matched roles", icon: Target },
  { href: "/candidate/profile", label: "Profile", icon: User },
  { href: "/candidate/messages", label: "Messages", icon: MessageSquare },
  { href: "/candidate/saved", label: "Saved roles", icon: Bookmark },
];

export default function CandidateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch("/api/users/me");
        const json = await res.json();
        if (!mounted) return;
        if (!json || !json.success) {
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

  const completeness = useMemo(() => {
    const profile = me?.candidateProfile;
    if (!me || !profile) return 0;

    const fields = [
      me.name,
      profile.bio,
      (profile.skills?.length || 0) > 0,
      (profile.interests?.length || 0) > 0,
      profile.resumeUrl,
    ];

    return Math.round(
      (fields.filter(Boolean).length / fields.length) * 100,
    );
  }, [me]);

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

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="eyebrow">Checking session…</p>
      </div>
    );
  }

  return (
    <AppShell
      roleLabel="Candidate"
      homeHref="/candidate"
      navItems={NAV_ITEMS}
      user={{
        name: me?.name,
        subtitle: "Candidate",
        initials: initials(me?.name),
      }}
      headerNote={
        <div className="flex items-center gap-3">
          <span className="eyebrow">Profile</span>
          <div className="h-1 w-28 overflow-hidden rounded-full bg-card-secondary">
            <div
              className="h-full bg-primary transition-[width] duration-300"
              style={{ width: `${completeness}%` }}
            />
          </div>
          <span className="font-mono text-[10px] text-muted">
            {completeness}%
          </span>
        </div>
      }
      onLogout={handleLogout}
    >
      {children}
    </AppShell>
  );
}
