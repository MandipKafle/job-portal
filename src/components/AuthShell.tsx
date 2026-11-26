import type { ReactNode } from "react";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";

export default function AuthShell({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-screen bg-background text-foreground lg:grid-cols-2">
      <aside className="hidden flex-col justify-between bg-contrast p-10 text-contrast-foreground lg:flex xl:p-14">
        <Logo tone="contrast" label="Hiring desk" />

        <div className="max-w-md py-10">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-contrast-muted">
            {eyebrow}
          </p>
          <p className="mt-5 font-serif text-[42px] leading-[1.08] tracking-[-0.02em]">
            {title}
          </p>
          <p className="mt-5 text-[14px] leading-7 text-contrast-muted">
            {description}
          </p>

          <ol className="mt-10 space-y-4 border-t border-contrast-border pt-6">
            <li className="flex gap-4">
              <span className="font-mono text-[11px] text-contrast-muted">
                01
              </span>
              <p className="text-[12px] leading-5 text-contrast-muted">
                One account for applications, saved roles, and messages.
              </p>
            </li>
            <li className="flex gap-4">
              <span className="font-mono text-[11px] text-contrast-muted">
                02
              </span>
              <p className="text-[12px] leading-5 text-contrast-muted">
                Every posting is reviewed before it reaches the board.
              </p>
            </li>
            <li className="flex gap-4">
              <span className="font-mono text-[11px] text-contrast-muted">
                03
              </span>
              <p className="text-[12px] leading-5 text-contrast-muted">
                No sponsored placements, no expired listings.
              </p>
            </li>
          </ol>
        </div>

        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-contrast-muted">
          © {new Date().getFullYear()} HireWave
        </p>
      </aside>

      <div className="relative flex flex-col">
        <div className="flex items-center justify-between p-5 lg:hidden">
          <Logo />
          <ThemeToggle />
        </div>
        <div className="absolute right-6 top-6 hidden lg:block">
          <ThemeToggle />
        </div>

        <div className="flex flex-1 items-center justify-center px-5 pb-12 pt-4 sm:px-8 lg:pt-12">
          <div className="w-full max-w-[420px]">{children}</div>
        </div>
      </div>
    </div>
  );
}
