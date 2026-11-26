"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import { LogOut } from "lucide-react";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
};

type AppShellProps = {
  roleLabel: string;
  homeHref: string;
  navItems: NavItem[];
  user: {
    name?: string | null;
    subtitle?: string | null;
    initials: string;
  };
  headerNote?: React.ReactNode;
  headerActions?: React.ReactNode;
  onLogout: () => void;
  children: React.ReactNode;
};

export default function AppShell({
  roleLabel,
  homeHref,
  navItems,
  user,
  headerNote,
  headerActions,
  onLogout,
  children,
}: AppShellProps) {
  const pathname = usePathname();

  const renderNavItem = (item: NavItem, mobile = false) => {
    const Icon = item.icon;
    const active = pathname === item.href;

    if (mobile) {
      return (
        <Link
          key={item.href}
          href={item.href}
          className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-[12px] font-medium transition-colors ${
            active
              ? "border-primary text-foreground"
              : "border-transparent text-muted hover:text-foreground"
          }`}
        >
          <Icon
            className={`h-4 w-4 ${active ? "text-primary" : "text-muted"}`}
            strokeWidth={1.75}
            aria-hidden="true"
          />
          {item.label}
          {item.badge && item.badge > 0 ? (
            <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 font-mono text-[9px] text-on-primary">
              {item.badge}
            </span>
          ) : null}
        </Link>
      );
    }

    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={`flex items-center gap-3 border-l-2 py-2.5 pl-3 pr-3 text-[13px] font-medium transition-colors ${
          active
            ? "border-primary bg-card-secondary text-foreground"
            : "border-transparent text-muted hover:bg-card-secondary hover:text-foreground"
        }`}
      >
        <Icon
          className={`h-4 w-4 ${active ? "text-primary" : "text-muted"}`}
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <span className="truncate">{item.label}</span>
        {item.badge && item.badge > 0 ? (
          <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 font-mono text-[10px] text-on-primary">
            {item.badge}
          </span>
        ) : null}
      </Link>
    );
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-sidebar md:flex">
        <div className="flex h-16 shrink-0 items-center border-b border-border px-5">
          <Logo href={homeHref} label={roleLabel} />
        </div>

        <nav className="flex-1 space-y-0.5 px-3 py-5" aria-label="Main">
          {navItems.map((item) => renderNavItem(item))}
        </nav>

        <div className="border-t border-border p-3">
          <button
            type="button"
            onClick={onLogout}
            className="btn btn-ghost btn-block justify-start"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border bg-background px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-4">
            <div className="md:hidden">
              <Logo href={homeHref} compact />
            </div>
            {headerNote ? (
              <div className="hidden min-w-0 sm:block">{headerNote}</div>
            ) : null}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {headerActions}
            <ThemeToggle />
            <div className="flex items-center gap-2.5 border-l border-border pl-2 sm:pl-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card-secondary font-mono text-[10px] text-foreground">
                {user.initials}
              </span>
              <span className="hidden leading-tight lg:block">
                <span className="block max-w-40 truncate text-[12px] font-medium text-foreground">
                  {user.name || "Account"}
                </span>
                {user.subtitle ? (
                  <span className="block max-w-40 truncate text-[10px] text-muted">
                    {user.subtitle}
                  </span>
                ) : null}
              </span>
            </div>
          </div>
        </header>

        <nav
          className="flex overflow-x-auto border-b border-border bg-background px-2 no-scrollbar md:hidden"
          aria-label="Main"
        >
          {navItems.map((item) => renderNavItem(item, true))}
        </nav>

        <main className="flex-1 p-5 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1280px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
