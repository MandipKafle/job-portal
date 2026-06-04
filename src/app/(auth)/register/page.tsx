'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function Register() {
  const [role, setRole] = useState<'candidate' | 'recruiter'>('candidate');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role, companyName }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed.');
      }

      // Automatically login on successful sign up
      const loginRes = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const loginData = await loginRes.json();
      if (!loginRes.ok) {
        throw new Error(loginData.error || 'Failed to login automatically.');
      }

      // Set cookie client-side as backup and trigger redirect
      document.cookie = `user-role=${role}; path=/`;
      window.location.href = `/${role}`;
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during account creation.');
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen items-center justify-center relative p-6 bg-[#111111] text-white">
      {/* Background blobs */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 rounded-full bg-amber-500/5 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-yellow-500/5 blur-[100px] pointer-events-none" />

      <Link href="/" className="flex items-center gap-2 mb-8 select-none z-10">
        <span className="w-8 h-8 rounded-lg bg-[#F4B400] flex items-center justify-center text-black font-extrabold text-lg shadow-md shadow-amber-500/30">
          H
        </span>
        <span className="font-bold text-xl tracking-tight text-white">
          Hire<span className="gradient-text font-extrabold">Wave</span>
        </span>
      </Link>

      <div className="w-full max-w-md bg-[#1A1A1A] border border-white/5 p-8 rounded-3xl shadow-2xl relative z-10">
        <h2 className="text-2xl font-bold text-white text-center mb-1">Create Account</h2>
        <p className="text-sm text-gray-400 text-center mb-6">Join our network of elite tech developers and recruiters</p>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs text-center font-medium">
            {errorMsg}
          </div>
        )}

        {/* Role Selection Switcher */}
        <div className="grid grid-cols-2 gap-1 bg-[#111111] p-1.5 rounded-2xl mb-6">
          {(['candidate', 'recruiter'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`py-2 text-xs font-semibold rounded-xl capitalize transition-all cursor-pointer ${
                role === r
                  ? 'bg-[#F4B400] text-black shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              I&apos;m a {r}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#111111] text-sm text-white focus:outline-none focus:border-[#F4B400] transition-all placeholder:text-gray-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#111111] text-sm text-white focus:outline-none focus:border-[#F4B400] transition-all placeholder:text-gray-500"
            />
          </div>

          {role === 'recruiter' && (
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                Company Name
              </label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Tech Corp Inc."
                className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#111111] text-sm text-white focus:outline-none focus:border-[#F4B400] transition-all placeholder:text-gray-500"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#111111] text-sm text-white focus:outline-none focus:border-[#F4B400] transition-all placeholder:text-gray-500"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full gradient-bg text-black font-semibold text-sm py-3 rounded-full hover:brightness-110 shadow-md shadow-amber-500/10 transition-all hover:scale-[1.01] flex items-center justify-center gap-2 mt-2 disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? (
              <span className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        <p className="text-xs text-gray-400 text-center mt-6">
          Already have an account?{' '}
          <Link href="/login" className="text-[#F4B400] hover:underline font-semibold">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
