'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, PlusCircle } from 'lucide-react';

export default function NewJobListing() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [salaryMin, setSalaryMin] = useState('');
  const [salaryMax, setSalaryMax] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          company,
          location,
          description,
          salaryMin: Number(salaryMin),
          salaryMax: Number(salaryMax),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create job posting.');
      }

      setSuccessMsg('Job posting created successfully and is awaiting administrator approval!');
      setTimeout(() => {
        router.push('/recruiter/jobs');
      }, 2000);
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred.');
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto text-white">
      {/* Back button */}
      <Link
        href="/recruiter"
        className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Hiring Board
      </Link>

      <div className="bg-[#1A1A1A] border border-white/5 p-8 rounded-3xl shadow-2xl">
        <h1 className="text-3xl font-bold tracking-tight">Create Job Posting</h1>
        <p className="text-gray-400 mt-1 mb-8">Publish a new role. All posts require administrator validation before going live.</p>

        {errorMsg && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm font-medium">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                Job Title
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Senior Frontend Engineer"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#111111] text-sm text-white focus:outline-none focus:border-[#F4B400] transition-all placeholder:text-gray-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                Company Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Acme Corporation"
                value={company}
                onChange={e => setCompany(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#111111] text-sm text-white focus:outline-none focus:border-[#F4B400] transition-all placeholder:text-gray-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                Location
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Remote / San Francisco"
                value={location}
                onChange={e => setLocation(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#111111] text-sm text-white focus:outline-none focus:border-[#F4B400] transition-all placeholder:text-gray-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                Min Annual Salary ($)
              </label>
              <input
                type="number"
                required
                min="0"
                placeholder="e.g. 80000"
                value={salaryMin}
                onChange={e => setSalaryMin(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#111111] text-sm text-white focus:outline-none focus:border-[#F4B400] transition-all placeholder:text-gray-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                Max Annual Salary ($)
              </label>
              <input
                type="number"
                required
                min="0"
                placeholder="e.g. 120000"
                value={salaryMax}
                onChange={e => setSalaryMax(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#111111] text-sm text-white focus:outline-none focus:border-[#F4B400] transition-all placeholder:text-gray-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
              Job Description
            </label>
            <textarea
              required
              rows={6}
              placeholder="Describe the job role, responsibilities, requirements, and benefits..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#111111] text-sm text-white focus:outline-none focus:border-[#F4B400] transition-all placeholder:text-gray-600 resize-none font-sans"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full gradient-bg text-black font-semibold text-sm py-3 rounded-full hover:brightness-110 shadow-md shadow-amber-500/10 transition-all hover:scale-[1.01] flex items-center justify-center gap-2 mt-4 cursor-pointer disabled:opacity-50"
          >
            {isLoading ? 'Creating Posting...' : 'Submit Job for Approval'}
          </button>
        </form>
      </div>
    </div>
  );
}
