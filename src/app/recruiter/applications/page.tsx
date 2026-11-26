"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, MessageSquare, Search } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import StatusBadge from "@/components/ui/StatusBadge";
import Alert from "@/components/ui/Alert";
import EmptyState from "@/components/ui/EmptyState";
import { formatDate } from "@/lib/format";

type Candidate = { _id: string; name?: string; email?: string };
type Job = { _id: string; title?: string; company?: string };
type Application = {
  _id: string;
  status?: string;
  createdAt?: string;
  resumeUrl?: string;
  coverLetter?: string;
  candidateId?: string | Candidate;
  jobId?: string | Job;
};

type Notice = { tone: "success" | "danger"; text: string };

export default function RecruiterApplicationsPage() {
  const router = useRouter();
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

  const handleDecision = async (
    appId: string,
    decision: "accept" | "reject",
  ) => {
    setActionLoading(`${appId}-${decision}`);
    setNotice(null);
    try {
      const res = await fetch(
        `/api/recruiter/applications/${appId}/${decision}`,
        { method: "PATCH" },
      );
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || `Could not ${decision} application.`);
      }
      setApplications((prev) =>
        prev.map((app) =>
          app._id === appId
            ? { ...app, status: decision === "accept" ? "accepted" : "rejected" }
            : app,
        ),
      );
      setNotice({
        tone: "success",
        text: decision === "accept" ? "Application accepted." : "Application rejected.",
      });
    } catch (err: unknown) {
      setNotice({
        tone: "danger",
        text: err instanceof Error ? err.message : `Could not ${decision} application.`,
      });
    } finally {
      setActionLoading(null);
    }
  };

  const openConversation = async (candidateId: string) => {
    setActionLoading(`msg-${candidateId}`);
    setNotice(null);
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ participantId: candidateId }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Could not open conversation.");
      }
      const convoId = json?.data?._id;
      if (convoId) {
        router.push(`/recruiter/messages?convo=${convoId}`);
      }
    } catch (err: unknown) {
      setNotice({
        tone: "danger",
        text:
          err instanceof Error ? err.message : "Could not open conversation.",
      });
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Recruiter / Applications"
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
          <table className="table min-w-[860px]">
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Role</th>
                <th>Status</th>
                <th>Applied</th>
                <th className="text-right">Actions</th>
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
                const canDecide =
                  status === "forwarded" || status === "applied" || status === "admin_review";
                const candidateId = candidate?._id || "";

                return (
                  <tr key={app._id}>
                    <td>
                      <span className="block font-medium text-foreground">
                        {candidate?.name || "Candidate"}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-muted">
                        {candidate?.email || "No email"}
                      </span>
                      <div className="mt-1 flex flex-wrap gap-2 text-[11px]">
                        {app.resumeUrl ? (
                          <a
                            href={app.resumeUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="link inline-flex items-center gap-1"
                          >
                            <FileText
                              className="h-3 w-3"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            Resume
                          </a>
                        ) : null}
                        {app.coverLetter ? (
                          <details>
                            <summary className="cursor-pointer text-muted hover:text-foreground">
                              Cover letter
                            </summary>
                            <p className="mt-1 max-w-sm whitespace-pre-wrap text-[11px] leading-5 text-muted">
                              {app.coverLetter}
                            </p>
                          </details>
                        ) : null}
                      </div>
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
                      <div className="flex justify-end gap-2">
                        {canDecide ? (
                          <>
                            <button
                              type="button"
                              disabled={actionLoading !== null}
                              onClick={() => handleDecision(app._id, "accept")}
                              className="btn btn-secondary btn-sm"
                            >
                              {actionLoading === `${app._id}-accept`
                                ? "Accepting…"
                                : "Accept"}
                            </button>
                            <button
                              type="button"
                              disabled={actionLoading !== null}
                              onClick={() => handleDecision(app._id, "reject")}
                              className="btn btn-danger btn-sm"
                            >
                              {actionLoading === `${app._id}-reject`
                                ? "Rejecting…"
                                : "Reject"}
                            </button>
                          </>
                        ) : null}
                        {candidateId ? (
                          <button
                            type="button"
                            disabled={actionLoading !== null}
                            onClick={() => openConversation(candidateId)}
                            className="btn btn-ghost btn-sm"
                          >
                            <MessageSquare
                              className="h-3.5 w-3.5"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            {actionLoading === `msg-${candidateId}`
                              ? "Opening…"
                              : "Message"}
                          </button>
                        ) : null}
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
