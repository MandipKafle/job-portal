'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [telemetry, setTelemetry] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [diagnosticsMsg, setDiagnosticsMsg] = useState<string>('');
  const [diagnosticsLoading, setDiagnosticsLoading] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/admin/stats');
      const data = await res.json();
      if (res.ok) {
        setStats(data.data.stats);
        setTelemetry(data.data.telemetry);
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const runDiagnostic = async (action: string, btnLabel: string) => {
    setDiagnosticsLoading(action);
    setDiagnosticsMsg('');
    try {
      const res = await fetch('/api/admin/diagnostics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (res.ok) {
        setDiagnosticsMsg(`[${btnLabel}]: ${data.message || 'Success'}`);
      } else {
        setDiagnosticsMsg(`[${btnLabel}] Error: ${data.error || 'Execution failed'}`);
      }
    } catch (err: any) {
      setDiagnosticsMsg(`[${btnLabel}] Error: ${err.message || 'Network error'}`);
    } finally {
      setDiagnosticsLoading(null);
    }
  };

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

  const displayStats = [
    { title: 'Total Registered Users', value: loading ? '...' : stats?.totalUsers ?? '0', change: 'User database live count', trend: 'up' },
    { title: 'Active Job Postings', value: loading ? '...' : stats?.activeJobs ?? '0', change: `${stats?.pendingJobs ?? '0'} pending review`, trend: stats?.pendingJobs > 0 ? 'neutral' : 'up' },
    { title: 'Job Applications', value: loading ? '...' : stats?.totalApplications ?? '0', change: 'Candidate application tracking', trend: 'up' },
    { title: 'DB Connection State', value: loading ? '...' : telemetry?.dbStatus ?? 'Checking...', change: 'Mongoose Connected', trend: telemetry?.dbStatus === 'Connected' ? 'up' : 'neutral' },
  ];

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto text-white">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Overview Dashboard</h1>
        <p className="text-gray-400 mt-1">Real-time telemetry, operational statistics, and system event audits.</p>
      </div>

      {/* Stats Grid */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {displayStats.map((s, idx) => (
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
              <span className={`w-2 h-2 rounded-full ${s.trend === 'up' ? 'bg-emerald-500' : 'bg-[#F4B400]'}`} />
              {s.change}
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Diagnostics and logs panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#1A1A1A] p-6 rounded-3xl border border-white/5 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-lg mb-4 text-white">System Diagnostics Output</h3>
            <p className="text-sm text-gray-400">Click any diagnostic utility on the right to audit live system health.</p>
          </div>
          <div className="mt-6 p-4 rounded-2xl bg-[#111111] border border-white/5 min-h-36 flex flex-col justify-between">
            <span className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Terminal Console Output</span>
            <div className="flex-1 font-mono text-xs text-emerald-400 whitespace-pre-wrap leading-relaxed">
              {diagnosticsMsg || 'Awaiting diagnostic execution request...'}
            </div>
          </div>
        </div>

        <div className="bg-[#1A1A1A] p-6 rounded-3xl border border-white/5 flex flex-col gap-4">
          <h3 className="font-bold text-lg text-white">Quick Admin Diagnostics</h3>
          <p className="text-xs text-gray-400 leading-relaxed">
            Run instant cluster diagnostics, verify database connection availability, or audit active candidate/recruiter session allocations.
          </p>
          <div className="flex flex-col gap-2 mt-2">
            <button 
              disabled={diagnosticsLoading !== null}
              onClick={() => runDiagnostic('health', 'Cluster Health')}
              className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold border border-emerald-500/30 hover:border-emerald-500 text-emerald-400 bg-emerald-500/10 transition-all text-left flex items-center justify-between cursor-pointer disabled:opacity-50"
            >
              <span>Mongoose Cluster Health</span>
              <span className={`w-2.5 h-2.5 rounded-full bg-emerald-500 ${diagnosticsLoading === 'health' ? 'animate-ping' : 'animate-pulse'}`} />
            </button>
            <button 
              disabled={diagnosticsLoading !== null}
              onClick={() => runDiagnostic('audit', 'Audit Stale Jobs')}
              className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold border border-white/5 hover:border-white/20 text-white transition-all text-left cursor-pointer disabled:opacity-50"
            >
              {diagnosticsLoading === 'audit' ? 'Auditing...' : 'Audit Stale Job Listings'}
            </button>
            <button 
              disabled={diagnosticsLoading !== null}
              onClick={() => runDiagnostic('purge', 'Purge Sessions')}
              className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold border border-white/5 hover:border-white/20 text-white transition-all text-left cursor-pointer disabled:opacity-50"
            >
              {diagnosticsLoading === 'purge' ? 'Purging...' : 'Purge Expired Cookies'}
            </button>
            <button 
              disabled={diagnosticsLoading !== null}
              onClick={() => runDiagnostic('reset', 'Cache Reset')}
              className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white transition-all text-center mt-2 cursor-pointer disabled:opacity-50"
            >
              {diagnosticsLoading === 'reset' ? 'Resetting Cache...' : 'Hard Reset Database Cache'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
