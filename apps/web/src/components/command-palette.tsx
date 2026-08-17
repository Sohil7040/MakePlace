'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const router = useRouter();

  const baseUrl = '/workspace/team-phoenix/project/smart-campus-mobility';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const commands = [
    { title: 'Ask Align', category: 'Assistant', action: () => router.push(`${baseUrl}/ai-assistant`) },
    { title: 'Project Overview', category: 'Navigation', action: () => router.push(baseUrl) },
    { title: 'Project Plan & Blueprint', category: 'Plan', action: () => router.push(`${baseUrl}/plan`) },
    { title: 'Work & Tasks', category: 'Work', action: () => router.push(`${baseUrl}/tasks`) },
    { title: 'Architecture Graph', category: 'Architecture', action: () => router.push(`${baseUrl}/architecture`) },
    { title: 'API Contracts', category: 'Contracts', action: () => router.push(`${baseUrl}/contracts`) },
    { title: 'Project Knowledge & Documents', category: 'Knowledge', action: () => router.push(`${baseUrl}/documents`) },
    { title: 'Activity Timeline', category: 'Activity', action: () => router.push(`${baseUrl}/activity`) },
    { title: 'Project Decisions', category: 'Decisions', action: () => router.push(`${baseUrl}/decisions`) },
    { title: 'Project Constitution', category: 'Standards', action: () => router.push(`${baseUrl}/constitution`) },
  ];

  const filtered = commands.filter(
    (c) =>
      c.title.toLowerCase().includes(query.toLowerCase()) ||
      c.category.toLowerCase().includes(query.toLowerCase())
  );

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-start justify-center pt-24 px-4 font-sans text-xs">
      <div className="w-full max-w-lg bg-[#181A17] border border-[#2A2D28] rounded-lg shadow-xl overflow-hidden flex flex-col">
        {/* Search Input */}
        <div className="flex items-center px-4 py-3 border-b border-[#2A2D28] bg-[#111210]">
          <Search className="w-4 h-4 text-[#777C73] mr-3 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type to search tasks, contracts, documents..."
            className="w-full bg-transparent text-[#F2F3EE] placeholder-[#777C73] text-xs focus:outline-none"
            autoFocus
          />
          <button
            onClick={() => setOpen(false)}
            className="text-[#777C73] hover:text-[#F2F3EE] p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-72 overflow-y-auto p-2 space-y-0.5">
          {filtered.length === 0 ? (
            <div className="py-6 text-center text-xs text-[#777C73]">No matching commands found.</div>
          ) : (
            filtered.map((cmd, idx) => (
              <button
                key={idx}
                onClick={() => {
                  cmd.action();
                  setOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded text-left text-xs font-normal text-[#F2F3EE] hover:bg-[#2A2D28] transition-colors"
              >
                <span>{cmd.title}</span>
                <span className="text-[10px] text-[#777C73] uppercase font-mono">
                  {cmd.category}
                </span>
              </button>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 bg-[#111210] border-t border-[#2A2D28] flex items-center justify-between text-[11px] text-[#777C73]">
          <span>Press Enter to navigate, Esc to dismiss</span>
          <span className="text-[#89A895]">ALIGN</span>
        </div>
      </div>
    </div>
  );
}

