"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, Target } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import StatusBadge from "@/components/ui/StatusBadge";
import Alert from "@/components/ui/Alert";
import EmptyState from "@/components/ui/EmptyState";
import { formatDate, formatSalary } from "@/lib/format";

type Job = {
  _id: string;
  title: string;
  company: string;
  location: string;
  description?: string;
  salaryMin?: number;
  salaryMax?: number;
  status?: string;
  createdAt?: string;
};

type Application = {
  jobId?: string | Job;
};

type Me = {
  _id: string;
  candidateProfile?: {
    skills?: string[];
    interests?: string[];
    resumeUrl?: string;
  };
};

type Notice = {
  tone: "success" | "danger" | "info";
  text: string;
};

function jobIdOf(value: string | Job | undefined): string {
  if (!value) return "";
  return typeof value === "string" ? value : value._id;
}

export default function CandidateInterestsPage() {
  const [me, setMe] = useState<Me | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [applyingId, setApplyingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const [userRes, jobsRes, savedRes, appsRes] = await Promise.all([
          fetch("/api/users/me"),
          fetch("/api/jobs"),
          fetch("/api/saved"),
          fetch("/api/applications"),
        ]);

        const userJson = await userRes.json();
        const jobsJson = await jobsRes.json();
        const savedJson = await savedRes.json();
        const appsJson = await appsRes.json();

        if (!mounted) return;

        if (userJson?.success) setMe(userJson.data);
        if (jobsJson?.success) {
          const loaded: Job[] = Array.isArray(jobsJson.data)
            ? jobsJson.data
            : [];
          setJobs(loaded.filter((job) => job.status === "approved"));
        }
        if (savedJson?.success) {
          const saved: Array<{ jobId?: string | Job }> = Array.isArray(
            savedJson.data,
          )
            ? savedJson.data
            : [];
          setSavedJobIds(
            saved
              .map((item) => jobIdOf(item.jobId))
              .filter((id): id is string => Boolean(id)),
          );
        }
        if (appsJson?.success) {
          setApplications(
            Array.isArray(appsJson.data) ? appsJson.data : [],
          );
        }
      } catch {
        if (mounted) {
          setNotice({
            tone: "danger",
            text: "Could not load matched roles. Refresh to try again.",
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

  const keywords = useMemo(() => {
    const values = [
      ...(me?.candidateProfile?.skills || []),
      ...(me?.candidateProfile?.interests || []),
    ]
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean);

    return Array.from(new Set(values));
  }, [me]);

  const matchedJobs = useMemo(() => {
    if (keywords.length === 0) return [];

    return jobs
      .map((job) => {
        const haystack = `${job.title} ${job.description || ""}`.toLowerCase();
        const matches = keywords.filter((keyword) =>
          haystack.includes(keyword),
        );
        return { job, matches };
      })
      .filter((entry) => entry.matches.length > 0)
      .sort((a, b) => b.matches.length - a.matches.length);
  }, [jobs, keywords]);

  const appliedJobIds = useMemo(
    () =>
      new Set(
        applications
          .map((application) => jobIdOf(application.jobId))
          .filter((id): id is string => Boolean(id)),
      ),
    [applications],
  );

  async function applyToJob(job: Job) {
    const resumeUrl = me?.candidateProfile?.resumeUrl;
    if (!resumeUrl) {
      setNotice({
        tone: "info",
        text: "Add a resume link to your profile before applying.",
      });
      return;
    }

    setApplyingId(job._id);
    setNotice(null);

    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId: job._id,
          resumeUrl,
          coverLetter: `I would like to be considered for the ${job.title} role at ${job.company}.`,
        }),
      });
      const json = await res.json();

      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Could not submit the application.");
      }

      if (json.data) {
        setApplications((previous) => [json.data, ...previous]);
      }
      setNotice({
        tone: "success",
        text: `Application sent to ${job.company}.`,
      });
    } catch (err: unknown) {
      setNotice({
        tone: "danger",
        text:
          err instanceof Error
            ? err.message
            : "Could not submit the application.",
      });
    } finally {
      setApplyingId(null);
    }
  }

  async function toggleSave(job: Job) {
    const isSaved = savedJobIds.includes(job._id);

    try {
      const res = isSaved
        ? await fetch(`/api/saved?jobId=${encodeURIComponent(job._id)}`, {
            method: "DELETE",
          })
        : await fetch("/api/saved", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ jobId: job._id }),
          });

      if (!res.ok) {
        throw new Error("Could not update your saved roles.");
      }

      setSavedJobIds((previous) =>
        isSaved
          ? previous.filter((id) => id !== job._id)
          : [job._id, ...previous],
      );
    } catch (err: unknown) {
      setNotice({
        tone: "danger",
        text:
          err instanceof Error
            ? err.message
            : "Could not update your saved roles.",
      });
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Candidate / Matched roles"
        title="Roles that fit what you do."
        description="Matched against the skills and interests on your profile. Nothing is scored until you add them."
        actions={
          <Link
            href="/candidate/profile"
            className="btn btn-secondary btn-sm"
          >
            Edit skills
          </Link>
        }
      />

      {notice ? <Alert tone={notice.tone}>{notice.text}</Alert> : null}

      {loading ? (
        <p className="border-y border-border py-12 text-center text-[13px] text-muted">
          Reading your profile and open roles…
        </p>
      ) : keywords.length === 0 ? (
        <EmptyState
          icon={Target}
          title="Add skills to see matches."
          description="List the tools and areas you actually work in. Matches are based on the words in your profile and the role description."
          action={
            <Link
              href="/candidate/profile"
              className="btn btn-primary btn-sm"
            >
              Edit profile
            </Link>
          }
        />
      ) : matchedJobs.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No matches in the current batch."
          description="Your profile has skills and interests, but none of the open roles mention them yet. New roles are added as they are approved."
          action={
            <Link href="/candidate" className="btn btn-secondary btn-sm">
              Browse all roles
            </Link>
          }
        />
      ) : (
        <section aria-labelledby="matched-roles">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
            <h2
              id="matched-roles"
              className="font-serif text-2xl leading-tight"
            >
              Matched roles
            </h2>
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              {matchedJobs.length} roles · {keywords.length} keywords
            </p>
          </div>

          {matchedJobs.map(({ job, matches }) => {
            const isApplied = appliedJobIds.has(job._id);
            const isSaved = savedJobIds.includes(job._id);

            return (
              <article
                key={job._id}
                className="border-b border-border py-5"
              >
                <div className="flex gap-4">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center border border-border bg-card font-serif text-base"
                    aria-hidden="true"
                  >
                    {job.company.charAt(0).toUpperCase()}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate font-serif text-xl leading-snug tracking-[-0.01em]">
                          {job.title}
                        </h3>
                        <p className="mt-1 text-[12px] text-muted">
                          {job.company} · {job.location} · Posted{" "}
                          {formatDate(job.createdAt)}
                        </p>
                      </div>
                      <span className="font-mono text-[12px] text-text-secondary">
                        {formatSalary(job)}
                      </span>
                    </div>

                    {job.description ? (
                      <p className="mt-2 line-clamp-2 text-[13px] leading-6 text-muted">
                        {job.description}
                      </p>
                    ) : null}

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {matches.slice(0, 4).map((match) => (
                        <span key={match} className="tag">
                          {match}
                        </span>
                      ))}
                      {matches.length > 4 ? (
                        <span className="tag">
                          +{matches.length - 4} more
                        </span>
                      ) : null}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {isApplied ? (
                        <StatusBadge status="applied" />
                      ) : (
                        <button
                          type="button"
                          onClick={() => applyToJob(job)}
                          disabled={applyingId === job._id}
                          className="btn btn-primary btn-sm"
                        >
                          {applyingId === job._id ? "Applying…" : "Apply"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleSave(job)}
                        className="btn btn-ghost btn-sm"
                        aria-pressed={isSaved}
                      >
                        <Bookmark
                          className="h-3.5 w-3.5"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        {isSaved ? "Saved" : "Save"}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
