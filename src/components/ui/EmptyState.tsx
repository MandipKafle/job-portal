import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center border border-border bg-card px-6 py-14 text-center">
      {Icon ? (
        <Icon
          className="h-6 w-6 text-muted"
          strokeWidth={1.5}
          aria-hidden="true"
        />
      ) : null}
      <h3 className="mt-4 font-serif text-xl leading-tight">{title}</h3>
      {description ? (
        <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
