"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, MapPin, Search, User } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import StatStrip from "@/components/ui/StatStrip";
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
  _id?: string;
  jobId?: string | Job;
  status?: string;
  createdAt?: string;
};

type Me = {
  _id: string;
  name?: string;
  candidateProfile?: {
    bio?: string;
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

export default function CandidateDashboard() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [allJobs, setAllJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [applyingId, setApplyingId] = useState<string | null>(null);
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);
  const [me, setMe] = useState<Me | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState("");

  useEffect(() => {
    let mounted = true;

    (async () => {
      setLoading(true);
      try {
        const [appsRes, jobsRes, savedRes, userRes] = await Promise.all([
          fetch("/api/applications"),
          fetch("/api/jobs"),
          fetch("/api/saved"),
          fetch("/api/users/me"),
        ]);

        const appsJson = await appsRes.json();
        const jobsJson = await jobsRes.json();
        const savedJson = await savedRes.json();
        const userJson = await userRes.json();

        if (!mounted) return;

        if (appsJson?.success) {
          setApplications(
            Array.isArray(appsJson.data) ? appsJson.data : [],
          );
        }
        if (jobsJson?.success) {
          const jobs: Job[] = Array.isArray(jobsJson.data)
            ? jobsJson.data
            : [];
          setAllJobs(jobs.filter((job) => job.status === "approved"));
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
        if (userJson?.success) {
          setMe(userJson.data);
        }
      } catch {
        if (mounted) {
          setNotice({
            tone: "danger",
            text: "Could not load your dashboard. Refresh the page to try again.",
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

  const appliedJobIds = useMemo(
    () =>
      new Set(
        applications
          .map((application) => jobIdOf(application.jobId))
          .filter((id): id is string => Boolean(id)),
      ),
    [applications],
  );

  const completeness = useMemo(() => {
    const profile = me?.candidateProfile;
    if (!me) return 0;

    const fields = [
      me.name,
      profile?.bio,
      (profile?.skills?.length || 0) > 0,
      (profile?.interests?.length || 0) > 0,
      profile?.resumeUrl,
    ];

    return Math.round(
      (fields.filter(Boolean).length / fields.length) * 100,
    );
  }, [me]);

  const filteredJobs = useMemo(() => {
    const search = searchQuery.trim().toLowerCase();
    const location = locationFilter.trim().toLowerCase();

    return allJobs.filter((job) => {
      const matchesSearch =
        !search ||
        [job.title, job.company, job.description]
          .join(" ")
          .toLowerCase()
          .includes(search);
      const matchesLocation =
        !location || job.location.toLowerCase().includes(location);

      return matchesSearch && matchesLocation;
    });
  }, [allJobs, searchQuery, locationFilter]);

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
        eyebrow="Candidate / Explore"
        title="Find work worth doing."
        description="Approved roles from teams that put a salary and a person in the listing."
        actions={
          <Link href="/candidate/profile" className="btn btn-secondary btn-sm">
            <User
              className="h-3.5 w-3.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            Edit profile
          </Link>
        }
      />

      {notice ? <Alert tone={notice.tone}>{notice.text}</Alert> : null}

      <StatStrip
        items={[
          { label: "Open roles", value: allJobs.length },
          { label: "Applications", value: applications.length },
          { label: "Saved", value: savedJobIds.length },
          {
            label: "Profile",
            value: `${completeness}%`,
            hint: completeness === 100 ? "Complete" : "Add missing details",
          },
        ]}
      />

      <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
        <section aria-labelledby="open-roles">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2
                id="open-roles"
                className="font-serif text-2xl leading-tight"
              >
                Open roles
              </h2>
              <p className="mt-1 text-[12px] text-muted">
                {loading
                  ? "Loading…"
                  : `${filteredJobs.length} of ${allJobs.length} approved`}
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <label htmlFor="job-search" className="sr-only">
                Search roles
              </label>
              <input
                id="job-search"
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Title, company, or keyword"
                className="input pl-9"
              />
            </div>
            <div className="relative">
              <MapPin
                className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <label htmlFor="job-location" className="sr-only">
                Filter by location
              </label>
              <input
                id="job-location"
                type="text"
                value={locationFilter}
                onChange={(event) => setLocationFilter(event.target.value)}
                placeholder="City or region"
                className="input pl-9"
              />
            </div>
          </div>

          <div className="mt-4">
            {loading ? (
              <p className="border-y border-border py-12 text-center text-[13px] text-muted">
                Loading approved roles…
              </p>
            ) : filteredJobs.length === 0 ? (
              <EmptyState
                title="No roles match those filters."
                description="Clear the search or check back after the next batch is approved."
                action={
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setSearchQuery("");
                      setLocationFilter("");
                    }}
                  >
                    Clear filters
                  </button>
                }
              />
            ) : (
              <div>
                {filteredJobs.map((job) => {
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
                                {applyingId === job._id
                                  ? "Applying…"
                                  : "Apply"}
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
              </div>
            )}
          </div>
        </section>

        <aside className="space-y-6">
          <section className="panel" aria-labelledby="application-list">
            <div className="panel-header">
              <h2
                id="application-list"
                className="text-[13px] font-medium"
              >
                Your applications
              </h2>
              <Link
                href="/candidate/applications"
                className="link text-[11px]"
              >
                All
              </Link>
            </div>

            <div className="px-4">
              {applications.length === 0 ? (
                <p className="py-6 text-[12px] leading-5 text-muted">
                  No applications yet. Apply to a role and it will appear here.
                </p>
              ) : (
                applications.slice(0, 5).map((application) => {
                  const job =
                    application.jobId &&
                    typeof application.jobId === "object"
                      ? application.jobId
                      : null;

                  return (
                    <div
                      key={application._id || jobIdOf(application.jobId)}
                      className="flex items-start justify-between gap-3 border-b border-border py-3 last:border-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-medium">
                          {job?.title || "Role"}
                        </p>
                        <p className="mt-0.5 truncate text-[10px] text-muted">
                          {job?.company || "Company"} ·{" "}
                          {formatDate(application.createdAt)}
                        </p>
                      </div>
                      <StatusBadge status={application.status} />
                    </div>
                  );
                })
              )}
            </div>
          </section>

          <section className="panel p-4">
            <p className="eyebrow">Profile strength</p>
            <div className="mt-2 flex items-baseline justify-between gap-3">
              <span className="font-serif text-3xl leading-none">
                {completeness}%
              </span>
              <Link
                href="/candidate/profile"
                className="link text-[11px]"
              >
                Edit
              </Link>
            </div>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-card-secondary">
              <div
                className="h-full bg-primary transition-[width] duration-300"
                style={{ width: `${completeness}%` }}
              />
            </div>
            <p className="mt-3 text-[11px] leading-5 text-muted">
              A resume link and a few skills make applications and matches more
              useful.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
