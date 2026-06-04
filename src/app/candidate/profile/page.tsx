"use client";

import { useEffect, useState } from "react";
import { User, Mail, FileText, BadgePlus, Sparkles, Save } from "lucide-react";

export default function CandidateProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form states
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState("");
  const [interests, setInterests] = useState("");
  const [resumeUrl, setResumeUrl] = useState("");

  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const res = await fetch("/api/users/me");
        const json = await res.json();
        if (!mounted) return;
        if (json && json.success) {
          const user = json.data;
          setProfile(user);
          setName(user.name || "");
          setBio(user.candidateProfile?.bio || "");
          setSkills(user.candidateProfile?.skills?.join(", ") || "");
          setInterests(user.candidateProfile?.interests?.join(", ") || "");
          setResumeUrl(user.candidateProfile?.resumeUrl || "");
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          bio,
          skills,
          interests,
          resumeUrl,
        }),
      });
      const json = await res.json();
      if (json && json.success) {
        const user = json.data;
        setProfile(user);
        setName(user.name || "");
        setBio(user.candidateProfile?.bio || "");
        setSkills(user.candidateProfile?.skills?.join(", ") || "");
        setInterests(user.candidateProfile?.interests?.join(", ") || "");
        setResumeUrl(user.candidateProfile?.resumeUrl || "");
        setMessage({ text: "Profile details updated successfully!", isError: false });
      } else {
        setMessage({ text: json?.error || "Failed to update profile.", isError: true });
      }
    } catch (err: any) {
      console.error("Save profile failed:", err);
      setMessage({ text: "An error occurred while saving profile.", isError: true });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto text-white">
      <div className="mb-8">
        <h2 className="text-3xl font-extrabold tracking-tight">My Profile (CV)</h2>
        <p className="text-gray-400 mt-1">
          Keep your career details, professional interests, and active contact parameters updated for recruitment matching.
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-sm text-gray-400 bg-[#1A1A1A] rounded-3xl border border-white/5">
          Retrieving candidate registry profile...
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          {message && (
            <div
              className={`p-4 rounded-xl text-sm font-semibold border ${
                message.isError
                  ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
                  : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
              }`}
            >
              {message.text}
            </div>
          )}

          {/* Core Info */}
          <div className="bg-[#1A1A1A] p-6 rounded-3xl border border-white/5 space-y-4">
            <h3 className="text-lg font-bold flex items-center gap-2 border-b border-white/5 pb-3">
              <User className="w-5 h-5 text-[#F4B400]" /> Core Personal Details
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-3 bg-[#111111] border border-white/10 rounded-xl focus:border-[#F4B400] outline-none text-sm transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                  Email Address (Read-only)
                </label>
                <div className="w-full p-3 bg-[#111111]/50 border border-white/5 rounded-xl text-sm text-gray-500 flex items-center gap-2">
                  <Mail className="w-4 h-4" /> {profile?.email}
                </div>
              </div>
            </div>
          </div>

          {/* Professional Context */}
          <div className="bg-[#1A1A1A] p-6 rounded-3xl border border-white/5 space-y-4">
            <h3 className="text-lg font-bold flex items-center gap-2 border-b border-white/5 pb-3">
              <Sparkles className="w-5 h-5 text-[#F4B400]" /> Professional Summary
            </h3>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                Professional Bio
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={4}
                placeholder="Briefly describe your profile, experience, and what values you bring to teams..."
                className="w-full p-3 bg-[#111111] border border-white/10 rounded-xl focus:border-[#F4B400] outline-none text-sm transition-all resize-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                  Skills (Comma-separated)
                </label>
                <input
                  type="text"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder="TypeScript, Next.js, React, Node.js, Mongoose"
                  className="w-full p-3 bg-[#111111] border border-white/10 rounded-xl focus:border-[#F4B400] outline-none text-sm transition-all"
                />
                <span className="block text-[10px] text-gray-500 mt-1">
                  Separate each skill parameter with a comma.
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                  Job Interests (Comma-separated)
                </label>
                <input
                  type="text"
                  value={interests}
                  onChange={(e) => setInterests(e.target.value)}
                  placeholder="Backend, Frontend, Fullstack, AI Research"
                  className="w-full p-3 bg-[#111111] border border-white/10 rounded-xl focus:border-[#F4B400] outline-none text-sm transition-all"
                />
                <span className="block text-[10px] text-gray-500 mt-1">
                  Used to compute matching score indicators for job opportunities.
                </span>
              </div>
            </div>
          </div>

          {/* Attachments */}
          <div className="bg-[#1A1A1A] p-6 rounded-3xl border border-white/5 space-y-4">
            <h3 className="text-lg font-bold flex items-center gap-2 border-b border-white/5 pb-3">
              <FileText className="w-5 h-5 text-[#F4B400]" /> Resume & Verification Links
            </h3>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                Resume Document URL
              </label>
              <input
                type="url"
                value={resumeUrl}
                onChange={(e) => setResumeUrl(e.target.value)}
                placeholder="https://example.com/your-resume-file.pdf"
                className="w-full p-3 bg-[#111111] border border-white/10 rounded-xl focus:border-[#F4B400] outline-none text-sm transition-all"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="py-3 px-8 rounded-xl bg-[#F4B400] hover:bg-[#FFC72C] text-black font-bold text-sm shadow-md transition-all hover:scale-[1.02] disabled:opacity-60 flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {saving ? "Saving Profile..." : "Save Profile Details"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
