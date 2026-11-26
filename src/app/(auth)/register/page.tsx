"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import AuthShell from "@/components/AuthShell";
import Alert from "@/components/ui/Alert";

export default function Register() {
  const [role, setRole] = useState<"candidate" | "recruiter">("candidate");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role, companyName }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Registration failed.");
      }

      const loginRes = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const loginData = await loginRes.json();
      if (!loginRes.ok) {
        throw new Error(loginData.error || "Failed to login automatically.");
      }

      document.cookie = `user-role=${role}; path=/`;
      window.location.href = `/${role}`;
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "An error occurred during account creation.",
      );
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Create an account"
      title="A short profile beats a long cover letter."
      description="Tell us what you work on and what you want next. Recruiters post roles the same way: plainly, with a salary range and a real person on the other end."
    >
      <div>
        <p className="eyebrow">Register</p>
        <h1 className="mt-2 font-serif text-3xl leading-tight tracking-[-0.02em]">
          Create an account.
        </h1>
        <p className="mt-2 text-[13px] leading-6 text-muted">
          It takes about a minute. You can fill in the rest of your profile
          afterward.
        </p>
      </div>

      {errorMsg ? (
        <div className="mt-5">
          <Alert tone="danger">{errorMsg}</Alert>
        </div>
      ) : null}

      <div className="mt-6">
        <span className="label">I am joining as</span>
        <div
          className="grid grid-cols-2 gap-1 rounded-[6px] border border-border bg-card p-1"
          role="group"
          aria-label="Account role"
        >
          {(["candidate", "recruiter"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setRole(option)}
              aria-pressed={role === option}
              className={`rounded-[4px] py-2 text-[12px] font-medium capitalize transition-colors ${
                role === option
                  ? "bg-foreground text-background"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label htmlFor="name" className="label">
            Full name
          </label>
          <input
            id="name"
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Jordan Lee"
            className="input"
          />
        </div>

        <div>
          <label htmlFor="email" className="label">
            Email address
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="input"
          />
        </div>

        {role === "recruiter" ? (
          <div>
            <label htmlFor="companyName" className="label">
              Company name
            </label>
            <input
              id="companyName"
              type="text"
              required
              autoComplete="organization"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Northwind Labs"
              className="input"
            />
          </div>
        ) : null}

        <div>
          <label htmlFor="password" className="label">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            className="input"
          />
          <p className="hint">Use at least 6 characters.</p>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="btn btn-primary btn-block btn-lg mt-2"
        >
          {isLoading ? (
            <>
              <Loader2
                className="h-4 w-4 animate-spin"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              Creating account…
            </>
          ) : (
            "Create account"
          )}
        </button>
      </form>

      <p className="mt-6 text-[12px] text-muted">
        Already have an account?{" "}
        <Link href="/login" className="link font-medium">
          Sign in
        </Link>
        .
      </p>
    </AuthShell>
  );
}
