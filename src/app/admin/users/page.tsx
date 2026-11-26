"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import StatusBadge from "@/components/ui/StatusBadge";
import Alert from "@/components/ui/Alert";
import EmptyState from "@/components/ui/EmptyState";
import { formatDate } from "@/lib/format";

type User = {
  _id: string;
  name: string;
  email: string;
  role: "candidate" | "recruiter" | "admin";
  isVerified?: boolean;
  createdAt?: string;
};

type Notice = { tone: "success" | "danger"; text: string };

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/users");
        const json = await res.json();
        if (!mounted) return;
        if (!res.ok || !json?.success) {
          throw new Error(json?.error || "Could not load users.");
        }
        setUsers(Array.isArray(json.data) ? json.data : []);
      } catch (err: unknown) {
        if (mounted) {
          setNotice({
            tone: "danger",
            text: err instanceof Error ? err.message : "Could not load users.",
          });
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return users.filter((user) => {
      const matchesSearch =
        !query ||
        [user.name, user.email].join(" ").toLowerCase().includes(query);
      const matchesRole = roleFilter === "all" || user.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [users, searchQuery, roleFilter]);

  const patchUser = async (
    userId: string,
    body: Record<string, unknown>,
    successText: string,
  ) => {
    setActionLoading(userId);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, ...body }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Could not update user.");
      }
      setUsers((prev) =>
        prev.map((user) => (user._id === userId ? json.data : user)),
      );
      setNotice({ tone: "success", text: successText });
    } catch (err: unknown) {
      setNotice({
        tone: "danger",
        text: err instanceof Error ? err.message : "Could not update user.",
      });
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Admin / Users"
        title="Users."
        description={
          loading
            ? "Loading users."
            : `${filtered.length} of ${users.length} users shown.`
        }
      />

      {notice ? <Alert tone={notice.tone}>{notice.text}</Alert> : null}

      <div className="flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <label htmlFor="user-search" className="sr-only">
            Search users
          </label>
          <input
            id="user-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Name or email"
            className="input pl-9"
          />
        </div>
        <div>
          <label htmlFor="role-filter" className="sr-only">
            Filter by role
          </label>
          <select
            id="role-filter"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="select sm:w-44"
          >
            <option value="all">All roles</option>
            <option value="candidate">Candidate</option>
            <option value="recruiter">Recruiter</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="border-y border-border py-12 text-center text-[13px] text-muted">
          Loading users…
        </p>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No users found."
          description="Try adjusting your search or role filter."
        />
      ) : (
        <div className="panel overflow-x-auto">
          <table className="table min-w-[820px]">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Verified</th>
                <th>Joined</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => (
                <tr key={user._id}>
                  <td>
                    <span className="block font-medium text-foreground">
                      {user.name}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-muted">
                      {user.email}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <span className="badge">{user.role}</span>
                      <label htmlFor={`role-${user._id}`} className="sr-only">
                        Change role for {user.name}
                      </label>
                      <select
                        id={`role-${user._id}`}
                        value={user.role}
                        disabled={actionLoading === user._id}
                        onChange={(e) =>
                          patchUser(
                            user._id,
                            { role: e.target.value },
                            `Role updated for ${user.name}.`,
                          )
                        }
                        className="select h-8 w-32 px-2 text-[11px]"
                      >
                        <option value="candidate">candidate</option>
                        <option value="recruiter">recruiter</option>
                        <option value="admin">admin</option>
                      </select>
                    </div>
                  </td>
                  <td>
                    <StatusBadge
                      status={user.isVerified ? "verified" : "unverified"}
                    />
                  </td>
                  <td className="num">{formatDate(user.createdAt)}</td>
                  <td>
                    <div className="flex justify-end">
                      {user.role !== "admin" ? (
                        <button
                          type="button"
                          disabled={actionLoading === user._id}
                          onClick={() =>
                            patchUser(
                              user._id,
                              { isVerified: !user.isVerified },
                              user.isVerified
                                ? `Verification revoked for ${user.name}.`
                                : `${user.name} verified.`,
                            )
                          }
                          className="btn btn-secondary btn-sm"
                        >
                          {actionLoading === user._id
                            ? "Saving…"
                            : user.isVerified
                              ? "Revoke"
                              : "Verify"}
                        </button>
                      ) : (
                        <span className="text-[11px] text-muted">—</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
