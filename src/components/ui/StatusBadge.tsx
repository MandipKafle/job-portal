type Tone = "neutral" | "success" | "warning" | "danger" | "info";

const STATUS_MAP: Record<string, { label: string; tone: Tone }> = {
  approved: { label: "Approved", tone: "success" },
  active: { label: "Active", tone: "success" },
  accepted: { label: "Accepted", tone: "success" },
  offered: { label: "Offered", tone: "success" },
  connected: { label: "Connected", tone: "success" },
  verified: { label: "Verified", tone: "success" },
  pending: { label: "Pending", tone: "warning" },
  admin_review: { label: "Admin review", tone: "warning" },
  applied: { label: "Applied", tone: "neutral" },
  forwarded: { label: "Forwarded", tone: "info" },
  reviewing: { label: "Reviewing", tone: "info" },
  interviewing: { label: "Interviewing", tone: "info" },
  rejected: { label: "Rejected", tone: "danger" },
  disconnected: { label: "Disconnected", tone: "danger" },
  unverified: { label: "Unverified", tone: "neutral" },
};

export default function StatusBadge({
  status,
  label,
}: {
  status?: string | null;
  label?: string;
}) {
  const key = (status || "").toLowerCase();
  const config = STATUS_MAP[key] ?? {
    label: label || status || "Unknown",
    tone: "neutral" as Tone,
  };

  const toneClass = config.tone === "neutral" ? "" : `badge-${config.tone}`;

  return <span className={`badge ${toneClass}`}>{label || config.label}</span>;
}
