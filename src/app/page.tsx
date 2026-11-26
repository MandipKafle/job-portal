"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Search,
} from "lucide-react";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import { formatDate, formatSalary } from "@/lib/format";

type Job = {
  _id: string;
  title: string;
  company: string;
  location: string;
  salaryMin: number;
  salaryMax: number;
  createdAt?: string;
};

const ROLE_PATHS = [
  {
    number: "01",
    title: "For candidates",
    description:
      "Build a profile once, see roles that match your skills, and keep every application in one place.",
    href: "/register",
    cta: "Create a candidate profile",
  },
  {
    number: "02",
    title: "For recruiters",
    description:
      "Post a role, review applicants without spreadsheets, and message shortlisted people directly.",
    href: "/register",
    cta: "Start hiring",
  },
  {
    number: "03",
    title: "For administrators",
    description:
      "Review every posting before it goes live and keep the board useful for everyone.",
    href: "/login",
    cta: "Open the admin console",
  },
];

export default function Home() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [stats, setStats] = useState({
    openRoles: 0,
    companies: 0,
    recent: 0,
  });

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const response = await fetch("/api/jobs");
        const json = await response.json();
        if (!mounted) return;

        if (!response.ok || !json?.success) {
          throw new Error(json?.error || "Could not load open roles.");
        }

        const loadedJobs: Job[] = Array.isArray(json.data) ? json.data : [];
        const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;

        setJobs(loadedJobs);
        setStats({
          openRoles: loadedJobs.length,
          companies: new Set(loadedJobs.map((job) => job.company)).size,
          recent: loadedJobs.filter(
            (job) =>
              job.createdAt &&
              new Date(job.createdAt).getTime() >= weekAgo,
          ).length,
        });
      } catch (err: unknown) {
        if (mounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load open roles.",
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

  const filteredJobs = useMemo(() => {
    const term = submittedQuery.trim().toLowerCase();
    if (!term) return jobs.slice(0, 8);

    return jobs
      .filter((job) =>
        [job.title, job.company, job.location]
          .join(" ")
          .toLowerCase()
          .includes(term),
      )
      .slice(0, 8);
  }, [jobs, submittedQuery]);

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    setSubmittedQuery(query);
    document.getElementById("roles")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-6">
          <Logo />

          <nav
            className="hidden items-center gap-7 text-[13px] font-medium text-muted md:flex"
            aria-label="Main"
          >
            <a href="#roles" className="transition-colors hover:text-foreground">
              Open roles
            </a>
            <a href="#how" className="transition-colors hover:text-foreground">
              How it works
            </a>
            <Link
              href="/login"
              className="transition-colors hover:text-foreground"
            >
              For recruiters
            </Link>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <ThemeToggle />
            <Link href="/login" className="btn btn-ghost btn-sm">
              Sign in
            </Link>
            <Link href="/register" className="btn btn-primary btn-sm">
              Get started
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="border-b border-border">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-14 sm:px-6 md:py-20 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16 lg:py-24">
            <div>
              <p className="eyebrow">
                Technical hiring, without the noise
              </p>
              <h1 className="display mt-5 text-[44px] leading-[1.02] sm:text-6xl lg:text-[72px]">
                Work worth doing,
                <br />
                <em className="italic text-primary">with people who notice.</em>
              </h1>
              <p className="mt-6 max-w-xl text-[15px] leading-7 text-muted">
                HireWave is a focused job board for engineers, designers, and
                data people. Every role is reviewed before it goes live, and
                every application stays visible from first look to final reply.
              </p>

              <form
                onSubmit={handleSearch}
                className="mt-8 flex max-w-xl flex-col gap-2 sm:flex-row"
                role="search"
              >
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <label htmlFor="role-search" className="sr-only">
                    Search open roles
                  </label>
                  <input
                    id="role-search"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search by title, company, or location"
                    className="input pl-9"
                  />
                </div>
                <button type="submit" className="btn btn-primary">
                  Search roles
                </button>
              </form>

              <p className="mt-4 text-[12px] text-muted">
                No account needed to browse.{" "}
                <Link href="/register" className="link">
                  Create one to apply
                </Link>
                .
              </p>
            </div>

            <aside
              id="how"
              className="border-t border-border pt-7 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-1"
            >
              <p className="eyebrow">How it works</p>
              <ol className="mt-5 space-y-5">
                <li className="grid grid-cols-[2rem_1fr] gap-3">
                  <span className="font-mono text-[11px] text-primary">01</span>
                  <div>
                    <h2 className="text-[13px] font-medium">Make a profile</h2>
                    <p className="mt-1 text-[12px] leading-5 text-muted">
                      Skills, interests, and a resume. One page, no cover letter
                      required.
                    </p>
                  </div>
                </li>
                <li className="grid grid-cols-[2rem_1fr] gap-3">
                  <span className="font-mono text-[11px] text-primary">02</span>
                  <div>
                    <h2 className="text-[13px] font-medium">See the match</h2>
                    <p className="mt-1 text-[12px] leading-5 text-muted">
                      Roles are filtered against what you actually work with, not
                      a keyword lottery.
                    </p>
                  </div>
                </li>
                <li className="grid grid-cols-[2rem_1fr] gap-3">
                  <span className="font-mono text-[11px] text-primary">03</span>
                  <div>
                    <h2 className="text-[13px] font-medium">Talk directly</h2>
                    <p className="mt-1 text-[12px] leading-5 text-muted">
                      Message the hiring team from your application, and keep the
                      thread after the role closes.
                    </p>
                  </div>
                </li>
              </ol>

              <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-border pt-5">
                <div>
                  <dt className="eyebrow">Open roles</dt>
                  <dd className="mt-1 font-serif text-2xl leading-none">
                    {loading ? "—" : stats.openRoles}
                  </dd>
                </div>
                <div>
                  <dt className="eyebrow">Companies</dt>
                  <dd className="mt-1 font-serif text-2xl leading-none">
                    {loading ? "—" : stats.companies}
                  </dd>
                </div>
                <div>
                  <dt className="eyebrow">New this week</dt>
                  <dd className="mt-1 font-serif text-2xl leading-none">
                    {loading ? "—" : stats.recent}
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        </section>

        <section className="border-b border-border">
          <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 md:py-16">
            <div className="grid gap-8 md:grid-cols-3 md:gap-10">
              {ROLE_PATHS.map((path) => (
                <div key={path.number} className="border-t border-border pt-5">
                  <div className="flex items-baseline justify-between">
                    <span className="font-mono text-[11px] text-primary">
                      {path.number}
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 text-muted"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </div>
                  <h2 className="mt-3 font-serif text-2xl leading-tight">
                    {path.title}
                  </h2>
                  <p className="mt-2 text-[13px] leading-6 text-muted">
                    {path.description}
                  </p>
                  <Link
                    href={path.href}
                    className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-medium text-primary"
                  >
                    {path.cta}
                    <ArrowRight
                      className="h-3.5 w-3.5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="roles" className="border-b border-border">
          <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 md:py-16">
            <div className="flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow">Open roles</p>
                <h2 className="mt-2 font-serif text-3xl leading-tight tracking-[-0.02em] sm:text-4xl">
                  {submittedQuery
                    ? `Roles matching “${submittedQuery}”`
                    : "Recently approved"}
                </h2>
              </div>
              <p className="font-mono text-[11px] text-muted">
                {loading
                  ? "Loading…"
                  : `${filteredJobs.length} of ${stats.openRoles} shown`}
              </p>
            </div>

            {error ? (
              <div className="alert alert-danger mt-6">{error}</div>
            ) : null}

            {!loading && !error && filteredJobs.length === 0 ? (
              <div className="border-b border-border py-14 text-center">
                <p className="font-serif text-2xl">
                  {submittedQuery
                    ? "No roles match that search."
                    : "No approved roles yet."}
                </p>
                <p className="mt-2 text-[13px] text-muted">
                  {submittedQuery
                    ? "Try a broader term, or clear the search to see everything."
                    : "New postings appear here after an administrator reviews them."}
                </p>
                {submittedQuery ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setSubmittedQuery("");
                    }}
                    className="btn btn-secondary btn-sm mt-5"
                  >
                    Clear search
                  </button>
                ) : null}
              </div>
            ) : null}

            {loading ? (
              <p className="border-b border-border py-12 text-center text-[13px] text-muted">
                Loading open roles…
              </p>
            ) : (
              <div>
                {filteredJobs.map((job) => (
                  <Link
                    key={job._id}
                    href="/login"
                    className="group grid grid-cols-1 gap-3 border-b border-border py-5 transition-colors hover:bg-card-secondary/60 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-5 sm:px-2"
                  >
                    <span
                      className="flex h-10 w-10 items-center justify-center border border-border bg-card font-serif text-base text-foreground"
                      aria-hidden="true"
                    >
                      {job.company?.charAt(0)?.toUpperCase() || "H"}
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate font-serif text-xl leading-snug tracking-[-0.01em] transition-colors group-hover:text-primary">
                        {job.title}
                      </h3>
                      <p className="mt-1 text-[12px] text-muted">
                        {job.company} · {job.location} · Posted{" "}
                        {formatDate(job.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-5 sm:justify-end">
                      <span className="font-mono text-[12px] text-text-secondary">
                        {formatSalary(job)}
                      </span>
                      <ArrowRight
                        className="h-4 w-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                ))}
              </div>
            )}

            <p className="mt-6 text-[12px] text-muted">
              Signed in candidates see the full list, including match scores and
              saved roles.
            </p>
          </div>
        </section>

        <section className="border-b border-border">
          <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 md:py-16">
            <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
              <div className="max-w-2xl">
                <p className="eyebrow">For hiring teams</p>
                <h2 className="mt-3 font-serif text-3xl leading-tight tracking-[-0.02em] sm:text-4xl">
                  Post a role. Read real applications. Reply like a person.
                </h2>
                <p className="mt-3 text-[14px] leading-6 text-muted">
                  Every posting is reviewed by an administrator before it appears
                  on the board. No sponsored noise, no expired listings, no
                  resume black hole.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href="/register" className="btn btn-primary">
                  Create a recruiter account
                </Link>
                <Link href="/login" className="btn btn-secondary">
                  Sign in
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-6xl px-5 py-10 sm:px-6">
        <div className="flex flex-col gap-6 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <Logo />
          <p className="max-w-md text-[11px] leading-5 text-muted">
            A job board for technical people, run with a light touch. Every
            posting reviewed, every application accounted for.
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
            © {new Date().getFullYear()} HireWave
          </p>
        </div>
      </footer>
    </div>
  );
}
