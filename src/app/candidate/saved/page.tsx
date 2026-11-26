"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Trash2 } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Alert from "@/components/ui/Alert";
import EmptyState from "@/components/ui/EmptyState";
import { formatDate, formatSalary } from "@/lib/format";

type Job = {
  _id: string;
  title?: string;
  company?: string;
  location?: string;
  salaryMin?: number;
  salaryMax?: number;
  createdAt?: string;
};

type SavedItem = {
  _id: string;
  jobId?: string | Job;
  createdAt?: string;
};

export default function CandidateSavedPage() {
  const [saved, setSaved] = useState<SavedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const res = await fetch("/api/saved");
        const json = await res.json();
        if (!mounted) return;

        if (!res.ok || !json?.success) {
          throw new Error(json?.error || "Could not load saved roles.");
        }

        setSaved(Array.isArray(json.data) ? json.data : []);
      } catch (err: unknown) {
        if (mounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load saved roles.",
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

  const remove = async (item: SavedItem) => {
    const job = item.jobId;
    const jobId = typeof job === "string" ? job : job?._id;
    if (!jobId) return;

    setRemovingId(item._id);
    setError("");

    try {
      const res = await fetch(
        `/api/saved?jobId=${encodeURIComponent(jobId)}`,
        { method: "DELETE" },
      );
      const json = await res.json();

      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Could not remove the saved role.");
      }

      setSaved((previous) =>
        previous.filter((savedItem) => savedItem._id !== item._id),
      );
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not remove the saved role.",
      );
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Candidate / Saved"
        title="Saved roles."
        description={
          loading
            ? "Loading your saved roles."
            : `${saved.length} ${
                saved.length === 1 ? "role" : "roles"
              } kept for later.`
        }
        actions={
          <Link href="/candidate" className="btn btn-secondary btn-sm">
            Browse roles
          </Link>
        }
      />

      {error ? <Alert tone="danger">{error}</Alert> : null}

      {loading ? (
        <p className="border-y border-border py-12 text-center text-[13px] text-muted">
          Loading saved roles…
        </p>
      ) : saved.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="Nothing saved yet."
          description="Use the save button on a role to keep it here while you decide."
          action={
            <Link href="/candidate" className="btn btn-primary btn-sm">
              Browse open roles
            </Link>
          }
        />
      ) : (
        <div>
          {saved.map((item) => {
            const job = item.jobId && typeof item.jobId === "object"
              ? item.jobId
              : null;

            return (
              <div
                key={item._id}
                className="flex flex-col gap-3 border-b border-border py-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center border border-border bg-card font-serif text-base"
                    aria-hidden="true"
                  >
                    {(job?.company || "H").charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate font-serif text-xl leading-snug">
                      {job?.title || "Role no longer available"}
                    </h2>
                    <p className="mt-1 text-[12px] text-muted">
                      {job?.company || "Company"}
                      {job?.location ? ` · ${job.location}` : ""}
                      {job?.salaryMin && job?.salaryMax
                        ? ` · ${formatSalary(job)}`
                        : ""}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-muted">
                      Saved {formatDate(item.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:shrink-0">
                  <Link
                    href="/candidate"
                    className="btn btn-secondary btn-sm"
                  >
                    View roles
                  </Link>
                  <button
                    type="button"
                    onClick={() => remove(item)}
                    disabled={removingId === item._id}
                    className="btn btn-danger btn-sm"
                  >
                    <Trash2
                      className="h-3.5 w-3.5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    {removingId === item._id ? "Removing…" : "Remove"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
