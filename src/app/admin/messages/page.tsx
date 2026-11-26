import Link from "next/link";
import { MessageSquare } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";

export default function AdminMessagesPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Admin / Messages"
        title="Messages."
        description="Administrators do not participate in candidate-recruiter conversations."
      />
      <EmptyState
        icon={MessageSquare}
        title="Messaging is handled by candidates and recruiters."
        description="If you need to review an application, use the applications queue."
        action={
          <Link href="/admin/applications" className="btn btn-secondary btn-sm">
            Go to applications
          </Link>
        }
      />
    </div>
  );
}
