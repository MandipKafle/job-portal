import Link from "next/link";

type LogoProps = {
  href?: string;
  label?: string;
  tone?: "default" | "contrast";
  compact?: boolean;
};

export default function Logo({
  href = "/",
  label,
  tone = "default",
  compact = false,
}: LogoProps) {
  const markClasses =
    tone === "contrast"
      ? "bg-contrast-foreground text-contrast"
      : "bg-foreground text-background";
  const wordClasses =
    tone === "contrast" ? "text-contrast-foreground" : "text-foreground";
  const labelClasses =
    tone === "contrast" ? "text-contrast-muted" : "text-muted";

  return (
    <Link href={href} className="inline-flex items-center gap-2.5">
      <span
        className={`flex h-7 w-7 items-center justify-center rounded-[4px] font-serif text-[15px] leading-none ${markClasses}`}
        aria-hidden="true"
      >
        H
      </span>
      <span className="flex items-baseline gap-2">
        <span
          className={`font-serif text-[19px] leading-none tracking-[-0.02em] ${wordClasses}`}
        >
          HireWave
        </span>
        {!compact && label ? (
          <span
            className={`font-mono text-[9px] uppercase tracking-[0.18em] ${labelClasses}`}
          >
            {label}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
