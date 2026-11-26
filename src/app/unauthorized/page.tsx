import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import Logo from "@/components/Logo";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-foreground">
      <div className="mb-8">
        <Logo />
      </div>
      <div className="max-w-md text-center">
        <ShieldAlert
          className="mx-auto h-8 w-8 text-muted"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <p className="eyebrow mt-5">Access</p>
        <h1 className="mt-2 font-serif text-3xl leading-tight tracking-[-0.02em]">
          You don’t have access to that page.
        </h1>
        <p className="mt-3 text-[13px] leading-6 text-muted">
          Sign in with the right account, or go back to the home page.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/login" className="btn btn-primary">
            Sign in
          </Link>
          <Link href="/" className="btn btn-secondary">
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
