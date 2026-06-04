"use client";

import { useState, useEffect } from "react";
import {
  Search,
  CheckCircle,
  XCircle,
  FileText,
  User,
  Mail,
  Briefcase,
} from "lucide-react";

export default function CandidatesApplications() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "forwarded" | "accepted" | "rejected"
  >("all");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchApplications = async () => {
    try {
      const res = await fetch("/api/applications");
      const data = await res.json();
      if (res.ok) {
        setApplications(data.data);
      }
    } catch (err) {
      console.error("Error fetching applications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleDecision = async (
    appId: string,
    decision: "accept" | "reject",
  ) => {
    setActionLoading(`${appId}-${decision}`);
    try {
      const res = await fetch(
        `/api/recruiter/applications/${appId}/${decision}`,
        {
          method: "PATCH",
        },
      );
      if (res.ok) {
        setApplications((prev) =>
          prev.map((app) =>
            app._id === appId
              ? {
                  ...app,
                  status: decision === "accept" ? "accepted" : "rejected",
                }
              : app,
          ),
        );
      }
    } catch (err) {
      console.error(`Error performing ${decision}:`, err);
    } finally {
      setActionLoading(null);
    }
  };

  const filteredApps = applications.filter((app) => {
    const jobTitle = app.jobId?.title || "";
    const candidateName = app.candidateId?.name || "";
    const candidateEmail = app.candidateId?.email || "";
    const matchesSearch =
      jobTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      candidateName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      candidateEmail.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const exportCSV = () => {
    const rows = filteredApps.map((a) => ({
      id: a._id,
      candidate: a.candidateId?.name || "",
      email: a.candidateId?.email || "",
      job: a.jobId?.title || "",
      company: a.jobId?.company || "",
      status: a.status,
      submittedAt: a.createdAt,
    }));
    if (rows.length === 0) return alert("No applications to export");
    const header = Object.keys(rows[0]).join(",");
    const csv = [
      header,
      ...rows.map((r) =>
        Object.values(r)
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(","),
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `applications_export_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto text-white">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Candidates &amp; Applications
        </h1>
        <p className="text-gray-400 mt-1">
          Review forwarded candidate profile applications, read cover letters,
          and make decisions.
        </p>
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={exportCSV}
          className="py-2 px-3 rounded-md bg-[#F4B400] text-black font-semibold text-sm"
        >
          Export CSV
        </button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-[#1A1A1A] p-4 rounded-2xl border border-white/5">
        <div className="flex items-center gap-2 bg-[#111111] px-3.5 py-2 rounded-xl border border-white/10 w-full md:w-80">
          <Search className="w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search candidate name, role..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-0 outline-none text-sm text-white placeholder-gray-500 w-full"
          />
        </div>

        <div className="flex gap-1 bg-[#111111] p-1 rounded-xl w-full md:w-auto overflow-x-auto">
          {(["all", "forwarded", "accepted", "rejected"] as const).map(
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
                {status === "forwarded" ? "Awaiting Review" : status}
              </button>
            ),
          )}
        </div>
      </div>

      {/* Applications list */}
      {loading ? (
        <div className="py-20 text-center text-sm text-gray-400 bg-[#1A1A1A] rounded-3xl border border-white/5">
          Loading candidate submissions...
        </div>
      ) : filteredApps.length === 0 ? (
        <div className="py-20 text-center text-sm text-gray-400 bg-[#1A1A1A] rounded-3xl border border-white/5">
          No candidates found matching parameters.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredApps.map((app) => (
            <div
              key={app._id}
              className="bg-[#1A1A1A] border border-white/5 hover:border-white/10 p-6 rounded-3xl transition-all flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6"
            >
              <div className="flex-1 w-full">
                <div className="flex items-center gap-3">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${
                      app.status === "forwarded"
                        ? "bg-blue-500/10 text-blue-400 border border-blue-500/20 animate-pulse"
                        : app.status === "accepted"
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                    }`}
                  >
                    {app.status === "forwarded"
                      ? "Awaiting Decision"
                      : app.status}
                  </span>
                  <span className="text-xs text-gray-500">
                    Submitted {new Date(app.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="mt-3">
                  <h3 className="text-xl font-bold text-white">
                    {app.jobId?.title || "Unknown Role"}
                  </h3>
                  <span className="block text-sm font-semibold text-gray-400 mt-0.5">
                    {app.jobId?.company || "Unknown Company"}
                  </span>
                </div>

                {/* Candidate details panel */}
                <div className="mt-4 p-4 rounded-2xl bg-[#111111]/30 border border-white/5 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
                  <div>
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-white">
                      <User className="w-4 h-4 text-emerald-400" />{" "}
                      {app.candidateId?.name}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-1">
                      <Mail className="w-3.5 h-3.5 text-gray-500" />{" "}
                      {app.candidateId?.email}
                    </div>
                  </div>

                  {app.resumeUrl && (
                    <a
                      href={app.resumeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="py-1.5 px-3 rounded-lg text-xs font-semibold bg-white/5 hover:bg-white/10 text-white flex items-center gap-1 border border-white/10 transition-all self-start md:self-auto"
                    >
                      <FileText className="w-3.5 h-3.5 text-gray-400" /> View
                      Resume
                    </a>
                  )}
                </div>

                {app.coverLetter && (
                  <div className="mt-3 text-xs text-gray-400 bg-[#111111]/10 p-3 rounded-xl border border-white/5 italic">
                    &ldquo;{app.coverLetter}&rdquo;
                  </div>
                )}
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={async () => {
                      try {
                        const res = await fetch("/api/conversations", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            participantId: app.candidateId?._id,
                          }),
                        });
                        const json = await res.json();
                        const convoId = json?.data?._id || json?.data?.id;
                        if (convoId)
                          window.location.href = `/recruiter/messages?convo=${convoId}`;
                      } catch (err) {
                        console.error("Failed to open conversation", err);
                      }
                    }}
                    className="py-1 px-3 rounded bg-[#F4B400] text-black font-semibold text-sm"
                  >
                    Message Candidate
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-row lg:flex-col gap-2 shrink-0 w-full lg:w-auto">
                {app.status === "forwarded" ? (
                  <>
                    <button
                      disabled={actionLoading !== null}
                      onClick={() => handleDecision(app._id, "accept")}
                      className="flex-1 lg:w-36 py-2 px-4 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      {actionLoading === `${app._id}-accept`
                        ? "Accepting..."
                        : "Accept"}
                    </button>
                    <button
                      disabled={actionLoading !== null}
                      onClick={() => handleDecision(app._id, "reject")}
                      className="flex-1 lg:w-36 py-2 px-4 rounded-xl text-xs font-bold border border-rose-500/30 hover:bg-rose-500/10 text-rose-400 flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      {actionLoading === `${app._id}-reject`
                        ? "Rejecting..."
                        : "Reject"}
                    </button>
                  </>
                ) : (
                  <span className="text-xs font-semibold text-gray-500 border border-white/5 px-3 py-2 rounded-xl text-center w-full lg:w-36">
                    Decision Logged
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
