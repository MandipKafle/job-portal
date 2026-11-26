"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Alert from "@/components/ui/Alert";

type Notice = { tone: "success" | "danger"; text: string };

export default function NewJobPage() {
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch("/api/users/me");
        const json = await res.json();
        if (!mounted) return;
        if (json?.success) {
          const companyName =
            json.data?.recruiterProfile?.companyName || json.data?.companyName;
          if (companyName) setCompany(companyName);
        }
      } catch {
        // Prefill is optional.
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setNotice(null);

    const min = Number(salaryMin);
    const max = Number(salaryMax);
    if (!Number.isFinite(min) || !Number.isFinite(max)) {
      setNotice({ tone: "danger", text: "Enter valid salary numbers." });
      return;
    }
    if (max < min) {
      setNotice({
        tone: "danger",
        text: "Maximum salary must be greater than or equal to minimum.",
      });
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          company: company.trim(),
          location: location.trim(),
          description: description.trim(),
          salaryMin: min,
          salaryMax: max,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Could not create the job posting.");
      }

      setNotice({
        tone: "success",
        text: "Job posting submitted. It will appear on the board after administrator review.",
      });
      setTitle("");
      setLocation("");
      setDescription("");
      setSalaryMin("");
      setSalaryMax("");
    } catch (err: unknown) {
      setNotice({
        tone: "danger",
        text:
          err instanceof Error
            ? err.message
            : "Could not create the job posting.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Recruiter / New job"
        title="Post a role."
        description="Write plainly, include a salary range, and explain what the person will actually do. Every posting is reviewed before it goes live."
        actions={
          <Link href="/recruiter/jobs" className="btn btn-secondary btn-sm">
            <ArrowLeft
              className="h-3.5 w-3.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            Back to jobs
          </Link>
        }
      />

      {notice ? <Alert tone={notice.tone}>{notice.text}</Alert> : null}

      <form onSubmit={handleSubmit} className="max-w-3xl space-y-0">
        <section className="border-b border-border pb-8">
          <div className="flex items-baseline gap-3">
            <span className="font-mono text-[10px] text-primary">01</span>
            <h2 className="font-serif text-xl leading-tight">Role</h2>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="title" className="label">
                Job title
              </label>
              <input
                id="title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Senior frontend engineer"
                className="input"
              />
            </div>
            <div>
              <label htmlFor="company" className="label">
                Company
              </label>
              <input
                id="company"
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Northwind Labs"
                className="input"
              />
            </div>
            <div>
              <label htmlFor="location" className="label">
                Location
              </label>
              <input
                id="location"
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Remote, New York, or both"
                className="input"
              />
            </div>
          </div>
        </section>

        <section className="border-b border-border py-8">
          <div className="flex items-baseline gap-3">
            <span className="font-mono text-[10px] text-primary">02</span>
            <h2 className="font-serif text-xl leading-tight">Compensation</h2>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="salaryMin" className="label">
                Minimum annual salary (USD)
              </label>
              <input
                id="salaryMin"
                type="number"
                required
                min={0}
                value={salaryMin}
                onChange={(e) => setSalaryMin(e.target.value)}
                placeholder="80000"
                className="input"
              />
            </div>
            <div>
              <label htmlFor="salaryMax" className="label">
                Maximum annual salary (USD)
              </label>
              <input
                id="salaryMax"
                type="number"
                required
                min={0}
                value={salaryMax}
                onChange={(e) => setSalaryMax(e.target.value)}
                placeholder="120000"
                className="input"
              />
            </div>
          </div>
          <p className="hint mt-3">
            Salary ranges help candidates decide quickly. Use annual USD amounts.
          </p>
        </section>

        <section className="py-8">
          <div className="flex items-baseline gap-3">
            <span className="font-mono text-[10px] text-primary">03</span>
            <h2 className="font-serif text-xl leading-tight">Description</h2>
          </div>
          <div className="mt-5">
            <label htmlFor="description" className="label">
              Job description
            </label>
            <textarea
              id="description"
              required
              rows={8}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What the role owns, what the team is building, and what a strong candidate has done before."
              className="textarea"
            />
            <p className="hint">
              Avoid buzzwords. Say what the person will do in the first 90 days.
            </p>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
          <p className="text-[11px] leading-5 text-muted">
            Submissions go to admin review before they appear publicly.
          </p>
          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-primary"
          >
            {isLoading ? (
              <>
                <Loader2
                  className="h-4 w-4 animate-spin"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                Submitting…
              </>
            ) : (
              "Submit for review"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
