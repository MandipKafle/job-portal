import MessagesWorkspace from "@/components/MessagesWorkspace";

export default function CandidateMessagesPage() {
  return (
    <div>
      <h1 className="sr-only">Messages</h1>
      <MessagesWorkspace role="candidate" />
    </div>
  );
}
