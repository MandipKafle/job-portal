"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Search,
  CheckCircle,
  XCircle,
  Clock,
  MapPin,
  DollarSign,
} from "lucide-react";

export default function JobModeration() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "pending" | "approved" | "rejected"
  >("all");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchJobs = async () => {
    try {
      const res = await fetch("/api/jobs");
      const data = await res.json();
      if (res.ok) {
        setJobs(data.data);
      }
    } catch (err) {
      console.error("Error fetching jobs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const toggleSelect = (jobId: string) => {
    setSelected((prev) => ({ ...prev, [jobId]: !prev[jobId] }));
  };

  const bulkAction = async (action: "approve" | "reject") => {
    const ids = Object.entries(selected)
      .filter(([, v]) => v)
      .map(([k]) => k);
    if (ids.length === 0) return alert("No jobs selected");
    if (!confirm(`Are you sure you want to ${action} ${ids.length} job(s)?`))
      return;
    try {
      const res = await fetch("/api/admin/jobs/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ids }),
      });
      const json = await res.json();
      if (res.ok) {
        setJobs((prev) =>
          prev.map((j) =>
            ids.includes(j._id)
              ? { ...j, status: action === "approve" ? "approved" : "rejected" }
              : j,
          ),
        );
        const next: Record<string, boolean> = { ...selected };
        ids.forEach((id) => {
          next[id] = false;
        });
        setSelected(next);
      } else {
        console.error("Bulk action failed", json);
        alert(json?.error || "Bulk action failed");
      }
    } catch (e) {
      console.error("Bulk action error", e);
      alert("Bulk action failed due to network error");
    }
  };

  const handleModeration = async (
    jobId: string,
    action: "approve" | "reject",
  ) => {
    setActionLoading(`${jobId}-${action}`);
    try {
      const res = await fetch(`/api/admin/jobs/${jobId}/${action}`, {
        method: "PATCH",
      });
      if (res.ok) {
        setJobs((prev) =>
          prev.map((j) =>
            j._id === jobId
              ? { ...j, status: action === "approve" ? "approved" : "rejected" }
              : j,
          ),
        );
      }
    } catch (err) {
      console.error(`Error performing ${action}:`, err);
    } finally {
      setActionLoading(null);
    }
  };

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || job.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto text-white">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Job Moderation</h1>
        <p className="text-gray-400 mt-1">
          Review new recruiter job posts, approve to publish live, or reject
          compliance violations.
        </p>
      </div>

      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 mb-3 md:mb-0">
          <button
            onClick={() => bulkAction("approve")}
            className="px-3 py-1.5 bg-emerald-600 rounded text-sm font-semibold"
          >
            Bulk Approve
          </button>
          <button
            onClick={() => bulkAction("reject")}
            className="px-3 py-1.5 bg-rose-500 rounded text-sm font-semibold"
          >
            Bulk Reject
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-[#1A1A1A] p-4 rounded-2xl border border-white/5 w-full md:w-auto">
          <div className="flex items-center gap-2 bg-[#111111] px-3.5 py-2 rounded-xl border border-white/10 w-full md:w-80">
            <Search className="w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="Search jobs, company, location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-0 outline-none text-sm text-white placeholder-gray-500 w-full"
            />
          </div>

          <div className="flex gap-1 bg-[#111111] p-1 rounded-xl w-full md:w-auto">
            {(["all", "pending", "approved", "rejected"] as const).map(
              (status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-lg capitalize cursor-pointer transition-all ${
                    statusFilter === status
                      ? "bg-emerald-600 text-white"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  {status}
                </button>
              ),
            )}
          </div>
        </div>
      </div>

      {/* Job Postings list */}
      {loading ? (
        <div className="py-20 text-center text-sm text-gray-400 bg-[#1A1A1A] rounded-3xl border border-white/5">
          Loading job postings database...
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="py-20 text-center text-sm text-gray-400 bg-[#1A1A1A] rounded-3xl border border-white/5">
          No job postings found matching parameters.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredJobs.map((job) => (
            <div
              key={job._id}
              className="bg-[#1A1A1A] border border-white/5 hover:border-white/10 p-6 rounded-3xl transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
            >
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={!!selected[job._id]}
                  onChange={() => toggleSelect(job._id)}
                />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${
                      job.status === "approved"
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : job.status === "rejected"
                          ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                          : "bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse"
                    }`}
                  >
                    {job.status}
                  </span>
                  <span className="text-xs text-gray-500">
                    Posted on {new Date(job.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white mt-2">
                  {job.title}
                </h3>
                <span className="block text-sm font-semibold text-gray-400 mt-0.5">
                  {job.company}
                </span>

                <div className="flex flex-wrap items-center gap-4 mt-4 text-xs text-gray-400">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-gray-500" />{" "}
                    {job.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <DollarSign className="w-3.5 h-3.5 text-gray-500" />$
                    {(job.salaryMin / 1000).toFixed(0)}k - $
                    {(job.salaryMax / 1000).toFixed(0)}k
                  </span>
                </div>

                <div className="mt-4 text-xs text-gray-400 line-clamp-2 leading-relaxed bg-[#111111]/30 p-3 rounded-xl border border-white/5">
                  {job.description}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-row md:flex-col gap-2 shrink-0 w-full md:w-auto">
                {job.status !== "approved" && (
                  <button
                    disabled={actionLoading !== null}
                    onClick={() => handleModeration(job._id, "approve")}
                    className="flex-1 md:w-32 py-2 px-4 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    {actionLoading === `${job._id}-approve`
                      ? "Approving..."
                      : "Approve"}
                  </button>
                )}
                {job.status !== "rejected" && (
                  <button
                    disabled={actionLoading !== null}
                    onClick={() => handleModeration(job._id, "reject")}
                    className="flex-1 md:w-32 py-2 px-4 rounded-xl text-xs font-bold border border-rose-500/30 hover:bg-rose-500/10 text-rose-400 flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    {actionLoading === `${job._id}-reject`
                      ? "Rejecting..."
                      : "Reject"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
