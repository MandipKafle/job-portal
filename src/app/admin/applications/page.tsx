"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import StatusBadge from "@/components/ui/StatusBadge";
import Alert from "@/components/ui/Alert";
import EmptyState from "@/components/ui/EmptyState";
import { formatDate } from "@/lib/format";

type Candidate = { name?: string; email?: string };
type Job = { title?: string; company?: string };
type Application = {
  _id: string;
  status?: string;
  createdAt?: string;
  candidateId?: string | Candidate;
  jobId?: string | Job;
};

type Notice = { tone: "success" | "danger"; text: string };

export default function AdminApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch("/api/applications");
        const json = await res.json();
        if (!mounted) return;
        if (!res.ok || !json?.success) {
          throw new Error(json?.error || "Could not load applications.");
        }
        setApplications(Array.isArray(json.data) ? json.data : []);
      } catch (err: unknown) {
        if (mounted) {
          setNotice({
            tone: "danger",
            text:
              err instanceof Error
                ? err.message
                : "Could not load applications.",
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
    return applications.filter((app) => {
      const job = typeof app.jobId === "object" ? app.jobId : null;
      const candidate =
        typeof app.candidateId === "object" ? app.candidateId : null;
      const haystack = [
        job?.title,
        job?.company,
        candidate?.name,
        candidate?.email,
      ]
        .join(" ")
        .toLowerCase();
      const matchesSearch = !query || haystack.includes(query);
      const matchesStatus =
        statusFilter === "all" || app.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [applications, searchQuery, statusFilter]);

  const handleForward = async (appId: string) => {
    setActionLoading(appId);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/applications/${appId}/forward`, {
        method: "PATCH",
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Could not forward application.");
      }
      setApplications((prev) =>
        prev.map((app) =>
          app._id === appId ? { ...app, status: "forwarded" } : app,
        ),
      );
      setNotice({ tone: "success", text: "Application forwarded to recruiter." });
    } catch (err: unknown) {
      setNotice({
        tone: "danger",
        text:
          err instanceof Error
            ? err.message
            : "Could not forward application.",
      });
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Admin / Applications"
        title="Applications."
        description={
          loading
            ? "Loading applications."
            : `${filtered.length} of ${applications.length} applications shown.`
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
          <label htmlFor="app-search" className="sr-only">
            Search applications
          </label>
          <input
            id="app-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Candidate, email, or role"
            className="input pl-9"
          />
        </div>
        <div>
          <label htmlFor="app-status" className="sr-only">
            Filter by status
          </label>
          <select
            id="app-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="select sm:w-48"
          >
            <option value="all">All statuses</option>
            <option value="applied">Applied</option>
            <option value="admin_review">Admin review</option>
            <option value="forwarded">Forwarded</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="border-y border-border py-12 text-center text-[13px] text-muted">
          Loading applications…
        </p>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No applications found."
          description="Try adjusting your search or status filter."
        />
      ) : (
        <div className="panel overflow-x-auto">
          <table className="table min-w-[760px]">
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Role</th>
                <th>Status</th>
                <th>Applied</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((app) => {
                const job =
                  app.jobId && typeof app.jobId === "object" ? app.jobId : null;
                const candidate =
                  app.candidateId && typeof app.candidateId === "object"
                    ? app.candidateId
                    : null;
                const status = app.status || "applied";
                const canForward =
                  status === "applied" || status === "admin_review";

                return (
                  <tr key={app._id}>
                    <td>
                      <span className="block font-medium text-foreground">
                        {candidate?.name || "Candidate"}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-muted">
                        {candidate?.email || "No email"}
                      </span>
                    </td>
                    <td>
                      <span className="block font-medium">
                        {job?.title || "Role"}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-muted">
                        {job?.company || "Company"}
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={status} />
                    </td>
                    <td className="num">{formatDate(app.createdAt)}</td>
                    <td>
                      <div className="flex justify-end">
                        {canForward ? (
                          <button
                            type="button"
                            disabled={actionLoading === app._id}
                            onClick={() => handleForward(app._id)}
                            className="btn btn-secondary btn-sm"
                          >
                            {actionLoading === app._id
                              ? "Forwarding…"
                              : "Forward"}
                          </button>
                        ) : (
                          <span className="text-[11px] text-muted">—</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
