'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, PlusCircle, Users, MessageSquare, Building2, LogOut, Briefcase } from 'lucide-react';

export default function RecruiterLayout({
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
    { href: '/recruiter', label: 'Hiring Board', icon: LayoutDashboard, color: 'text-[#F4B400]' },
    { href: '/recruiter/jobs/new', label: 'Post new Job', icon: PlusCircle, color: 'text-emerald-500' },
    { href: '/recruiter/jobs', label: 'Manage Jobs', icon: Briefcase, color: 'text-blue-500' },
    { href: '/recruiter/applications', label: 'Candidates & Applications', icon: Users, color: 'text-indigo-500' },
  ];

  return (
    <div className="flex min-h-screen bg-[#111111] text-white">
      {/* Sidebar Panel */}
      <aside className="w-64 bg-[#0D0D0D] text-gray-300 hidden md:flex flex-col border-r border-white/5">
        {/* Brand */}
        <div className="h-18 px-6 flex items-center gap-2 border-b border-white/5 shrink-0">
          <span className="w-7 h-7 rounded bg-[#F4B400] flex items-center justify-center text-black font-extrabold text-sm">
            R
          </span>
          <span className="font-bold text-white tracking-tight">
            HireWave <span className="text-[#F4B400] font-extrabold text-xs">RECRUITER</span>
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
            <span className="w-6 h-6 rounded bg-[#F4B400] flex items-center justify-center text-black font-extrabold text-xs">
              R
            </span>
            <span className="font-bold text-white text-sm">HireWave</span>
          </div>

          <div className="hidden sm:block text-sm text-gray-400 font-semibold">
            Organization: <span className="text-white">GlobalTech Solutions</span>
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
              <span className="hidden sm:block text-xs font-semibold text-gray-300">Hiring Admin</span>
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
