'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to default demo project: Smart Campus Mobility
    router.replace('/workspace/team-phoenix/project/smart-campus-mobility');
  }, [router]);

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center font-sans">
      <div className="text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-500 p-0.5 mx-auto animate-pulse">
          <div className="w-full h-full bg-zinc-950 rounded-[10px] flex items-center justify-center font-bold text-lg">
            A
          </div>
        </div>
        <h1 className="text-xl font-bold tracking-tight">Loading ALIGN Engine...</h1>
        <p className="text-xs text-zinc-400">Build together. Stay aligned.</p>
      </div>
    </div>
  );
}
