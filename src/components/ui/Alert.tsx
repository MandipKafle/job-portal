import type { ReactNode } from "react";

type AlertTone = "info" | "success" | "warning" | "danger";

export default function Alert({
  tone = "info",
  children,
}: {
  tone?: AlertTone;
  children: ReactNode;
}) {
  return (
    <div
      className={`alert alert-${tone}`}
      role={tone === "danger" ? "alert" : "status"}
    >
      {children}
    </div>
  );
}
