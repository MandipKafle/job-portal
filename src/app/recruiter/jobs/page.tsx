"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Briefcase, PlusCircle, Search, Trash2 } from "lucide-react";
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
  salaryMin?: number;
  salaryMax?: number;
  status?: string;
  createdAt?: string;
};

type Notice = { tone: "success" | "danger"; text: string };

export default function ManageJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch("/api/jobs?own=true");
        const json = await res.json();
        if (!mounted) return;
        if (!res.ok || !json?.success) {
          throw new Error(json?.error || "Could not load job postings.");
        }
        setJobs(Array.isArray(json.data) ? json.data : []);
      } catch (err: unknown) {
        if (mounted) {
          setNotice({
            tone: "danger",
            text:
              err instanceof Error
                ? err.message
                : "Could not load job postings.",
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
    return jobs.filter((job) => {
      const haystack = [job.title, job.company, job.location]
        .join(" ")
        .toLowerCase();
      const matchesSearch = !query || haystack.includes(query);
      const matchesStatus =
        statusFilter === "all" || job.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [jobs, searchQuery, statusFilter]);

  const handleDelete = async (jobId: string) => {
    if (
      !window.confirm(
        "Delete this job posting? This action cannot be undone.",
      )
    ) {
      return;
    }

    setActionLoading(jobId);
    setNotice(null);
    try {
      const res = await fetch(`/api/jobs/${jobId}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Could not delete the job posting.");
      }
      setJobs((prev) => prev.filter((job) => job._id !== jobId));
      setNotice({ tone: "success", text: "Job posting deleted." });
    } catch (err: unknown) {
      setNotice({
        tone: "danger",
        text:
          err instanceof Error
            ? err.message
            : "Could not delete the job posting.",
      });
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Recruiter / Jobs"
        title="Job postings."
        description={
          loading
            ? "Loading your postings."
            : `${jobs.length} ${jobs.length === 1 ? "posting" : "postings"}, across draft, review, and live states.`
        }
        actions={
          <Link href="/recruiter/jobs/new" className="btn btn-primary btn-sm">
            <PlusCircle
              className="h-3.5 w-3.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            New job
          </Link>
        }
      />

      {notice ? <Alert tone={notice.tone}>{notice.text}</Alert> : null}

      <div className="flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <label htmlFor="job-search" className="sr-only">
            Search postings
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
            className="select sm:w-48"
          >
            <option value="all">All statuses</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="border-y border-border py-12 text-center text-[13px] text-muted">
          Loading job postings…
        </p>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={jobs.length === 0 ? "No postings yet." : "No postings found."}
          description={
            jobs.length === 0
              ? "Create a role to start receiving applications."
              : "Try adjusting your search or status filter."
          }
          action={
            jobs.length === 0 ? (
              <Link href="/recruiter/jobs/new" className="btn btn-primary btn-sm">
                Post your first role
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="panel overflow-x-auto">
          <table className="table min-w-[720px]">
            <thead>
              <tr>
                <th>Role</th>
                <th>Salary</th>
                <th>Status</th>
                <th>Posted</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((job) => (
                <tr key={job._id}>
                  <td>
                    <span className="block font-medium text-foreground">
                      {job.title}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-muted">
                      {job.company || "Company"} · {job.location || "Location"}
                    </span>
                  </td>
                  <td className="num">{formatSalary(job)}</td>
                  <td>
                    <StatusBadge status={job.status} />
                  </td>
                  <td className="num">{formatDate(job.createdAt)}</td>
                  <td>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={actionLoading === job._id}
                        onClick={() => handleDelete(job._id)}
                        className="btn btn-danger btn-sm"
                      >
                        <Trash2
                          className="h-3.5 w-3.5"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        {actionLoading === job._id ? "Deleting…" : "Delete"}
                      </button>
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
