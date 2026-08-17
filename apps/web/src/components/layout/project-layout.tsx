'use client';

import React from 'react';
import { Sidebar } from './sidebar';
import { CommandPalette } from '../command-palette';
import { Search, Bell } from 'lucide-react';

interface ProjectLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

export function ProjectLayout({
  children,
  title = 'Smart Campus Mobility',
  subtitle = 'Hackathon · Team Phoenix',
}: ProjectLayoutProps) {
  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#2C3E50] flex font-sans antialiased">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="h-14 border-b border-[#E1E8ED] bg-white px-8 flex items-center justify-between sticky top-0 z-20 shadow-card">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 text-sm">
            <span className="font-semibold text-[#2C3E50]">{title}</span>
            {subtitle && (
              <>
                <span className="text-[#E1E8ED]">/</span>
                <span className="text-[#6B7C93]">{subtitle}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Search Trigger */}
            <button
              onClick={() => {
                const event = new KeyboardEvent('keydown', { key: 'k', metaKey: true });
                window.dispatchEvent(event);
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F8F9FA] border border-[#E1E8ED] text-[#6B7C93] hover:border-[#4A90E2] hover:text-[#4A90E2] transition-all text-sm shadow-subtle"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search</span>
              <kbd className="text-[10px] bg-white px-1.5 py-0.5 rounded text-[#94A3B8] font-mono border border-[#E1E8ED]">
                ⌘K
              </kbd>
            </button>

            {/* Notification Bell */}
            <button className="p-2 rounded-lg text-[#6B7C93] hover:text-[#4A90E2] hover:bg-[#EBF2FC] transition-all relative">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-[#4A90E2] rounded-full"></span>
            </button>

            {/* Invite Button */}
            <button className="px-3 py-1.5 rounded-lg bg-white border border-[#E1E8ED] text-[#6B7C93] hover:text-[#4A90E2] hover:border-[#4A90E2] transition-all text-sm">
              Invite
            </button>

            {/* Settings Button */}
            <button className="px-3 py-1.5 rounded-lg bg-white border border-[#E1E8ED] text-[#6B7C93] hover:text-[#4A90E2] hover:border-[#4A90E2] transition-all text-sm">
              Settings
            </button>

            {/* User Avatar */}
            <div className="w-8 h-8 rounded-full bg-[#4A90E2] text-white flex items-center justify-center font-semibold text-xs ml-1">
              AC
            </div>
          </div>
        </header>

        {/* Dynamic Main Workspace Content */}
        <main className="flex-1 p-8 max-w-6xl w-full mx-auto overflow-y-auto">{children}</main>
      </div>

      {/* Global Command Palette */}
      <CommandPalette />
    </div>
  );
}
