"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { IApplication, IJob } from "@/types";
import { Search, MapPin, Briefcase, DollarSign, Eye, Bookmark, Check } from "lucide-react";

export default function CandidateDashboard() {
  const stats = [
    {
      title: "Jobs Applied",
      value: "—",
      change: "Recent activity shown below",
      color: "bg-[#F4B400]",
    },
    {
      title: "Interviews Booked",
      value: "—",
      change: "Keep your calendar ready",
      color: "bg-emerald-500",
    },
    {
      title: "Active Offers",
      value: "—",
      change: "Check your offers tab",
      color: "bg-blue-500",
    },
    {
      title: "Profile Views",
      value: "—",
      change: "+45 last 30 days",
      color: "bg-[#F4B400]",
    },
  ];

  const [applications, setApplications] = useState<IApplication[]>([]);
  const [allJobs, setAllJobs] = useState<IJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [applyingId, setApplyingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);
  const [user, setUser] = useState<any | null>(null);

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const [appsRes, jobsRes, savedRes, userRes] = await Promise.all([
          fetch("/api/applications"),
          fetch("/api/jobs"),
          fetch("/api/saved"),
          fetch("/api/users/me"),
        ]);

        const appsJson = await appsRes.json();
        const jobsJson = await jobsRes.json();
        const savedJson = await savedRes.json();
        const userJson = await userRes.json();

        if (!mounted) return;

        if (appsJson && appsJson.success)
          setApplications(Array.isArray(appsJson.data) ? appsJson.data : []);
        if (jobsJson && jobsJson.success) {
          // Only show approved jobs
          const jobsArr = Array.isArray(jobsJson.data) ? jobsJson.data : [];
          setAllJobs(jobsArr.filter((j: any) => j.status === "approved"));
        }
        if (savedJson && savedJson.success) {
          const arr = Array.isArray(savedJson.data) ? savedJson.data : [];
          setSavedJobIds(
            arr.map(
              (it: any) =>
                it.jobId?._id || it.jobId?.id || it.jobId || it._id || it.id,
            ),
          );
        }
        if (userJson && userJson.success) {
          setUser(userJson.data);
        }
      } catch (err: any) {
        console.error("Failed to fetch candidate data:", err);
        setMessage("Failed to load your dashboard. Try refreshing.");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  async function applyToJob(job: any) {
    const jobId =
      typeof job._id === "string" ? job._id : job.id || job.jobId || job._id;
    if (!jobId) {
      setMessage("Unable to determine job id for application.");
      return;
    }

    setApplyingId(jobId);
    setMessage(null);
    try {
      const resume =
        user?.candidateProfile?.resumeUrl ||
        job.candidateProfile?.resumeUrl ||
        job.resumeUrl ||
        "https://example.com/resume.pdf";
      const payload = {
        jobId,
        resumeUrl: resume,
        coverLetter: `Hi — I'm excited about the ${job.title || job.role || "opportunity"} at ${job.company || ""}.`,
      };

      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!json || !json.success) {
        setMessage(
          json?.error || json?.message || "Failed to submit application.",
        );
        return;
      }
      if (json.data) setApplications((prev) => [json.data, ...prev]);
      setMessage("Application submitted successfully.");
    } catch (err: any) {
      console.error("Apply error:", err);
      setMessage("An unexpected error occurred while applying.");
    } finally {
      setApplyingId(null);
    }
  }

  async function toggleSave(job: any) {
    const id = job._id || job.id;
    if (!id) return;
    try {
      if (savedJobIds.includes(id)) {
        await fetch(`/api/saved?jobId=${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
        setSavedJobIds((prev) => prev.filter((x) => x !== id));
      } else {
        await fetch("/api/saved", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ jobId: id }),
        });
        setSavedJobIds((prev) => [id, ...prev]);
      }
    } catch (err) {
      console.error("Save job failed", err);
    }
  }

  // Live client-side job filtering logic
  const filteredJobs = allJobs.filter((job) => {
    const title = job.title || "";
    const company = job.company || "";
    const desc = job.description || "";
    const loc = job.location || "";
    const type = job.type || "";

    const matchesSearch =
      title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      desc.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesLocation =
      !locationFilter || loc.toLowerCase().includes(locationFilter.toLowerCase());

    const matchesType =
      typeFilter === "all" || type.toLowerCase() === typeFilter.toLowerCase();

    return matchesSearch && matchesLocation && matchesType;
  });

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } },
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness: 260, damping: 25 },
    },
  } as any;

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto text-white">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Welcome Back, Candidate!
        </h1>
        <p className="text-gray-400 mt-1">
          Search new postings, review your active application pipelines, or update your resume.
        </p>
      </div>

      {message && (
        <div className="text-sm text-yellow-300 bg-white/5 p-3 rounded">
          {message}
        </div>
      )}

      {/* Stats Cards */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {stats.map((s, idx) => (
          <motion.div
            key={idx}
            variants={itemVariants}
            whileHover={{ scale: 1.03, y: -2 }}
            className="bg-[#1A1A1A] p-6 rounded-3xl border border-white/5 shadow-md flex flex-col justify-between"
          >
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase tracking-wider">
                {s.title}
              </span>
              <span className="block text-3xl font-bold text-white mt-2">
                {s.value}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-4 text-xs font-semibold text-gray-400">
              <span className={`w-2 h-2 rounded-full ${s.color}`} />
              {s.change}
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Search and Filters Section */}
      <div className="bg-[#1A1A1A] p-6 rounded-3xl border border-white/5 space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Search className="w-5 h-5 text-[#F4B400]" /> Search Active Postings
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center gap-2 bg-[#111111] px-3.5 py-2.5 rounded-xl border border-white/10">
            <Search className="w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="Search title, role, company..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-0 outline-none text-sm text-white placeholder-gray-500 w-full"
            />
          </div>
          <div className="flex items-center gap-2 bg-[#111111] px-3.5 py-2.5 rounded-xl border border-white/10">
            <MapPin className="w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="Filter by location..."
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="bg-transparent border-0 outline-none text-sm text-white placeholder-gray-500 w-full"
            />
          </div>
          <div className="flex items-center gap-2 bg-[#111111] px-3.5 py-2.5 rounded-xl border border-white/10">
            <Briefcase className="w-4 h-4 text-gray-500" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="bg-transparent border-0 outline-none text-sm text-white w-full cursor-pointer [&>option]:bg-[#111111]"
            >
              <option value="all">All Job Types</option>
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Applications pipeline */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="bg-[#1A1A1A] p-6 rounded-3xl border border-white/5">
            <h3 className="font-bold text-lg mb-4 text-white">
              Active Job Applications
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-white/5 text-gray-500 font-semibold">
                    <th className="pb-3">Role &amp; Company</th>
                    <th className="pb-3">Stage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {loading ? (
                    <tr>
                      <td colSpan={2} className="py-8 text-center text-gray-400">
                        Loading your applications…
                      </td>
                    </tr>
                  ) : applications.length === 0 ? (
                    <tr>
                      <td colSpan={2} className="py-8 text-center text-gray-400">
                        No applications yet.
                      </td>
                    </tr>
                  ) : (
                    applications.map((app: any) => {
                      const job =
                        app.jobId && typeof app.jobId === "object"
                          ? app.jobId
                          : {
                              title: app.title || app.role || "Unknown",
                              company: app.company || "",
                            };
                      const status = app.status || "applied";
                      return (
                        <tr key={app._id || app.id} className="hover:bg-white/5 transition-colors">
                          <td className="py-3">
                            <span className="block font-semibold text-white text-sm">
                              {job.title}
                            </span>
                            <span className="block text-xs text-gray-400">
                              {job.company}
                            </span>
                          </td>
                          <td className="py-3">
                            <span
                              className={`inline-flex px-2 py-0.5 rounded text-[9px] uppercase font-bold ${
                                status === "offered"
                                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                  : status === "interviewing"
                                    ? "bg-[#F4B400]/10 text-[#F4B400] border border-[#F4B400]/20"
                                    : status === "reviewing" || status === "forwarded"
                                      ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                                      : "bg-white/10 text-gray-300"
                              }`}
                            >
                              {status === "forwarded" ? "Applied" : status}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Jobs Search Results */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="bg-[#1A1A1A] p-6 rounded-3xl border border-white/5">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-white">
                Available Positions ({filteredJobs.length})
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredJobs.map((rec: any) => (
                <div
                  key={rec._id || rec.id}
                  className="p-5 rounded-2xl bg-[#111111] border border-white/5 hover:border-amber-500/20 hover:shadow-md transition-all flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="font-bold text-base text-white leading-tight hover:text-[#F4B400] cursor-pointer">
                        {rec.title || rec.role}
                      </span>
                    </div>
                    <span className="block text-xs text-gray-400 mt-1">{rec.company}</span>
                    <span className="block text-xs text-gray-500 mt-1 line-clamp-2">
                      {rec.description}
                    </span>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold text-gray-400 border-t border-white/5 pt-2 mt-1">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-gray-500" /> {rec.location || "Remote"}
                      </span>
                      <span>&bull;</span>
                      <span className="text-emerald-400 font-bold">
                        {rec.type || "Full-time"}
                      </span>
                    </div>

                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => applyToJob(rec)}
                        disabled={!!applyingId}
                        className="flex-1 py-2 rounded-full bg-[#F4B400] hover:bg-[#FFC72C] text-black font-bold text-xs shadow-sm transition-all hover:scale-[1.03] disabled:opacity-60 cursor-pointer"
                      >
                        {applyingId === (rec._id || rec.id) ? "Applying…" : "Apply Now"}
                      </button>
                      <button
                        onClick={() => toggleSave(rec)}
                        className={`py-2 px-3 rounded-full border border-white/10 text-xs cursor-pointer transition-all ${
                          savedJobIds.includes(rec._id || rec.id)
                            ? "bg-[#F4B400]/10 text-[#F4B400]"
                            : "text-gray-400 hover:text-white"
                        }`}
                      >
                        {savedJobIds.includes(rec._id || rec.id) ? "Saved" : "Save"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {filteredJobs.length === 0 && (
                <div className="col-span-2 py-12 text-center text-gray-400">
                  No job postings match your current parameters.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
