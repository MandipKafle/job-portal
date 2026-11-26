export function formatSalary(job: {
  salaryMin?: number | string | null;
  salaryMax?: number | string | null;
}): string {
  const min = Number(job?.salaryMin);
  const max = Number(job?.salaryMax);

  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    return "Salary not listed";
  }

  const format = (value: number) =>
    value >= 1000 ? `$${Math.round(value / 1000)}k` : `$${Math.round(value)}`;

  return `${format(min)} – ${format(max)}`;
}

export function formatDate(value?: string | Date | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatTime(value?: string | Date | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function initials(name?: string | null): string {
  if (!name) return "—";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "—";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
