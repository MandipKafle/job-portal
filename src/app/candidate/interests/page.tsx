"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Search, MapPin, Briefcase, Sparkles, AlertCircle } from "lucide-react";
import Link from "next/link";

export default function CandidateInterestsPage() {
  const [profile, setProfile] = useState<any>(null);
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [applyingId, setApplyingId] = useState<string | null>(null);
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const [userRes, jobsRes, savedRes] = await Promise.all([
          fetch("/api/users/me"),
          fetch("/api/jobs"),
          fetch("/api/saved"),
        ]);

        const userJson = await userRes.json();
        const jobsJson = await jobsRes.json();
        const savedJson = await savedRes.json();

        if (!mounted) return;

        if (userJson && userJson.success) {
          setProfile(userJson.data);
        }
        if (jobsJson && jobsJson.success) {
          const jobsArr = Array.isArray(jobsJson.data) ? jobsJson.data : [];
          setJobs(jobsArr.filter((j: any) => j.status === "approved"));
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
      } catch (err) {
        console.error("Matchmaking load error:", err);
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
    const jobId = job._id || job.id;
    if (!jobId) return;
    setApplyingId(jobId);
    setMessage(null);
    try {
      const resume = profile?.candidateProfile?.resumeUrl || "https://example.com/resume.pdf";
      const payload = {
        jobId,
        resumeUrl: resume,
        coverLetter: `Hi — I'm highly interested in the ${job.title} role as it closely aligns with my professional interests and skills.`,
      };

      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!json || !json.success) {
        setMessage(json?.error || "Failed to submit application.");
        return;
      }
      setMessage(`Application to "${job.title}" submitted successfully!`);
    } catch (err) {
      console.error(err);
      setMessage("An error occurred while submitting application.");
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

  // Compute Match Score list
  const userInterests = profile?.candidateProfile?.interests || [];
  const userSkills = profile?.candidateProfile?.skills || [];
  const keywords = [...userInterests, ...userSkills].map((k) => k.toLowerCase().trim()).filter(Boolean);

  const matchedJobs = jobs
    .map((job) => {
      let score = 50; // Default match score
      let matchCount = 0;

      if (keywords.length > 0) {
        const title = (job.title || "").toLowerCase();
        const desc = (job.description || "").toLowerCase();
        const company = (job.company || "").toLowerCase();

        keywords.forEach((kw) => {
          if (title.includes(kw)) matchCount += 3;
          if (desc.includes(kw)) matchCount += 1;
          if (company.includes(kw)) matchCount += 1;
        });

        // Compute percentage score
        score = Math.min(99, Math.max(40, Math.floor(40 + (matchCount / (keywords.length * 3.5)) * 59)));
      }

      return { ...job, matchScore: score };
    })
    .sort((a, b) => b.matchScore - a.matchScore);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.05 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    show: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 200, damping: 20 } },
  } as any;

  return (
    <div className="max-w-6xl mx-auto text-white space-y-6">
      <div className="flex justify-between items-start flex-col sm:flex-row gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight flex items-center gap-2">
            <Sparkles className="w-7 h-7 text-[#F4B400] animate-pulse" /> Jobs For Me
          </h2>
          <p className="text-gray-400 mt-1 text-sm">
            Dynamically scored vacancies matching your profile interests and professional skills.
          </p>
        </div>
        <Link
          href="/candidate/profile"
          className="py-2 px-4 rounded-xl border border-[#F4B400]/30 hover:border-[#F4B400] text-sm text-[#F4B400] font-semibold transition-all hover:bg-[#F4B400]/5"
        >
          Refine My Interests &amp; Skills
        </Link>
      </div>

      {message && (
        <div className="text-sm font-semibold text-yellow-300 bg-white/5 p-4 rounded-xl border border-white/5">
          {message}
        </div>
      )}

      {/* Profile check banner */}
      {keywords.length === 0 && !loading && (
        <div className="bg-[#FFAA00]/10 border border-[#FFAA00]/20 p-5 rounded-3xl flex gap-3 text-sm text-amber-200">
          <AlertCircle className="w-5 h-5 shrink-0 text-[#FFAA00]" />
          <div>
            <span className="font-bold">Interests profile is empty!</span> Define your skills and career interests in{" "}
            <Link href="/candidate/profile" className="underline font-bold text-white hover:text-[#F4B400]">
              My Profile (CV)
            </Link>{" "}
            to unlock highly accurate matching score computations.
          </div>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-sm text-gray-400 bg-[#1A1A1A] rounded-3xl border border-white/5">
          Performing matchmaking matrix operations...
        </div>
      ) : matchedJobs.length === 0 ? (
        <div className="py-20 text-center text-sm text-gray-400 bg-[#1A1A1A] rounded-3xl border border-white/5">
          No live positions are currently matching.
        </div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {matchedJobs.map((job) => {
            const isHighFit = job.matchScore >= 80;
            return (
              <motion.div
                key={job._id || job.id}
                variants={itemVariants}
                className="bg-[#1A1A1A] border border-white/5 hover:border-white/10 p-6 rounded-3xl flex flex-col justify-between gap-4 transition-all relative overflow-hidden group shadow-lg"
              >
                {/* Visual glow indicator for high fit */}
                {isHighFit && (
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#F4B400]/5 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none group-hover:bg-[#F4B400]/10 transition-all duration-500" />
                )}

                <div>
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <span className="font-bold text-lg text-white group-hover:text-[#F4B400] transition-colors line-clamp-1">
                      {job.title}
                    </span>
                    <span
                      className={`shrink-0 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        isHighFit
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                      }`}
                    >
                      {job.matchScore}% Match
                    </span>
                  </div>

                  <span className="block text-xs font-semibold text-gray-400">{job.company}</span>
                  <p className="text-xs text-gray-500 line-clamp-3 mt-3 leading-relaxed">
                    {job.description}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-white/5">
                  <div className="flex items-center gap-3 text-[11px] text-gray-400">
                    <span className="flex items-center gap-1 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-gray-500" /> {job.location || "Remote"}
                    </span>
                    <span>&bull;</span>
                    <span className="text-emerald-400 font-bold uppercase tracking-wider text-[10px]">
                      {job.type || "Full-time"}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => applyToJob(job)}
                      disabled={!!applyingId}
                      className="flex-1 py-2 px-4 rounded-xl bg-[#F4B400] hover:bg-[#FFC72C] text-black font-bold text-xs shadow-md transition-all hover:scale-[1.02] disabled:opacity-60 cursor-pointer"
                    >
                      {applyingId === (job._id || job.id) ? "Applying…" : "Apply Directly"}
                    </button>
                    <button
                      onClick={() => toggleSave(job)}
                      className={`py-2 px-3.5 rounded-xl border border-white/10 text-xs cursor-pointer transition-all ${
                        savedJobIds.includes(job._id || job.id)
                          ? "bg-[#F4B400]/10 text-[#F4B400]"
                          : "text-gray-400 hover:text-white"
                      }`}
                    >
                      {savedJobIds.includes(job._id || job.id) ? "Saved" : "Save"}
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
