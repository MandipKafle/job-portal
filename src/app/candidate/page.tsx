'use client';

import { motion } from 'framer-motion';

export default function CandidateDashboard() {
  const stats = [
    { title: 'Jobs Applied', value: '14', change: '2 submitted this week', color: 'bg-[#F4B400]' },
    { title: 'Interviews Booked', value: '3', change: 'Next: Friday at 10 AM', color: 'bg-emerald-500' },
    { title: 'Active Offers', value: '1', change: 'Expires in 4 days', color: 'bg-blue-500' },
    { title: 'Profile Views', value: '320', change: '+45 last 30 days', color: 'bg-[#F4B400]' },
  ];

  const applications = [
    { id: 'app1', role: 'Full Stack Engineer', company: 'Google Cloud Corp', status: 'interviewing', lastUpdate: '1 day ago' },
    { id: 'app2', role: 'Next.js Dev Consultant', company: 'Stripe Payments', status: 'reviewing', lastUpdate: '3 days ago' },
    { id: 'app3', role: 'Junior React Frontend Developer', company: 'Vercel Inc.', status: 'offered', lastUpdate: '4 days ago' },
    { id: 'app4', role: 'Systems Operator (Go / Rust)', company: 'Cloudflare', status: 'applied', lastUpdate: '1 week ago' },
  ];

  const recommendedJobs = [
    { id: 'rec1', role: 'Senior React Developer', company: 'TechFlow Solutions', salary: '$140k - $180k', type: 'Remote', location: 'San Francisco, CA' },
    { id: 'rec2', role: 'Data Platform Architect', company: 'StellarData Inc', salary: '$160k - $210k', type: 'Hybrid', location: 'Austin, TX' },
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
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Welcome Back, Candidate!</h1>
        <p className="text-gray-400 mt-1">Search new postings, review your active application pipelines, or update your resume.</p>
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
              <span className={`w-2 h-2 rounded-full ${s.color}`} />
              {s.change}
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Split layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: My Applications */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="bg-[#1A1A1A] p-6 rounded-3xl border border-white/5">
            <h3 className="font-bold text-lg mb-4 text-white">Active Job Applications</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-white/5 text-gray-500 font-semibold">
                    <th className="pb-3">Company &amp; Role</th>
                    <th className="pb-3">Stage</th>
                    <th className="pb-3 text-right">Last Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {applications.map((app) => (
                    <tr key={app.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-3.5">
                        <span className="block font-semibold text-white">{app.role}</span>
                        <span className="block text-xs text-gray-400">{app.company}</span>
                      </td>
                      <td className="py-3.5">
                        <span className={`inline-flex px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                          app.status === 'offered'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : app.status === 'interviewing'
                            ? 'bg-[#F4B400]/10 text-[#F4B400] border border-[#F4B400]/20'
                            : app.status === 'reviewing'
                            ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                            : 'bg-white/10 text-gray-300'
                        }`}>
                          {app.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-right text-xs text-gray-400">
                        {app.lastUpdate}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right column: Suggested Roles */}
        <div className="flex flex-col gap-6">
          <div className="bg-[#1A1A1A] p-6 rounded-3xl border border-white/5">
            <h3 className="font-bold text-lg mb-4 text-white">Recommended For You</h3>
            <div className="flex flex-col gap-4">
              {recommendedJobs.map((rec) => (
                <div key={rec.id} className="p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-amber-500/20 hover:shadow-sm transition-all flex flex-col gap-2">
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-sm text-white leading-tight hover:text-[#F4B400] cursor-pointer">
                      {rec.role}
                    </span>
                  </div>
                  <span className="text-xs text-gray-400">{rec.company}</span>
                  <div className="flex flex-wrap items-center gap-2 mt-2 text-[10px] font-semibold text-gray-400">
                    <span>{rec.salary}</span>
                    <span>&bull;</span>
                    <span className="text-emerald-400 font-bold">{rec.type}</span>
                  </div>
                  <button className="w-full mt-2 py-2 rounded-full bg-[#F4B400] hover:bg-[#FFC72C] text-black font-semibold text-xs shadow-sm transition-all hover:scale-[1.03]">
                    One-Click Apply
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
