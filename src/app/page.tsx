"use client";

import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import { motion } from "framer-motion";
import {
  Search,
  MapPin,
  Compass,
  Briefcase,
  ShieldAlert,
  ArrowRight,
  TrendingUp,
} from "lucide-react";

export default function Home() {
  const featuredJobs = [
    {
      id: "1",
      title: "Senior Full Stack Engineer",
      company: "TechFlow Solutions",
      location: "San Francisco, CA",
      type: "Full-time",
      isRemote: true,
      salary: "$140k - $180k",
      tags: ["Next.js", "React", "TypeScript", "MongoDB"],
      logoColor: "from-amber-500 to-yellow-600",
    },
    {
      id: "2",
      title: "Lead Product Designer",
      company: "Aura Interactive",
      location: "New York, NY",
      type: "Contract",
      isRemote: true,
      salary: "$90 - $120 / hr",
      tags: ["Figma", "UI/UX", "Design Systems", "Prototyping"],
      logoColor: "from-yellow-400 to-amber-600",
    },
    {
      id: "3",
      title: "Data Platform Architect",
      company: "StellarData Inc",
      location: "Austin, TX",
      type: "Full-time",
      isRemote: false,
      salary: "$160k - $210k",
      tags: ["PostgreSQL", "Go", "Kubernetes", "AWS"],
      logoColor: "from-amber-600 to-yellow-500",
    },
  ];

  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden bg-[#111111] text-white">
      {/* Dynamic Background Accents */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-amber-500/5 blur-[120px] animate-pulse-slow pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] rounded-full bg-yellow-500/5 blur-[120px] pointer-events-none" />

      {/* Navigation Header */}
      <header className="sticky top-0 z-50 glass backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-[#F4B400] flex items-center justify-center text-black font-extrabold text-lg shadow-md shadow-amber-500/30">
              H
            </span>
            <span className="font-bold text-xl tracking-tight text-white">
              Hire<span className="gradient-text font-extrabold">Wave</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-400">
            <Link href="/" className="text-white font-semibold relative py-1">
              Find Jobs
              <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#F4B400] rounded" />
            </Link>
            <Link
              href="/"
              className="hover:text-[#F4B400] transition-colors py-1"
            >
              Companies
            </Link>
            <Link
              href="/admin"
              className="hover:text-[#F4B400] transition-colors py-1"
            >
              Admin Portal
            </Link>
            <Link
              href="/recruiter"
              className="hover:text-[#F4B400] transition-colors py-1"
            >
              Post a Job
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-4">
              <ThemeToggle />
            </div>
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-semibold hover:text-[#F4B400] transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="gradient-bg text-black px-5 py-2.5 rounded-full text-sm font-semibold hover:brightness-110 shadow-md shadow-amber-500/10 transition-all hover:scale-[1.03]"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-12 md:py-24 flex flex-col justify-center">
        <div className="max-w-3xl mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 mb-6">
            <span className="w-2 h-2 rounded-full bg-[#F4B400] animate-pulse" />
            <span className="text-xs font-semibold text-amber-400">
              Over 2,400 new tech jobs listed today
            </span>
          </div>

          <h1 className="text-5xl md:text-6xl font-bold leading-tight tracking-tight text-white mb-6">
            Find the next{" "}
            <span className="gradient-text font-extrabold">milestone</span> in
            your tech career.
          </h1>
          <p className="text-lg md:text-xl text-gray-400 mb-8 leading-relaxed">
            HireWave bridges the gap between ambitious professionals and top
            tier technology organizations. Seamless role-based controls,
            real-time messaging, and application tracking.
          </p>

          {/* Search Bar - Large Hero Search Bar with Pill shape & focus animations */}
          <div className="bg-[#1A1A1A] p-2.5 rounded-full flex flex-col md:flex-row gap-2 shadow-2xl max-w-2xl border border-white/10 hover:border-amber-500/30 transition-all">
            <div className="flex-1 flex items-center px-4 py-2 border-b md:border-b-0 md:border-r border-white/5 gap-2">
              <Search className="w-5 h-5 text-gray-500" />
              <input
                type="text"
                placeholder="Job title, keywords, or skills..."
                className="bg-transparent border-0 outline-none w-full text-sm text-white placeholder-gray-500"
              />
            </div>
            <div className="flex flex-1 items-center px-4 py-2 gap-2">
              <MapPin className="w-5 h-5 text-gray-500" />
              <input
                type="text"
                placeholder="City, state, or Remote..."
                className="bg-transparent border-0 outline-none w-full text-sm text-white placeholder-gray-500"
              />
            </div>
            <button className="gradient-bg text-black font-semibold text-sm px-8 py-3.5 rounded-full hover:brightness-110 shadow-lg shadow-amber-500/10 transition-all flex items-center justify-center gap-2">
              Search
            </button>
          </div>
        </div>

        {/* User Role Quick Gateways */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
          <motion.div
            whileHover={{ scale: 1.02, y: -4 }}
            className="bg-[#1A1A1A] p-8 rounded-3xl border border-white/5 hover:border-amber-500/20 transition-all group flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-[#F4B400] mb-6 group-hover:scale-110 transition-transform">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-xl mb-2 text-white">
                Candidate Hub
              </h3>
              <p className="text-gray-400 text-sm leading-relaxed mb-6">
                Discover jobs tailored to your skills, upload resumes, track
                real-time applications status, and message recruiters.
              </p>
            </div>
            <Link
              href="/candidate"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#F4B400] hover:text-[#FFC72C]"
            >
              Explore Candidate Portal
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.02, y: -4 }}
            className="bg-[#1A1A1A] p-8 rounded-3xl border border-white/5 hover:border-amber-500/20 transition-all group flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-[#F4B400] mb-6 group-hover:scale-110 transition-transform">
                <Briefcase className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-xl mb-2 text-white">
                Recruiter Suite
              </h3>
              <p className="text-gray-400 text-sm leading-relaxed mb-6">
                Publish listings, evaluate profiles, communicate instantly with
                applicants, and manage recruitment lifecycles.
              </p>
            </div>
            <Link
              href="/recruiter"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#F4B400] hover:text-[#FFC72C]"
            >
              Access Hiring Suite
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.02, y: -4 }}
            className="bg-[#1A1A1A] p-8 rounded-3xl border border-white/5 hover:border-amber-500/20 transition-all group flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-[#F4B400] mb-6 group-hover:scale-110 transition-transform">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-xl mb-2 text-white">
                Admin Console
              </h3>
              <p className="text-gray-400 text-sm leading-relaxed mb-6">
                Audit system health, moderate jobs and applications, manage role
                permissions, and view key operational metrics.
              </p>
            </div>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#F4B400] hover:text-[#FFC72C]"
            >
              Open Dashboard Console
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </section>

        {/* Featured Job Postings */}
        <section className="mb-20">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-white">
                Featured Job Openings
              </h2>
              <p className="text-gray-400 mt-1">
                Hand-picked premium roles updated today
              </p>
            </div>
            <button className="text-sm font-semibold text-[#F4B400] hover:underline">
              View All Jobs &rarr;
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {featuredJobs.map((job) => (
              <motion.div
                key={job.id}
                whileHover={{
                  scale: 1.01,
                  borderColor: "rgba(244, 180, 0, 0.25)",
                }}
                className="bg-[#1A1A1A] p-6 rounded-3xl border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-2xl hover:shadow-amber-500/5 transition-all"
              >
                <div className="flex gap-4 items-start">
                  <div
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${job.logoColor} shrink-0 flex items-center justify-center text-black font-black text-lg`}
                  >
                    {job.company.substring(0, 1)}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-white hover:text-[#F4B400] transition-colors cursor-pointer">
                      {job.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-400 mt-1">
                      <span className="font-semibold text-gray-200">
                        {job.company}
                      </span>
                      <span>&bull;</span>
                      <span>{job.location}</span>
                      {job.isRemote && (
                        <>
                          <span>&bull;</span>
                          <span className="text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded text-xs">
                            Remote
                          </span>
                        </>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2 mt-4">
                      {job.tags.map((tag) => (
                        <span
                          key={tag}
                          className="bg-white/5 text-gray-400 text-xs px-3 py-1 rounded-md font-medium"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-6 border-t md:border-t-0 pt-4 md:pt-0 border-white/5">
                  <div className="text-left md:text-right">
                    <span className="block text-lg font-bold text-white">
                      {job.salary}
                    </span>
                    <span className="text-xs text-gray-500">{job.type}</span>
                  </div>
                  <button className="bg-white/10 hover:bg-[#F4B400] hover:text-black text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-all hover:scale-105">
                    Apply Now
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Stats Grid */}
        <section className="bg-[#1A1A1A] border border-white/5 rounded-3xl p-10 grid grid-cols-1 sm:grid-cols-3 gap-8 text-center mb-12">
          <div>
            <span className="block text-4xl md:text-5xl font-extrabold text-[#F4B400] tracking-tight">
              12,500+
            </span>
            <span className="block text-sm text-gray-400 font-semibold mt-2">
              Active Technical Roles
            </span>
          </div>
          <div>
            <span className="block text-4xl md:text-5xl font-extrabold text-amber-500 tracking-tight">
              920+
            </span>
            <span className="block text-sm text-gray-400 font-semibold mt-2">
              Vetted Hiring Companies
            </span>
          </div>
          <div>
            <span className="block text-4xl md:text-5xl font-extrabold text-yellow-400 tracking-tight">
              45,000+
            </span>
            <span className="block text-sm text-gray-400 font-semibold mt-2">
              Candidates Placed
            </span>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-[#0D0D0D] text-gray-500 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded bg-[#F4B400] flex items-center justify-center text-black font-extrabold text-sm">
              H
            </span>
            <span className="font-bold text-white text-base">HireWave</span>
          </div>
          <p className="text-sm">
            &copy; {new Date().getFullYear()} HireWave. Designed with premium
            aesthetics for optimal developer recruitment.
          </p>
          <div className="flex gap-6 text-sm">
            <Link href="/" className="hover:text-white transition-colors">
              Privacy
            </Link>
            <Link href="/" className="hover:text-white transition-colors">
              Terms
            </Link>
            <Link href="/" className="hover:text-white transition-colors">
              Support
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
