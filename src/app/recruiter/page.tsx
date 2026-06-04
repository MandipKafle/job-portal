'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { LayoutDashboard, PlusCircle, Users, Briefcase, FileText, CheckCircle, Clock } from 'lucide-react';

export default function RecruiterDashboard() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      // 1. Fetch jobs
      const jobsRes = await fetch('/api/jobs?own=true');
      const jobsData = await jobsRes.json();
      
      // 2. Fetch applications
      const appsRes = await fetch('/api/applications');
      const appsData = await appsRes.json();

      if (jobsRes.ok) {
        // Filter jobs to show only recruiter's own posts
        // (the backend /api/jobs returns all approved + recruiter's posts.
        // We'll show their postings here. In a real system we check recruiterId,
        // but since backend filters it, we can display all jobs that recruiter can see
        // or just display the recruiter's posts by checking status or filter)
        // Let's filter to posts that belong to recruiter or just display posts.
        // Wait, the API returns recruiter's pending/rejected + all approved.
        // Let's display all returned posts.
        setJobs(jobsData.data || []);
      }
      if (appsRes.ok) {
        setApplications(appsData.data || []);
      }
    } catch (err) {
      console.error('Error fetching recruiter dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Compute Stats
  const activePostings = jobs.filter(j => j.status === 'approved').length;
  const pendingPostings = jobs.filter(j => j.status === 'pending').length;
  const totalApplicants = applications.length;
  const acceptedOffers = applications.filter(a => a.status === 'accepted').length;

  const stats = [
    { title: 'Active Postings', value: loading ? '...' : activePostings, change: `${pendingPostings} pending review`, status: pendingPostings > 0 ? 'active' : 'normal' },
    { title: 'Total Applicants', value: loading ? '...' : totalApplicants, change: 'Forwarded for your review', status: 'growth' },
    { title: 'Interviews Accepted', value: loading ? '...' : acceptedOffers, change: `${applications.filter(a => a.status === 'forwarded').length} in review`, status: 'success' },
    { title: 'Offer Rate', value: loading ? '...' : totalApplicants > 0 ? `${Math.round((acceptedOffers / totalApplicants) * 100)}%` : '0%', change: 'Accepted applications ratio', status: 'success' },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 25 } }
  } as any;

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto text-white">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Hiring Dashboard</h1>
          <p className="text-gray-400 mt-1">Review applicant profiles, manage listings, and publish new roles.</p>
        </div>
        <Link 
          href="/recruiter/jobs/new"
          className="gradient-bg text-black font-semibold text-sm px-6 py-3 rounded-full hover:brightness-110 shadow-md shadow-amber-500/10 transition-all hover:scale-105 flex items-center gap-2"
        >
          <PlusCircle className="w-4 h-4" />
          Publish New Job Listing
        </Link>
      </div>

      {/* Stats Grid */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {stats.map((s, idx) => (
          <motion.div
            key={idx}
            variants={itemVariants}
            whileHover={{ scale: 1.03, y: -2 }}
            className="bg-[#1A1A1A] p-6 rounded-3xl border border-white/5 shadow-md flex flex-col justify-between"
          >
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase tracking-wider">{s.title}</span>
              <span className="block text-3xl font-bold text-white mt-2">{s.value}</span>
            </div>
            <div className="flex items-center gap-2 mt-4 text-xs font-semibold text-gray-400">
              <span className={`w-2 h-2 rounded-full ${s.status === 'success' ? 'bg-emerald-500' : 'bg-[#F4B400]'}`} />
              {s.change}
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Main content split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side - Active Jobs */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="bg-[#1A1A1A] p-6 rounded-3xl border border-white/5">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-white">Your Recent Job Postings</h3>
              <Link href="/recruiter/jobs" className="text-xs text-[#F4B400] hover:underline font-semibold">View All</Link>
            </div>
            {loading ? (
              <div className="py-10 text-center text-sm text-gray-400">Loading jobs...</div>
            ) : jobs.length === 0 ? (
              <div className="py-10 text-center text-sm text-gray-400">No job postings created yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 text-gray-500">
                      <th className="pb-3 font-semibold">Job Title</th>
                      <th className="pb-3 font-semibold">Location</th>
                      <th className="pb-3 font-semibold text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {jobs.slice(0, 5).map((job) => (
                      <tr key={job._id} className="hover:bg-white/5 transition-colors">
                        <td className="py-3.5 font-semibold text-white">
                          <div>
                            <span className="block">{job.title}</span>
                            <span className="block text-xs text-gray-500 font-normal">{job.company}</span>
                          </div>
                        </td>
                        <td className="py-3.5 text-gray-400">{job.location}</td>
                        <td className="py-3.5 text-right">
                          <span className={`inline-flex px-2.5 py-0.5 rounded text-xs font-semibold ${
                            job.status === 'approved'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : job.status === 'pending'
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}>
                            {job.status === 'approved' ? 'Active' : job.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right Side - Applicants Review Queue */}
        <div className="bg-[#1A1A1A] p-6 rounded-3xl border border-white/5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-lg text-white">Recent Candidate Submissions</h3>
            <Link href="/recruiter/applications" className="text-xs text-[#F4B400] hover:underline font-semibold">View All</Link>
          </div>
          {loading ? (
            <div className="py-10 text-center text-sm text-gray-400">Loading applicants...</div>
          ) : applications.length === 0 ? (
            <div className="py-10 text-center text-sm text-gray-400">No applicant submissions forwarded yet.</div>
          ) : (
            <div className="flex flex-col gap-4">
              {applications.slice(0, 4).map((c) => (
                <div key={c._id} className="p-3.5 rounded-2xl bg-white/5 border border-white/5 hover:border-amber-500/20 transition-all flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-white">{c.candidateId?.name || 'Candidate'}</span>
                    <span className="text-[10px] text-gray-500">{new Date(c.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="text-xs text-gray-400 truncate">{c.jobId?.title || 'Job Role'}</div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5 text-[11px]">
                    <span className={`px-2 py-0.5 rounded uppercase font-bold text-[9px] ${
                      c.status === 'forwarded'
                        ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                        : c.status === 'accepted'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      {c.status === 'forwarded' ? 'Awaiting Decision' : c.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
