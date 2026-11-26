"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import AuthShell from "@/components/AuthShell";
import Alert from "@/components/ui/Alert";

export default function Login() {
  const [role, setRole] = useState<"candidate" | "recruiter" | "admin">(
    "candidate",
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Login failed.");
      }

      if (data.data.role !== role) {
        throw new Error(
          `This account signs in as a ${data.data.role}. Switch the role above and try again.`,
        );
      }

      document.cookie = `user-role=${role}; path=/`;
      window.location.href = `/${role}`;
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "An error occurred during sign in.",
      );
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Good work starts with a clear conversation."
      description="Sign in to review applications, reply to hiring teams, and keep your search in one place. No dashboards full of numbers you did not ask for."
    >
      <div>
        <p className="eyebrow">Sign in</p>
        <h1 className="mt-2 font-serif text-3xl leading-tight tracking-[-0.02em]">
          Welcome back.
        </h1>
        <p className="mt-2 text-[13px] leading-6 text-muted">
          Choose your role, then use the email and password on your account.
        </p>
      </div>

      {errorMsg ? (
        <div className="mt-5">
          <Alert tone="danger">{errorMsg}</Alert>
        </div>
      ) : null}

      <div className="mt-6">
        <span className="label">I am signing in as</span>
        <div
          className="grid grid-cols-3 gap-1 rounded-[6px] border border-border bg-card p-1"
          role="group"
          aria-label="Account role"
        >
          {(["candidate", "recruiter", "admin"] as const).map((option) => (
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

        <div>
          <label htmlFor="password" className="label">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
            className="input"
          />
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
              Signing in…
            </>
          ) : (
            `Sign in as ${role.charAt(0).toUpperCase() + role.slice(1)}`
          )}
        </button>
      </form>

      <p className="mt-6 text-[12px] text-muted">
        New to HireWave?{" "}
        <Link href="/register" className="link font-medium">
          Create an account
        </Link>
        .
      </p>
    </AuthShell>
  );
}
