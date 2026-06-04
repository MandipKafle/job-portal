'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, ArrowRight, CheckCircle, FileText, User, Mail, Calendar } from 'lucide-react';

export default function ApplicationModeration() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'applied' | 'forwarded' | 'accepted' | 'rejected'>('all');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchApplications = async () => {
    try {
      const res = await fetch('/api/applications');
      const data = await res.json();
      if (res.ok) {
        setApplications(data.data);
      }
    } catch (err) {
      console.error('Error fetching applications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleForward = async (appId: string) => {
    setActionLoading(appId);
    try {
      const res = await fetch(`/api/admin/applications/${appId}/forward`, {
        method: 'PATCH',
      });
      if (res.ok) {
        setApplications(prev =>
          prev.map(app => (app._id === appId ? { ...app, status: 'forwarded' } : app))
        );
      }
    } catch (err) {
      console.error('Error forwarding application:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const filteredApps = applications.filter(app => {
    const jobTitle = app.jobId?.title || '';
    const candidateName = app.candidateId?.name || '';
    const candidateEmail = app.candidateId?.email || '';
    const matchesSearch =
      jobTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      candidateName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      candidateEmail.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto text-white">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Applications Management</h1>
        <p className="text-gray-400 mt-1">Review candidate profiles, screen job submissions, and forward applications to recruiters.</p>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-[#1A1A1A] p-4 rounded-2xl border border-white/5">
        <div className="flex items-center gap-2 bg-[#111111] px-3.5 py-2 rounded-xl border border-white/10 w-full md:w-80">
          <Search className="w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search candidate, job title..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="bg-transparent border-0 outline-none text-sm text-white placeholder-gray-500 w-full"
          />
        </div>

        <div className="flex gap-1 bg-[#111111] p-1 rounded-xl w-full md:w-auto overflow-x-auto">
          {(['all', 'applied', 'forwarded', 'accepted', 'rejected'] as const).map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize cursor-pointer transition-all ${
                statusFilter === status ? 'bg-emerald-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {status === 'applied' ? 'Pending Admin' : status}
            </button>
          ))}
        </div>
      </div>

      {/* Applications list */}
      {loading ? (
        <div className="py-20 text-center text-sm text-gray-400 bg-[#1A1A1A] rounded-3xl border border-white/5">
          Loading applications log registry...
        </div>
      ) : filteredApps.length === 0 ? (
        <div className="py-20 text-center text-sm text-gray-400 bg-[#1A1A1A] rounded-3xl border border-white/5">
          No applications found matching parameters.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredApps.map(app => (
            <div
              key={app._id}
              className="bg-[#1A1A1A] border border-white/5 hover:border-white/10 p-6 rounded-3xl transition-all flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${
                    app.status === 'applied'
                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse'
                      : app.status === 'forwarded'
                        ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                        : app.status === 'accepted'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                  }`}>
                    {app.status === 'applied' ? 'Pending Review' : app.status}
                  </span>
                  <span className="text-xs text-gray-500">Submitted on {new Date(app.createdAt).toLocaleDateString()}</span>
                </div>

                <div className="mt-3">
                  <h3 className="text-xl font-bold text-white">{app.jobId?.title || 'Unknown Role'}</h3>
                  <span className="block text-sm font-semibold text-gray-400 mt-0.5">{app.jobId?.company || 'Unknown Company'}</span>
                </div>

                {/* Candidate Info Card */}
                <div className="mt-4 p-4 rounded-2xl bg-[#111111]/30 border border-white/5 flex flex-col md:flex-row gap-4 justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-white">
                      <User className="w-4 h-4 text-emerald-400" /> {app.candidateId?.name}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-1">
                      <Mail className="w-3.5 h-3.5 text-gray-500" /> {app.candidateId?.email}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-start md:self-center">
                    {app.resumeUrl && (
                      <a
                        href={app.resumeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="py-1.5 px-3 rounded-lg text-xs font-semibold bg-white/5 hover:bg-white/10 text-white flex items-center gap-1 border border-white/10 transition-all"
                      >
                        <FileText className="w-3.5 h-3.5 text-gray-400" /> View Resume
                      </a>
                    )}
                  </div>
                </div>

                {app.coverLetter && (
                  <div className="mt-3 text-xs text-gray-400 bg-[#111111]/10 p-3 rounded-xl border border-white/5 italic">
                    &ldquo;{app.coverLetter}&rdquo;
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center shrink-0 w-full lg:w-auto">
                {app.status === 'applied' ? (
                  <button
                    disabled={actionLoading !== null}
                    onClick={() => handleForward(app._id)}
                    className="w-full lg:w-48 py-2.5 px-4 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                  >
                    {actionLoading === app._id ? (
                      'Forwarding...'
                    ) : (
                      <>
                        <span>Forward to Recruiter</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                ) : (
                  <span className="text-xs font-semibold text-gray-500 border border-white/5 px-3 py-2 rounded-xl">
                    Processed / Forwarded
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
