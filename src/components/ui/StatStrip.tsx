import type { ReactNode } from "react";

export type StatItem = {
  label: string;
  value: ReactNode;
  hint?: string;
};

export default function StatStrip({ items }: { items: StatItem[] }) {
  return (
    <dl className="grid grid-cols-2 border-y border-border sm:grid-cols-4">
      {items.map((item, index) => (
        <div
          key={item.label}
          className={[
            "px-4 py-4 sm:px-5",
            index > 0 ? "border-l border-border" : "",
            index >= 2 ? "border-t border-border sm:border-t-0" : "",
            index === 0 ? "pl-0" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <dt className="eyebrow">{item.label}</dt>
          <dd className="mt-2 font-serif text-3xl leading-none tracking-[-0.02em]">
            {item.value}
          </dd>
          {item.hint ? (
            <p className="mt-2 text-[11px] leading-4 text-muted">{item.hint}</p>
          ) : null}
        </div>
      ))}
    </dl>
  );
}
