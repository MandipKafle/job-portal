"use client";

import { useEffect, useState } from "react";

export default function CandidateApplicationsPage() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const res = await fetch("/api/applications");
        const json = await res.json();
        if (!mounted) return;
        if (json && json.success)
          setApplications(Array.isArray(json.data) ? json.data : []);
      } catch (err) {
        console.error(err);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="text-white">
      <h2 className="text-2xl font-bold mb-4">My Applications</h2>
      {loading ? (
        <div className="text-gray-400">Loading…</div>
      ) : applications.length === 0 ? (
        <div className="text-gray-400">
          You haven't applied to any jobs yet.
        </div>
      ) : (
        <ul className="space-y-3">
          {applications.map((a) => (
            <li
              key={a._id || a.id}
              className="bg-[#0D0D0D] p-3 rounded border border-white/5"
            >
              <div className="font-semibold">
                {a.jobId?.title || a.title || "Unknown role"}
              </div>
              <div className="text-xs text-gray-400">Status: {a.status}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
