'use client';

import Link from 'next/link';
import { Compass, Briefcase, User, MessageSquare, Bookmark, LogOut, ChevronRight } from 'lucide-react';

export default function CandidateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (err) {
      console.error('Error during logout:', err);
    }
    document.cookie = 'user-role=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT';
    window.location.href = '/login';
  };

  return (
    <div className="flex min-h-screen bg-[#111111] text-white">
      {/* Sidebar Panel */}
      <aside className="w-64 bg-[#0D0D0D] text-gray-300 hidden md:flex flex-col border-r border-white/5">
        {/* Brand */}
        <div className="h-18 px-6 flex items-center gap-2 border-b border-white/5 shrink-0">
          <span className="w-7 h-7 rounded bg-[#F4B400] flex items-center justify-center text-black font-extrabold text-sm">
            C
          </span>
          <span className="font-bold text-white tracking-tight">
            HireWave <span className="text-[#F4B400] font-extrabold text-xs">CANDIDATE</span>
          </span>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 px-4 py-6 flex flex-col gap-1.5 text-sm font-medium">
          <Link
            href="/candidate"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white/5 text-white transition-all border border-white/5"
          >
            <Compass className="w-5 h-5 text-[#F4B400]" />
            Explore Jobs
          </Link>
          <a
            href="#"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-white/5 hover:text-white transition-all text-gray-400"
          >
            <Briefcase className="w-5 h-5 text-gray-500" />
            My Applications
          </a>
          <a
            href="#"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-white/5 hover:text-white transition-all text-gray-400"
          >
            <User className="w-5 h-5 text-gray-500" />
            My Profile (CV)
          </a>
          <a
            href="#"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-white/5 hover:text-white transition-all text-gray-400"
          >
            <MessageSquare className="w-5 h-5 text-gray-500" />
            Messages Room
          </a>
          <a
            href="#"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-white/5 hover:text-white transition-all text-gray-400"
          >
            <Bookmark className="w-5 h-5 text-gray-500" />
            Saved Postings
          </a>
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
              C
            </span>
            <span className="font-bold text-white text-sm">HireWave</span>
          </div>

          {/* Profile Completeness bar */}
          <div className="hidden sm:flex items-center gap-3">
            <span className="text-xs font-semibold text-gray-400">Profile Completeness:</span>
            <div className="w-36 h-2 bg-white/5 rounded-full overflow-hidden border border-white/10">
              <div className="bg-[#F4B400] h-full w-[85%]" />
            </div>
            <span className="text-xs font-bold text-[#F4B400]">85%</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center text-[#F4B400] font-bold text-xs">
                CD
              </div>
              <span className="hidden sm:block text-xs font-semibold text-gray-300">Candidate Member</span>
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
