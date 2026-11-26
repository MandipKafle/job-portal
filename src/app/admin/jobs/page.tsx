"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import StatusBadge from "@/components/ui/StatusBadge";
import Alert from "@/components/ui/Alert";
import EmptyState from "@/components/ui/EmptyState";
import { formatDate, formatSalary } from "@/lib/format";

type Job = {
  _id: string;
  title: string;
  company?: string;
  location?: string;
  description?: string;
  salaryMin?: number;
  salaryMax?: number;
  status?: string;
  createdAt?: string;
};

type Notice = { tone: "success" | "danger"; text: string };

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch("/api/jobs");
        const json = await res.json();
        if (!mounted) return;
        if (!res.ok || !json?.success) {
          throw new Error(json?.error || "Could not load jobs.");
        }
        setJobs(Array.isArray(json.data) ? json.data : []);
      } catch (err: unknown) {
        if (mounted) {
          setNotice({
            tone: "danger",
            text: err instanceof Error ? err.message : "Could not load jobs.",
          });
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const base = jobs.filter((job) => {
      const haystack = [job.title, job.company, job.location]
        .join(" ")
        .toLowerCase();
      const matchesSearch = !query || haystack.includes(query);
      const matchesStatus =
        statusFilter === "all" || job.status === statusFilter;
      return matchesSearch && matchesStatus;
    });

    const rank = (status?: string) =>
      status === "pending" ? 0 : status === "rejected" ? 1 : 2;
    return base.sort((a, b) => rank(a.status) - rank(b.status));
  }, [jobs, searchQuery, statusFilter]);

  const selectedIds = Object.entries(selected)
    .filter(([, value]) => value)
    .map(([id]) => id);

  const toggleSelect = (jobId: string) => {
    setSelected((prev) => ({ ...prev, [jobId]: !prev[jobId] }));
  };

  const handleModeration = async (
    jobId: string,
    action: "approve" | "reject",
  ) => {
    setActionLoading(`${jobId}-${action}`);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/jobs/${jobId}/${action}`, {
        method: "PATCH",
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || `Could not ${action} job.`);
      }
      setJobs((prev) =>
        prev.map((job) =>
          job._id === jobId
            ? { ...job, status: action === "approve" ? "approved" : "rejected" }
            : job,
        ),
      );
      setNotice({
        tone: "success",
        text: action === "approve" ? "Job approved." : "Job rejected.",
      });
    } catch (err: unknown) {
      setNotice({
        tone: "danger",
        text: err instanceof Error ? err.message : `Could not ${action} job.`,
      });
    } finally {
      setActionLoading(null);
    }
  };

  const bulkAction = async (action: "approve" | "reject") => {
    if (selectedIds.length === 0) return;
    if (
      !window.confirm(
        `${action === "approve" ? "Approve" : "Reject"} ${selectedIds.length} selected job(s)?`,
      )
    ) {
      return;
    }

    setActionLoading(`bulk-${action}`);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/jobs/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ids: selectedIds }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Bulk action failed.");
      }
      setJobs((prev) =>
        prev.map((job) =>
          selectedIds.includes(job._id)
            ? { ...job, status: action === "approve" ? "approved" : "rejected" }
            : job,
        ),
      );
      setSelected({});
      setNotice({
        tone: "success",
        text: `Bulk ${action} completed for ${selectedIds.length} job(s).`,
      });
    } catch (err: unknown) {
      setNotice({
        tone: "danger",
        text: err instanceof Error ? err.message : "Bulk action failed.",
      });
    } finally {
      setActionLoading(null);
    }
  };

  const pendingCount = jobs.filter((job) => job.status === "pending").length;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Admin / Jobs"
        title="Job moderation."
        description={
          loading
            ? "Loading postings."
            : `${pendingCount} pending review. Approve to publish, reject to keep off the board.`
        }
      />

      {notice ? <Alert tone={notice.tone}>{notice.text}</Alert> : null}

      <div className="flex flex-col gap-3 border-b border-border pb-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <label htmlFor="job-search" className="sr-only">
              Search jobs
            </label>
            <input
              id="job-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Title, company, or location"
              className="input pl-9"
            />
          </div>
          <div>
            <label htmlFor="job-status" className="sr-only">
              Filter by status
            </label>
            <select
              id="job-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="select sm:w-44"
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        {selectedIds.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              {selectedIds.length} selected
            </span>
            <button
              type="button"
              disabled={actionLoading !== null}
              onClick={() => bulkAction("approve")}
              className="btn btn-secondary btn-sm"
            >
              {actionLoading === "bulk-approve" ? "Approving…" : "Bulk approve"}
            </button>
            <button
              type="button"
              disabled={actionLoading !== null}
              onClick={() => bulkAction("reject")}
              className="btn btn-danger btn-sm"
            >
              {actionLoading === "bulk-reject" ? "Rejecting…" : "Bulk reject"}
            </button>
          </div>
        ) : null}
      </div>

      {loading ? (
        <p className="border-y border-border py-12 text-center text-[13px] text-muted">
          Loading jobs…
        </p>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No jobs found."
          description="Try adjusting your search or status filter."
        />
      ) : (
        <div className="panel overflow-x-auto">
          <table className="table min-w-[920px]">
            <thead>
              <tr>
                <th className="w-12">
                  <span className="sr-only">Select</span>
                </th>
                <th>Role</th>
                <th>Salary</th>
                <th>Posted</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((job) => (
                <tr key={job._id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={!!selected[job._id]}
                      onChange={() => toggleSelect(job._id)}
                      aria-label={`Select ${job.title}`}
                      className="h-4 w-4 accent-[var(--primary)]"
                    />
                  </td>
                  <td>
                    <span className="block font-medium text-foreground">
                      {job.title}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-muted">
                      {job.company || "Company"} · {job.location || "Location"}
                    </span>
                    {job.description ? (
                      <p className="mt-1 line-clamp-1 max-w-md text-[11px] text-muted">
                        {job.description}
                      </p>
                    ) : null}
                  </td>
                  <td className="num">{formatSalary(job)}</td>
                  <td className="num">{formatDate(job.createdAt)}</td>
                  <td>
                    <StatusBadge status={job.status} />
                  </td>
                  <td>
                    <div className="flex justify-end gap-2">
                      {job.status !== "approved" ? (
                        <button
                          type="button"
                          disabled={actionLoading !== null}
                          onClick={() => handleModeration(job._id, "approve")}
                          className="btn btn-secondary btn-sm"
                        >
                          {actionLoading === `${job._id}-approve`
                            ? "Approving…"
                            : "Approve"}
                        </button>
                      ) : null}
                      {job.status !== "rejected" ? (
                        <button
                          type="button"
                          disabled={actionLoading !== null}
                          onClick={() => handleModeration(job._id, "reject")}
                          className="btn btn-danger btn-sm"
                        >
                          {actionLoading === `${job._id}-reject`
                            ? "Rejecting…"
                            : "Reject"}
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
