"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { MessageSquareOff } from "lucide-react";

export default function AdminMessagesPage() {
  const router = useRouter();

  useEffect(() => {
    // Automatically redirect admin back to dashboard after a short delay
    const timer = setTimeout(() => {
      router.push("/admin");
    }, 3000);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-8 bg-[#1A1A1A] border border-white/5 rounded-3xl text-white">
      <MessageSquareOff className="w-16 h-16 text-rose-500 mb-4 animate-bounce" />
      <h2 className="text-2xl font-bold tracking-tight mb-2">Access Restrained</h2>
      <p className="text-gray-400 max-w-md">
        The Messages section is not available for administrator accounts.
        You will be automatically redirected to the Overview dashboard.
      </p>
    </div>
  );
}
