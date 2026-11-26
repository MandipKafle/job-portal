"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Briefcase } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import StatusBadge from "@/components/ui/StatusBadge";
import Alert from "@/components/ui/Alert";
import EmptyState from "@/components/ui/EmptyState";
import { formatDate } from "@/lib/format";

type Job = {
  _id: string;
  title: string;
  company: string;
  location?: string;
};

type Application = {
  _id: string;
  jobId?: string | Job;
  status?: string;
  createdAt?: string;
};

const NEXT_STEP: Record<string, string> = {
  applied: "With the hiring team",
  admin_review: "In review",
  forwarded: "Recruiter reviewing",
  accepted: "Offer extended",
  rejected: "Closed",
};

export default function CandidateApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
          setError(
            err instanceof Error
              ? err.message
              : "Could not load applications.",
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Candidate / Applications"
        title="Your applications."
        description={
          loading
            ? "Loading your application history."
            : `${applications.length} ${
                applications.length === 1 ? "application" : "applications"
              }, from first look to final reply.`
        }
        actions={
          <Link href="/candidate" className="btn btn-secondary btn-sm">
            Find more roles
          </Link>
        }
      />

      {error ? <Alert tone="danger">{error}</Alert> : null}

      {loading ? (
        <p className="border-y border-border py-12 text-center text-[13px] text-muted">
          Loading applications…
        </p>
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No applications yet."
          description="When you apply to a role, it will show up here with its current status and next step."
          action={
            <Link href="/candidate" className="btn btn-primary btn-sm">
              Browse open roles
            </Link>
          }
        />
      ) : (
        <div className="panel overflow-x-auto">
          <table className="table min-w-[640px]">
            <thead>
              <tr>
                <th>Role</th>
                <th>Status</th>
                <th>Applied</th>
                <th>Next step</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((application) => {
                const job =
                  application.jobId &&
                  typeof application.jobId === "object"
                    ? application.jobId
                    : null;
                const status = application.status || "applied";

                return (
                  <tr key={application._id}>
                    <td>
                      <span className="block font-medium text-foreground">
                        {job?.title || "Role"}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-muted">
                        {job?.company || "Company"}
                        {job?.location ? ` · ${job.location}` : ""}
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={status} />
                    </td>
                    <td className="num">{formatDate(application.createdAt)}</td>
                    <td className="text-[12px] text-muted">
                      {NEXT_STEP[status] || "In progress"}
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
