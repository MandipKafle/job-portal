'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, ShieldAlert, Activity, Settings, LogOut, Search, FileText } from 'lucide-react';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (err) {
      console.error('Error during logout:', err);
    }
    document.cookie = 'user-role=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT';
    window.location.href = '/login';
  };

  const navItems = [
    { href: '/admin', label: 'Overview', icon: LayoutDashboard, color: 'text-emerald-500' },
    { href: '/admin/users', label: 'User Management', icon: Users, color: 'text-blue-500' },
    { href: '/admin/jobs', label: 'Job Moderation', icon: ShieldAlert, color: 'text-amber-500' },
    { href: '/admin/applications', label: 'Applications', icon: FileText, color: 'text-indigo-500' },
  ];

  return (
    <div className="flex min-h-screen bg-[#111111] text-white">
      {/* Sidebar Panel */}
      <aside className="w-64 bg-[#0D0D0D] text-gray-300 hidden md:flex flex-col border-r border-white/5">
        {/* Brand */}
        <div className="h-18 px-6 flex items-center gap-2 border-b border-white/5 shrink-0">
          <span className="w-7 h-7 rounded bg-emerald-600 flex items-center justify-center text-white font-extrabold text-sm">
            A
          </span>
          <span className="font-bold text-white tracking-tight">
            HireWave <span className="text-emerald-500 font-extrabold text-xs">ADMIN</span>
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
                    ? 'bg-white/5 text-white border-white/5'
                    : 'border-transparent text-gray-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? item.color : 'text-gray-500'}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Footer Actions */}
        <div className="p-4 border-t border-white/5">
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
        <header className="h-18 bg-[#0D0D0D] border-b border-white/5 flex items-center justify-between px-6 shrink-0 shadow-md">
          {/* Mobile logo indicator */}
          <div className="flex items-center gap-2 md:hidden">
            <span className="w-6 h-6 rounded bg-emerald-600 flex items-center justify-center text-white font-extrabold text-xs">
              A
            </span>
            <span className="font-bold text-white text-sm">HireWave</span>
          </div>

          <div className="hidden sm:flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-xl border border-white/10">
            <Search className="w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="Quick search (users, jobs, configs)..."
              className="bg-transparent border-0 outline-none text-xs text-white placeholder-gray-500 w-60"
            />
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              System Live
            </span>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-xs">
                AD
              </div>
              <span className="hidden sm:block text-xs font-semibold text-gray-300">Admin Portal</span>
            </div>
          </div>
        </header>

        {/* Content Portal */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-[#111111]">
          {children}
        </main>
      </div>
    </div>
  );
}
