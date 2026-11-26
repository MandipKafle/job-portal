"use client";

import {
  FileText,
  LayoutDashboard,
  ShieldAlert,
  Users,
} from "lucide-react";
import AppShell, { type NavItem } from "@/components/AppShell";

const NAV_ITEMS: NavItem[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/jobs", label: "Job moderation", icon: ShieldAlert },
  { href: "/admin/applications", label: "Applications", icon: FileText },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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

  return (
    <AppShell
      roleLabel="Admin"
      homeHref="/admin"
      navItems={NAV_ITEMS}
      user={{
        name: "Administrator",
        subtitle: "Operations",
        initials: "AD",
      }}
      headerNote={<span className="eyebrow">Admin console</span>}
      onLogout={handleLogout}
    >
      {children}
    </AppShell>
  );
}
