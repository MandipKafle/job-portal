"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check, Loader2, Minus } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Alert from "@/components/ui/Alert";
import { initials } from "@/lib/format";

type Me = {
  _id: string;
  name?: string;
  email?: string;
  candidateProfile?: {
    bio?: string;
    skills?: string[];
    interests?: string[];
    resumeUrl?: string;
  };
};

type Notice = {
  tone: "success" | "danger";
  text: string;
};

export default function CandidateProfilePage() {
  const [profile, setProfile] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState("");
  const [interests, setInterests] = useState("");
  const [resumeUrl, setResumeUrl] = useState("");

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const res = await fetch("/api/users/me");
        const json = await res.json();
        if (!mounted) return;

        if (!res.ok || !json?.success) {
          throw new Error(json?.error || "Could not load your profile.");
        }

        const user: Me = json.data;
        setProfile(user);
        setName(user.name || "");
        setBio(user.candidateProfile?.bio || "");
        setSkills(user.candidateProfile?.skills?.join(", ") || "");
        setInterests(user.candidateProfile?.interests?.join(", ") || "");
        setResumeUrl(user.candidateProfile?.resumeUrl || "");
      } catch (err: unknown) {
        if (mounted) {
          setNotice({
            tone: "danger",
            text:
              err instanceof Error
                ? err.message
                : "Could not load your profile.",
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

  const completeness = useMemo(() => {
    const fields = [
      name,
      bio,
      skills,
      interests,
      resumeUrl,
    ];
    return Math.round(
      (fields.filter((field) => field.trim().length > 0).length /
        fields.length) *
        100,
    );
  }, [name, bio, skills, interests, resumeUrl]);

  const missing = [
    { label: "Name", done: name.trim().length > 0 },
    { label: "Short bio", done: bio.trim().length > 0 },
    { label: "Skills", done: skills.trim().length > 0 },
    { label: "Interests", done: interests.trim().length > 0 },
    { label: "Resume link", done: resumeUrl.trim().length > 0 },
  ];

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setNotice(null);

    try {
      const res = await fetch("/api/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, bio, skills, interests, resumeUrl }),
      });
      const json = await res.json();

      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Could not save your profile.");
      }

      const user: Me = json.data;
      setProfile(user);
      setName(user.name || "");
      setBio(user.candidateProfile?.bio || "");
      setSkills(user.candidateProfile?.skills?.join(", ") || "");
      setInterests(user.candidateProfile?.interests?.join(", ") || "");
      setResumeUrl(user.candidateProfile?.resumeUrl || "");
      setNotice({ tone: "success", text: "Profile saved." });
    } catch (err: unknown) {
      setNotice({
        tone: "danger",
        text:
          err instanceof Error
            ? err.message
            : "Could not save your profile.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Candidate / Profile"
        title="The short version of you."
        description="One page, kept current. Recruiters see this when you apply, and matches use the same skills and interests."
        actions={
          <Link href="/candidate" className="btn btn-secondary btn-sm">
            Back to roles
          </Link>
        }
      />

      {notice ? <Alert tone={notice.tone}>{notice.text}</Alert> : null}

      {loading ? (
        <p className="border-y border-border py-12 text-center text-[13px] text-muted">
          Loading your profile…
        </p>
      ) : (
        <div className="grid gap-10 lg:grid-cols-[1fr_300px]">
          <form onSubmit={handleSave} className="min-w-0">
            <section className="border-b border-border pb-8">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-[10px] text-primary">01</span>
                <h2 className="font-serif text-xl leading-tight">Identity</h2>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="label">
                    Full name
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="input"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="label">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    readOnly
                    value={profile?.email || ""}
                    className="input bg-card-secondary text-muted"
                  />
                  <p className="hint">Used to sign in. Contact support to change it.</p>
                </div>
              </div>
            </section>

            <section className="border-b border-border py-8">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-[10px] text-primary">02</span>
                <h2 className="font-serif text-xl leading-tight">About you</h2>
              </div>

              <div className="mt-5">
                <label htmlFor="bio" className="label">
                  Short bio
                </label>
                <textarea
                  id="bio"
                  value={bio}
                  onChange={(event) => setBio(event.target.value)}
                  rows={5}
                  placeholder="What you work on, what you want next, and how you like to work."
                  className="textarea"
                />
                <p className="hint">Two or three sentences is enough.</p>
              </div>
            </section>

            <section className="border-b border-border py-8">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-[10px] text-primary">03</span>
                <h2 className="font-serif text-xl leading-tight">
                  Skills and interests
                </h2>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="skills" className="label">
                    Skills
                  </label>
                  <input
                    id="skills"
                    type="text"
                    value={skills}
                    onChange={(event) => setSkills(event.target.value)}
                    placeholder="TypeScript, Next.js, PostgreSQL"
                    className="input"
                  />
                  <p className="hint">Separate with commas.</p>
                </div>
                <div>
                  <label htmlFor="interests" className="label">
                    Interests
                  </label>
                  <input
                    id="interests"
                    type="text"
                    value={interests}
                    onChange={(event) => setInterests(event.target.value)}
                    placeholder="Backend, developer tools, data"
                    className="input"
                  />
                  <p className="hint">Used for matched roles.</p>
                </div>
              </div>
            </section>

            <section className="py-8">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-[10px] text-primary">04</span>
                <h2 className="font-serif text-xl leading-tight">Resume</h2>
              </div>

              <div className="mt-5">
                <label htmlFor="resumeUrl" className="label">
                  Resume link
                </label>
                <input
                  id="resumeUrl"
                  type="url"
                  value={resumeUrl}
                  onChange={(event) => setResumeUrl(event.target.value)}
                  placeholder="https://example.com/resume.pdf"
                  className="input"
                />
                <p className="hint">
                  A public link to a PDF or a hosted resume page. Required before
                  you can apply.
                </p>
              </div>
            </section>

            <div className="flex items-center justify-between gap-4 border-t border-border pt-6">
              <p className="text-[11px] leading-5 text-muted">
                Changes apply to future applications. Existing applications keep
                the resume you sent.
              </p>
              <button
                type="submit"
                disabled={saving}
                className="btn btn-primary shrink-0"
              >
                {saving ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    Saving…
                  </>
                ) : (
                  "Save profile"
                )}
              </button>
            </div>
          </form>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="panel p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card-secondary font-mono text-[12px]">
                  {initials(profile?.name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium">
                    {profile?.name || "Your name"}
                  </p>
                  <p className="truncate text-[11px] text-muted">
                    {profile?.email || "Email"}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-baseline justify-between">
                <span className="eyebrow">Profile strength</span>
                <span className="font-mono text-[12px] text-foreground">
                  {completeness}%
                </span>
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-card-secondary">
                <div
                  className="h-full bg-primary transition-[width] duration-300"
                  style={{ width: `${completeness}%` }}
                />
              </div>

              <ul className="mt-5 space-y-2.5 border-t border-border pt-4">
                {missing.map((item) => (
                  <li
                    key={item.label}
                    className="flex items-center gap-2 text-[12px]"
                  >
                    {item.done ? (
                      <Check
                        className="h-3.5 w-3.5 text-success"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    ) : (
                      <Minus
                        className="h-3.5 w-3.5 text-muted"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={item.done ? "text-muted" : "text-foreground"}
                    >
                      {item.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="mt-4 text-[11px] leading-5 text-muted">
              Your profile is visible to recruiters when you apply, and to
              administrators reviewing the board.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
