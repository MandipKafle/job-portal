'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, PlusCircle, Trash2, MapPin, DollarSign } from 'lucide-react';

export default function ManageJobs() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'approved' | 'pending' | 'rejected'>('all');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchJobs = async () => {
    try {
      const res = await fetch('/api/jobs?own=true');
      const data = await res.json();
      if (res.ok) {
        setJobs(data.data);
      }
    } catch (err) {
      console.error('Error fetching jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleDelete = async (jobId: string) => {
    if (!confirm('Are you sure you want to permanently delete this job posting?')) return;
    setActionLoading(jobId);
    try {
      const res = await fetch(`/api/jobs/${jobId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setJobs(prev => prev.filter(j => j._id !== jobId));
      }
    } catch (err) {
      console.error('Error deleting job:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const filteredJobs = jobs.filter(job => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || job.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto text-white">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Manage Jobs</h1>
          <p className="text-gray-400 mt-1">Audit status, view applications, and manage all your active and pending job listings.</p>
        </div>
        <Link 
          href="/recruiter/jobs/new"
          className="gradient-bg text-black font-semibold text-sm px-5 py-2.5 rounded-full hover:brightness-110 shadow-md shadow-amber-500/10 transition-all hover:scale-105 flex items-center gap-2"
        >
          <PlusCircle className="w-4 h-4" />
          Create Job Post
        </Link>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-[#1A1A1A] p-4 rounded-2xl border border-white/5">
        <div className="flex items-center gap-2 bg-[#111111] px-3.5 py-2 rounded-xl border border-white/10 w-full md:w-80">
          <Search className="w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search by title, location..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="bg-transparent border-0 outline-none text-sm text-white placeholder-gray-500 w-full"
          />
        </div>

        <div className="flex gap-1 bg-[#111111] p-1 rounded-xl w-full md:w-auto overflow-x-auto">
          {(['all', 'approved', 'pending', 'rejected'] as const).map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-1.5 text-xs font-semibold rounded-lg capitalize cursor-pointer transition-all ${
                statusFilter === status ? 'bg-emerald-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Jobs table list */}
      <div className="bg-[#1A1A1A] border border-white/5 rounded-3xl overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-sm text-gray-400">Loading your job postings...</div>
        ) : filteredJobs.length === 0 ? (
          <div className="py-20 text-center text-sm text-gray-400">No job postings found matching parameters.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-gray-500 font-semibold bg-[#1F1F1F]/40">
                  <th className="p-4 pl-6">Job Listing</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">Compensation</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredJobs.map(job => (
                  <tr key={job._id} className="hover:bg-white/5 transition-colors">
                    <td className="p-4 pl-6">
                      <div>
                        <span className="block font-semibold text-white">{job.title}</span>
                        <span className="block text-xs text-gray-500">{job.company}</span>
                      </div>
                    </td>
                    <td className="p-4 text-gray-300">
                      <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-gray-500" /> {job.location}</span>
                    </td>
                    <td className="p-4 text-gray-300">
                      <span className="flex items-center gap-0.5">
                        <DollarSign className="w-3.5 h-3.5 text-gray-500" /> 
                        ${(job.salaryMin / 1000).toFixed(0)}k - ${(job.salaryMax / 1000).toFixed(0)}k
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        job.status === 'approved'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : job.status === 'pending'
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}>
                        {job.status}
                      </span>
                    </td>
                    <td className="p-4 pr-6 text-right">
                      <button
                        disabled={actionLoading === job._id}
                        onClick={() => handleDelete(job._id)}
                        className="py-1.5 px-3 rounded-lg text-xs font-bold border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 transition-all cursor-pointer inline-flex items-center gap-1 disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {actionLoading === job._id ? 'Deleting...' : 'Delete'}
                      </button>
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
