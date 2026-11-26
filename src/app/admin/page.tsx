"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Activity, Database, FileText, ShieldAlert, Users } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import StatStrip from "@/components/ui/StatStrip";
import Alert from "@/components/ui/Alert";

type Stats = {
  totalUsers: number;
  activeJobs: number;
  pendingJobs: number;
  totalJobs: number;
  totalApplications: number;
};

type Telemetry = {
  dbStatus: string;
  poolSize: string;
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [telemetry, setTelemetry] = useState<Telemetry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [diagnosticsMsg, setDiagnosticsMsg] = useState(
    "Awaiting diagnostic request.",
  );
  const [diagnosticsLoading, setDiagnosticsLoading] = useState<string | null>(
    null,
  );

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/stats");
        const json = await res.json();
        if (!mounted) return;
        if (!res.ok || !json?.success) {
          throw new Error(json?.error || "Could not load admin stats.");
        }
        setStats(json.data?.stats || null);
        setTelemetry(json.data?.telemetry || null);
      } catch (err: unknown) {
        if (mounted) {
          setError(
            err instanceof Error ? err.message : "Could not load admin stats.",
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

  const runDiagnostic = async (action: "health" | "audit", label: string) => {
    setDiagnosticsLoading(action);
    try {
      const res = await fetch("/api/admin/diagnostics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Diagnostic failed.");
      }
      setDiagnosticsMsg(`[${label}] ${json.message || "Success"}`);
    } catch (err: unknown) {
      setDiagnosticsMsg(
        `[${label}] Error: ${err instanceof Error ? err.message : "Diagnostic failed."}`,
      );
    } finally {
      setDiagnosticsLoading(null);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Admin / Overview"
        title="The board, at a glance."
        description="Live counts, system status, and the moderation queues that keep the board honest."
      />

      {error ? <Alert tone="danger">{error}</Alert> : null}

      <StatStrip
        items={[
          { label: "Users", value: loading ? "—" : (stats?.totalUsers ?? 0) },
          {
            label: "Approved jobs",
            value: loading ? "—" : (stats?.activeJobs ?? 0),
          },
          {
            label: "Pending review",
            value: loading ? "—" : (stats?.pendingJobs ?? 0),
          },
          {
            label: "Applications",
            value: loading ? "—" : (stats?.totalApplications ?? 0),
          },
        ]}
      />

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <section className="space-y-6">
          <div className="panel">
            <div className="panel-header">
              <h2 className="text-[13px] font-medium">Diagnostics</h2>
              <span className="font-mono text-[10px] text-muted">
                Real checks only
              </span>
            </div>
            <div className="panel-body space-y-4">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={diagnosticsLoading !== null}
                  onClick={() => runDiagnostic("health", "Cluster health")}
                  className="btn btn-secondary btn-sm"
                >
                  <Activity
                    className="h-3.5 w-3.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  {diagnosticsLoading === "health"
                    ? "Checking…"
                    : "Check cluster health"}
                </button>
                <button
                  type="button"
                  disabled={diagnosticsLoading !== null}
                  onClick={() => runDiagnostic("audit", "Stale jobs audit")}
                  className="btn btn-secondary btn-sm"
                >
                  <ShieldAlert
                    className="h-3.5 w-3.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  {diagnosticsLoading === "audit"
                    ? "Auditing…"
                    : "Audit stale jobs"}
                </button>
              </div>

              <div
                className="min-h-32 rounded-[6px] border border-contrast-border bg-contrast p-4 font-mono text-[11px] leading-6 text-contrast-foreground"
                aria-live="polite"
              >
                {diagnosticsMsg}
              </div>
            </div>
          </div>
        </section>

        <aside className="space-y-6">
          <div className="panel">
            <div className="panel-header">
              <h2 className="text-[13px] font-medium">System</h2>
            </div>
            <div className="divide-y divide-border px-4">
              <div className="flex items-center justify-between py-3">
                <span className="flex items-center gap-2 text-[12px] text-muted">
                  <Database
                    className="h-3.5 w-3.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  Database
                </span>
                <span className="font-mono text-[11px] text-foreground">
                  {loading ? "—" : telemetry?.dbStatus || "Unknown"}
                </span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-[12px] text-muted">Pool</span>
                <span className="font-mono text-[11px] text-foreground">
                  {loading ? "—" : telemetry?.poolSize || "Unknown"}
                </span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-[12px] text-muted">Total jobs</span>
                <span className="font-mono text-[11px] text-foreground">
                  {loading ? "—" : (stats?.totalJobs ?? 0)}
                </span>
              </div>
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <h2 className="text-[13px] font-medium">Queues</h2>
            </div>
            <div className="divide-y divide-border">
              <Link
                href="/admin/users"
                className="flex items-center justify-between px-4 py-3 text-[12px] text-muted transition-colors hover:bg-card-secondary hover:text-foreground"
              >
                <span className="flex items-center gap-2">
                  <Users className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  Users
                </span>
                <span className="font-mono text-[10px]">{stats?.totalUsers ?? "—"}</span>
              </Link>
              <Link
                href="/admin/jobs"
                className="flex items-center justify-between px-4 py-3 text-[12px] text-muted transition-colors hover:bg-card-secondary hover:text-foreground"
              >
                <span className="flex items-center gap-2">
                  <ShieldAlert className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  Job moderation
                </span>
                <span className="font-mono text-[10px]">{stats?.pendingJobs ?? "—"}</span>
              </Link>
              <Link
                href="/admin/applications"
                className="flex items-center justify-between px-4 py-3 text-[12px] text-muted transition-colors hover:bg-card-secondary hover:text-foreground"
              >
                <span className="flex items-center gap-2">
                  <FileText className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  Applications
                </span>
                <span className="font-mono text-[10px]">{stats?.totalApplications ?? "—"}</span>
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
