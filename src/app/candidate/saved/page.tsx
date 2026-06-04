"use client";

import { useEffect, useState } from "react";

export default function CandidateSavedPage() {
  const [saved, setSaved] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const res = await fetch("/api/saved");
        const json = await res.json();
        if (!mounted) return;
        if (json && json.success) {
          // json.data are SavedJob documents populated with jobId
          const arr = Array.isArray(json.data) ? json.data : [];
          setSaved(arr);
        }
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

  function remove(id: string) {
    (async () => {
      try {
        await fetch(`/api/saved?jobId=${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
        setSaved((prev) =>
          prev.filter(
            (s) =>
              (s.jobId?._id || s.jobId?._id || s._id || s.id) !== id &&
              (s._id || s.id) !== id,
          ),
        );
      } catch (err) {
        console.error("Failed to remove saved job", err);
      }
    })();
  }

  return (
    <div className="text-white">
      <h2 className="text-2xl font-bold mb-4">Saved Postings</h2>
      {loading ? (
        <div className="text-gray-400">Loading…</div>
      ) : saved.length === 0 ? (
        <div className="text-gray-400">You have no saved jobs.</div>
      ) : (
        <ul className="space-y-3">
          {saved.map((s) => {
            const job = s.jobId || s;
            const jobId = job._id || job.id || s._id || s.id;
            return (
              <li
                key={jobId}
                className="bg-[#0D0D0D] p-3 rounded border border-white/5 flex justify-between items-center"
              >
                <div>
                  <div className="font-semibold">{job.title || job.role}</div>
                  <div className="text-xs text-gray-400">{job.company}</div>
                </div>
                <div>
                  <button
                    onClick={() => remove(jobId)}
                    className="py-1 px-2 bg-rose-500/10 rounded text-rose-400 text-xs"
                  >
                    Remove
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
