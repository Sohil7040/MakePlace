'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  ListTodo,
  CheckSquare,
  Network,
  FileCode2,
  BookOpen,
  Activity,
  FolderKanban,
  Users,
  Sparkles,
} from 'lucide-react';

interface SidebarProps {
  workspaceSlug?: string;
  projectId?: string;
  projectName?: string;
  workspaceName?: string;
}

export function Sidebar({
  workspaceSlug = 'team-phoenix',
  projectId = 'smart-campus-mobility',
  projectName = 'Smart Campus Mobility',
  workspaceName = 'Team Phoenix',
}: SidebarProps) {
  const pathname = usePathname();
  const baseUrl = `/workspace/${workspaceSlug}/project/${projectId}`;

  const workspaceNav = [
    { name: 'Projects', href: '/workspace/team-phoenix', icon: FolderKanban },
    { name: 'Teams', href: '/workspace/team-phoenix/teams', icon: Users },
  ];

  const projectNav = [
    { name: 'Overview', href: baseUrl, icon: LayoutDashboard },
    { name: 'Plan', href: `${baseUrl}/plan`, icon: ListTodo },
    { name: 'Work', href: `${baseUrl}/tasks`, icon: CheckSquare },
    { name: 'Architecture', href: `${baseUrl}/architecture`, icon: Network },
    { name: 'Contracts', href: `${baseUrl}/contracts`, icon: FileCode2 },
    { name: 'Knowledge', href: `${baseUrl}/documents`, icon: BookOpen },
    { name: 'Activity', href: `${baseUrl}/activity`, icon: Activity },
  ];

  return (
    <aside className="w-60 bg-[#F0F4F8] border-r border-[#E1E8ED] flex flex-col h-screen sticky top-0 select-none z-30 font-sans text-sm">
      {/* Brand Header */}
      <div className="px-5 py-4 border-b border-[#E1E8ED] flex items-center justify-between">
        <Link href="/" className="font-bold tracking-wider text-[#2C3E50] text-sm uppercase">
          ALIGN
        </Link>
        <span className="text-[10px] font-mono text-[#4A90E2] bg-[#EBF2FC] px-1.5 py-0.5 rounded">
          v1.0
        </span>
      </div>

      {/* Workspace Selector & Links */}
      <div className="px-5 py-4 border-b border-[#E1E8ED] space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-[#2C3E50] text-sm">{workspaceName}</span>
          <span className="text-[10px] text-[#94A3B8] uppercase tracking-wider">Workspace</span>
        </div>
        <div className="space-y-0.5">
          {workspaceNav.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="flex items-center gap-2.5 text-[#6B7C93] hover:text-[#2C3E50] hover:bg-white/60 py-2 px-2.5 rounded-md transition-all text-[13px]"
            >
              <item.icon className="w-4 h-4" />
              <span>{item.name}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Project Navigation */}
      <div className="px-5 py-4 flex-1 overflow-y-auto space-y-3">
        <div className="text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider truncate">
          {projectName}
        </div>

        <nav className="space-y-0.5">
          {projectNav.map((item) => {
            const isActive =
              item.href === baseUrl
                ? pathname === baseUrl
                : pathname?.startsWith(item.href);

            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center gap-2.5 px-2.5 py-2 rounded-md transition-all text-[13px]',
                  isActive
                    ? 'bg-white text-[#2C3E50] font-semibold border-l-[3px] border-[#4A90E2] shadow-card pl-[7px]'
                    : 'text-[#6B7C93] hover:text-[#2C3E50] hover:bg-white/60'
                )}
              >
                <item.icon className={cn('w-4 h-4', isActive ? 'text-[#4A90E2]' : '')} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Ask Align Trigger */}
      <div className="px-4 py-3 border-t border-[#E1E8ED]">
        <Link
          href={`${baseUrl}/ai-assistant`}
          className="flex items-center justify-between text-[#4A90E2] hover:text-white hover:bg-[#4A90E2] text-[13px] font-medium py-2 px-3 rounded-lg transition-all"
        >
          <span className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            Ask Align
          </span>
          <kbd className="text-[10px] bg-[#EBF2FC] px-1.5 py-0.5 rounded text-[#4A90E2] font-mono">
            ⌘K
          </kbd>
        </Link>
      </div>

      {/* User Profile Footer */}
      <div className="px-4 py-3 border-t border-[#E1E8ED] flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-full bg-[#4A90E2] text-white flex items-center justify-center font-semibold text-xs">
          AC
        </div>
        <div className="flex-1 truncate">
          <div className="text-[13px] font-medium text-[#2C3E50] truncate">Alex Chen</div>
          <div className="text-[11px] text-[#94A3B8] truncate">Lead Architect</div>
        </div>
      </div>
    </aside>
  );
}
