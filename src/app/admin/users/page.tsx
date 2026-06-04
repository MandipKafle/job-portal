"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, UserCheck, UserX, ShieldAlert } from "lucide-react";

export default function UserManagement() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<
    "all" | "candidate" | "recruiter" | "admin"
  >("all");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (res.ok) {
        setUsers(data.data);
      }
    } catch (err) {
      console.error("Error fetching users:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const toggleVerification = async (userId: string, currentStatus: boolean) => {
    setActionLoading(userId);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, isVerified: !currentStatus }),
      });
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) =>
            u._id === userId ? { ...u, isVerified: !currentStatus } : u,
          ),
        );
      }
    } catch (err) {
      console.error("Error updating verification:", err);
    } finally {
      setActionLoading(null);
    }
  };

  const changeRole = async (
    userId: string,
    newRole: "candidate" | "recruiter" | "admin",
  ) => {
    setActionLoading(userId);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role: newRole }),
      });
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u._id === userId ? { ...u, role: newRole } : u)),
        );
      } else {
        const j = await res.json().catch(() => ({}));
        alert(j.error || "Failed to change role");
      }
    } catch (err) {
      console.error("Error changing role:", err);
      alert("Network error while changing role");
    } finally {
      setActionLoading(null);
    }
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto text-white">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
        <p className="text-gray-400 mt-1">
          Audit credentials, roles, and toggle access verification levels.
        </p>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-[#1A1A1A] p-4 rounded-2xl border border-white/5">
        <div className="flex items-center gap-2 bg-[#111111] px-3.5 py-2 rounded-xl border border-white/10 w-full md:w-80">
          <Search className="w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-0 outline-none text-sm text-white placeholder-gray-500 w-full"
          />
        </div>

        <div className="flex gap-1 bg-[#111111] p-1 rounded-xl w-full md:w-auto">
          {(["all", "candidate", "recruiter", "admin"] as const).map((role) => (
            <button
              key={role}
              onClick={() => setRoleFilter(role)}
              className={`px-4 py-1.5 text-xs font-semibold rounded-lg capitalize cursor-pointer transition-all ${
                roleFilter === role
                  ? "bg-emerald-600 text-white"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-[#1A1A1A] border border-white/5 rounded-3xl overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-sm text-gray-400">
            Loading user database registry...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="py-20 text-center text-sm text-gray-400">
            No users found matching parameters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-gray-500 font-semibold bg-[#1F1F1F]/40">
                  <th className="p-4 pl-6">User Account</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Registered On</th>
                  <th className="p-4">Verification</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredUsers.map((user) => (
                  <tr
                    key={user._id}
                    className="hover:bg-white/5 transition-colors"
                  >
                    <td className="p-4 pl-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold text-xs uppercase">
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <span className="block font-semibold text-white">
                            {user.name}
                          </span>
                          <span className="block text-xs text-gray-500">
                            {user.email}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 capitalize">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          user.role === "admin"
                            ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                            : user.role === "recruiter"
                              ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                              : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-gray-400">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex items-center gap-1.5 text-xs font-medium ${
                            user.isVerified
                              ? "text-emerald-400"
                              : "text-gray-500"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${user.isVerified ? "bg-emerald-500" : "bg-gray-600"}`}
                          />
                          {user.isVerified
                            ? "Verified"
                            : "Pending Verification"}
                        </span>
                        <select
                          value={user.role}
                          onChange={(e) =>
                            changeRole(user._id, e.target.value as any)
                          }
                          className="bg-[#111111] border border-white/10 text-xs text-white rounded px-2 py-1"
                          disabled={actionLoading === user._id}
                        >
                          <option value="candidate">candidate</option>
                          <option value="recruiter">recruiter</option>
                          <option value="admin">admin</option>
                        </select>
                      </div>
                    </td>
                    <td className="p-4 pr-6 text-right">
                      {user.role !== "admin" && (
                        <button
                          disabled={actionLoading === user._id}
                          onClick={() =>
                            toggleVerification(user._id, user.isVerified)
                          }
                          className={`py-1.5 px-3 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                            user.isVerified
                              ? "border-gray-700 text-gray-400 hover:bg-gray-800"
                              : "border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                          } disabled:opacity-50`}
                        >
                          {actionLoading === user._id ? (
                            "Processing..."
                          ) : user.isVerified ? (
                            <span className="flex items-center gap-1">
                              <UserX className="w-3.5 h-3.5" /> Revoke
                            </span>
                          ) : (
                            <span className="flex items-center gap-1">
                              <UserCheck className="w-3.5 h-3.5" /> Verify
                            </span>
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
