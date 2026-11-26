"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Briefcase, PlusCircle } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import StatStrip from "@/components/ui/StatStrip";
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

type Candidate = {
  _id: string;
  name?: string;
  email?: string;
};

type Application = {
  _id: string;
  status?: string;
  createdAt?: string;
  jobId?: string | Job;
  candidateId?: string | Candidate;
};

export default function RecruiterDashboard() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const [jobsRes, appsRes] = await Promise.all([
          fetch("/api/jobs?own=true"),
          fetch("/api/applications"),
        ]);

        const jobsJson = await jobsRes.json();
        const appsJson = await appsRes.json();
        if (!mounted) return;

        if (!jobsRes.ok || !jobsJson?.success) {
          throw new Error(jobsJson?.error || "Could not load your postings.");
        }
        if (!appsRes.ok || !appsJson?.success) {
          throw new Error(
            appsJson?.error || "Could not load your applications.",
          );
        }

        setJobs(Array.isArray(jobsJson.data) ? jobsJson.data : []);
        setApplications(
          Array.isArray(appsJson.data) ? appsJson.data : [],
        );
      } catch (err: unknown) {
        if (mounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load your dashboard.",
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

  const stats = useMemo(
    () => ({
      active: jobs.filter((job) => job.status === "approved").length,
      pending: jobs.filter((job) => job.status === "pending").length,
      applications: applications.length,
      accepted: applications.filter(
        (application) => application.status === "accepted",
      ).length,
    }),
    [jobs, applications],
  );

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Recruiter / Overview"
        title="Your hiring desk."
        description="Postings, applications, and the next reply, in one place."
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

      {error ? <Alert tone="danger">{error}</Alert> : null}

      <StatStrip
        items={[
          { label: "Active roles", value: loading ? "—" : stats.active },
          { label: "In review", value: loading ? "—" : stats.pending },
          {
            label: "Applications",
            value: loading ? "—" : stats.applications,
          },
          { label: "Accepted", value: loading ? "—" : stats.accepted },
        ]}
      />

      <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
        <section aria-labelledby="recent-applications">
          <div className="flex items-end justify-between gap-3 border-b border-border pb-4">
            <div>
              <h2
                id="recent-applications"
                className="font-serif text-2xl leading-tight"
              >
                Applications to review
              </h2>
              <p className="mt-1 text-[12px] text-muted">
                Newest submissions from your open roles.
              </p>
            </div>
            <Link
              href="/recruiter/applications"
              className="link text-[11px]"
            >
              View all
            </Link>
          </div>

          {loading ? (
            <p className="py-12 text-center text-[13px] text-muted">
              Loading applications…
            </p>
          ) : applications.length === 0 ? (
            <div className="pt-6">
              <EmptyState
                icon={Briefcase}
                title="No applications yet."
                description="Once someone applies to one of your roles, the application will appear here."
                action={
                  <Link
                    href="/recruiter/jobs/new"
                    className="btn btn-secondary btn-sm"
                  >
                    Post a role
                  </Link>
                }
              />
            </div>
          ) : (
            <div>
              {applications.slice(0, 6).map((application) => {
                const job =
                  application.jobId &&
                  typeof application.jobId === "object"
                    ? application.jobId
                    : null;
                const candidate =
                  application.candidateId &&
                  typeof application.candidateId === "object"
                    ? application.candidateId
                    : null;

                return (
                  <div
                    key={application._id}
                    className="flex flex-col gap-2 border-b border-border py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium">
                        {candidate?.name || "Candidate"}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-muted">
                        {job?.title || "Role"} ·{" "}
                        {formatDate(application.createdAt)}
                      </p>
                    </div>
                    <StatusBadge status={application.status} />
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <aside aria-labelledby="your-postings">
          <div className="flex items-end justify-between gap-3 border-b border-border pb-4">
            <div>
              <h2
                id="your-postings"
                className="font-serif text-2xl leading-tight"
              >
                Your postings
              </h2>
              <p className="mt-1 text-[12px] text-muted">
                Approved and awaiting review.
              </p>
            </div>
            <Link href="/recruiter/jobs" className="link text-[11px]">
              Manage
            </Link>
          </div>

          {loading ? (
            <p className="py-10 text-center text-[12px] text-muted">
              Loading postings…
            </p>
          ) : jobs.length === 0 ? (
            <p className="py-8 text-[12px] leading-5 text-muted">
              No postings yet.{" "}
              <Link href="/recruiter/jobs/new" className="link">
                Create your first role
              </Link>
              .
            </p>
          ) : (
            <div>
              {jobs.slice(0, 6).map((job) => (
                <div
                  key={job._id}
                  className="border-b border-border py-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium">
                        {job.title}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-muted">
                        {job.location || "Location not set"}
                      </p>
                    </div>
                    <StatusBadge status={job.status} />
                  </div>
                  <p className="mt-2 font-mono text-[10px] text-muted">
                    {formatSalary(job)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
