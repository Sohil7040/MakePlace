'use client';

import React, { useEffect, useState } from 'react';
import { ProjectLayout } from '@/components/layout/project-layout';
import { projectsApi, Project } from '@/lib/api';
import Link from 'next/link';

export default function ProjectOverviewPage({
  params,
}: {
  params: { workspaceId: string; projectId: string };
}) {
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProjectContext();
  }, [params.projectId]);

  const fetchProjectContext = () => {
    setLoading(true);
    setError(null);
    projectsApi
      .get(params.projectId)
      .then((res) => setProject(res.project))
      .catch((err) => {
        console.error('Failed to load project context:', err);
        setError(err.message || 'Unable to connect to project service.');
      })
      .finally(() => setLoading(false));
  };

  if (loading) {
    return (
      <ProjectLayout title="Loading project context...">
        <div className="space-y-8 max-w-4xl font-sans pt-2 animate-pulse">
          <div className="space-y-2 pb-6 border-b border-[#E1E8ED]">
            <div className="h-8 w-64 bg-[#E1E8ED] rounded-lg" />
            <div className="h-4 w-96 bg-[#F0F4F8] rounded" />
          </div>
          <div className="space-y-3 pb-8 border-b border-[#E1E8ED]">
            <div className="h-3 w-32 bg-[#E1E8ED] rounded" />
            <div className="h-20 w-full bg-white border border-[#E1E8ED] rounded-xl" />
          </div>
          <div className="space-y-3">
            <div className="h-3 w-40 bg-[#E1E8ED] rounded" />
            <div className="h-14 w-full bg-white border border-[#E1E8ED] rounded-xl" />
            <div className="h-14 w-full bg-white border border-[#E1E8ED] rounded-xl" />
          </div>
        </div>
      </ProjectLayout>
    );
  }

  if (error || !project) {
    return (
      <ProjectLayout title="Something went wrong">
        <div className="max-w-md mx-auto py-16 text-center space-y-4 font-sans">
          <div className="p-6 bg-white border border-[#E1E8ED] rounded-xl shadow-card space-y-3">
            <h3 className="text-base font-semibold text-[#2C3E50]">Something went wrong</h3>
            <p className="text-[14px] text-[#6B7C93] leading-relaxed">
              {error || "We couldn't load this project's information."}
            </p>
            <div className="pt-2 flex justify-center gap-3">
              <button
                onClick={fetchProjectContext}
                className="px-5 py-2 bg-[#4A90E2] text-white hover:bg-[#3A7BD5] rounded-lg transition-colors text-[14px] font-medium shadow-card"
              >
                Try again
              </button>
            </div>
          </div>
        </div>
      </ProjectLayout>
    );
  }

  const tasks = project.tasks || [];

  // Real Current Focus
  const currentFocusTask =
    tasks.find((t) => t.status === 'in_progress') ||
    tasks.find((t) => t.status === 'todo' && (t.priority === 'urgent' || t.priority === 'high')) ||
    tasks[0];

  // Real Blocked Items
  const blockedTasks = tasks.filter((t) => t.status === 'blocked');

  // Real Attention Items
  const draftContracts = (project.apiContracts || []).filter((c) => c.status === 'draft');
  const pendingDecisions = (project.decisions || []).filter((d) => !d.decision);

  const attentionIssues: Array<{ title: string; subtitle: string; owner?: string }> = [];
  blockedTasks.forEach((bt) => {
    attentionIssues.push({
      title: `${bt.title} is blocked`,
      subtitle: bt.relatedApi
        ? `Waiting for API: ${bt.relatedApi.method} ${bt.relatedApi.path}`
        : `Waiting for: ${bt.dependencies?.[0]?.dependsOnTask?.title || 'Upstream backend task'}`,
      owner: bt.owner?.name || 'Unassigned',
    });
  });
  if (draftContracts.length > 0) {
    attentionIssues.push({
      title: `${draftContracts.length} API contract${draftContracts.length === 1 ? '' : 's'} in draft status`,
      subtitle: draftContracts.map((c) => `${c.method} ${c.path}`).join(', '),
    });
  }

  // MVP Milestones / Features
  const features = project.blueprint?.features || [
    { name: 'Authentication Module', category: 'Core', status: 'Complete' },
    { name: 'Live GPS Shuttle Telemetry', category: 'Core', status: 'In progress' },
    { name: 'Rider Analytics & ETAs', category: 'Analytics', status: 'Planned' },
  ];

  return (
    <ProjectLayout
      title={project.name}
      subtitle={`${project.projectType === 'hackathon' ? 'Hackathon' : 'Project'} · Team Phoenix`}
    >
      <div className="space-y-10 max-w-4xl font-sans pt-2">
        {/* Project Header Briefing */}
        <div className="space-y-2 pb-6 border-b border-[#E1E8ED]">
          <div className="flex items-center justify-between">
            <h2 className="text-[26px] font-semibold tracking-tight text-[#2C3E50]">
              {project.name}
            </h2>
            <span className="text-[12px] text-[#4A90E2] bg-[#EBF2FC] px-3 py-1 rounded-md font-mono font-medium">
              {project.projectType === 'hackathon' ? 'Hackathon Mode' : 'Active Project'}
            </span>
          </div>
          <p className="text-[15px] text-[#6B7C93] leading-relaxed max-w-2xl">
            {project.description}
          </p>
        </div>

        {/* Section 1: CURRENT FOCUS */}
        <div className="space-y-3 pb-8 border-b border-[#E1E8ED]">
          <div className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider">
            Current Focus
          </div>

          {currentFocusTask ? (
            <div className="p-5 bg-white border border-[#E1E8ED] rounded-xl shadow-card space-y-3 flex items-start justify-between">
              <div className="space-y-1">
                <Link
                  href={`/workspace/${params.workspaceId}/project/${params.projectId}/tasks`}
                  className="text-[16px] font-semibold text-[#2C3E50] hover:text-[#4A90E2] transition-colors block"
                >
                  {currentFocusTask.title}
                </Link>
                <div className="text-[13px] text-[#6B7C93] flex items-center gap-2">
                  <span className="text-[#2C3E50] font-medium">{currentFocusTask.owner?.name || 'Unassigned'}</span>
                  <span>·</span>
                  <span className="capitalize">{currentFocusTask.owner?.experience || 'Developer'}</span>
                  <span>·</span>
                  <span className="text-[#F5A623] font-medium">
                    {currentFocusTask.estimate ? `Due in ${currentFocusTask.estimate}` : 'Due today'}
                  </span>
                </div>
                {currentFocusTask.description && (
                  <p className="text-[13px] text-[#94A3B8] pt-1 max-w-xl">
                    {currentFocusTask.description}
                  </p>
                )}
              </div>

              <Link
                href={`/workspace/${params.workspaceId}/project/${params.projectId}/tasks`}
                className="px-4 py-2 bg-[#4A90E2] text-white hover:bg-[#3A7BD5] rounded-lg transition-colors text-[13px] font-medium shrink-0 shadow-card"
              >
                Open task
              </Link>
            </div>
          ) : (
            <div className="p-5 bg-white border border-[#E1E8ED] rounded-xl text-center text-[#94A3B8] shadow-card">
              No active focus item set.
            </div>
          )}
        </div>

        {/* Section 2: PROJECT PROGRESS (MVP Milestones) */}
        <div className="space-y-3 pb-8 border-b border-[#E1E8ED]">
          <div className="flex items-center justify-between">
            <div className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider">
              Project Progress (MVP)
            </div>
            <Link
              href={`/workspace/${params.workspaceId}/project/${params.projectId}/plan`}
              className="text-[13px] text-[#4A90E2] hover:underline font-medium"
            >
              View Plan →
            </Link>
          </div>

          <div className="bg-white border border-[#E1E8ED] rounded-xl shadow-card divide-y divide-[#E1E8ED]">
            {features.map((feat, idx) => (
              <div key={idx} className="p-4 flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="text-[14px] font-medium text-[#2C3E50]">
                    {feat.name || feat.title}
                  </div>
                  <div className="text-[12px] text-[#94A3B8] capitalize">
                    {feat.category || 'Core Module'}
                  </div>
                </div>
                <span
                  className={`text-[11px] font-mono uppercase px-2.5 py-1 rounded-md font-medium ${
                    feat.status === 'Complete' || feat.status === 'done'
                      ? 'text-[#059669] bg-[#ECFDF5] border border-[#059669]/20'
                      : feat.status === 'In progress' || feat.status === 'in_progress'
                      ? 'text-[#D97706] bg-[#FFF7ED] border border-[#D97706]/20'
                      : 'text-[#6B7C93] bg-[#F0F4F8] border border-[#E1E8ED]'
                  }`}
                >
                  {feat.status || 'Planned'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: NEEDS ATTENTION */}
        <div className="space-y-3 pb-8 border-b border-[#E1E8ED]">
          <div className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider">
            Needs Attention
          </div>

          {attentionIssues.length > 0 ? (
            <div className="space-y-2">
              {attentionIssues.map((issue, idx) => (
                <div
                  key={idx}
                  className="p-4 bg-white border border-[#E1E8ED] rounded-xl shadow-card space-y-1"
                >
                  <div className="text-[14px] font-medium text-[#2C3E50] flex items-center justify-between">
                    <span>{issue.title}</span>
                    {issue.owner && (
                      <span className="text-[12px] text-[#94A3B8]">Owner: {issue.owner}</span>
                    )}
                  </div>
                  <div className="text-[13px] text-[#6B7C93] font-mono">{issue.subtitle}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 bg-white border border-[#E1E8ED] rounded-xl text-[14px] text-[#059669] shadow-card">
              ✓ No active blockers or pending changes requiring immediate attention.
            </div>
          )}
        </div>

        {/* Section 4: RECENT ACTIVITY */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider">
              Recent Activity
            </div>
            <Link
              href={`/workspace/${params.workspaceId}/project/${params.projectId}/activity`}
              className="text-[13px] text-[#4A90E2] hover:underline font-medium"
            >
              Full timeline →
            </Link>
          </div>

          <div className="bg-white border border-[#E1E8ED] rounded-xl shadow-card p-4 space-y-3 divide-y divide-[#E1E8ED]">
            <div className="flex items-center justify-between pt-1">
              <span className="text-[13px] text-[#6B7C93]">
                Maya updated the API contract <span className="font-mono text-[#4A90E2]">GET /api/v1/drivers/location</span>
              </span>
              <span className="text-[#94A3B8] font-mono text-[11px]">2h ago</span>
            </div>
            <div className="flex items-center justify-between pt-3">
              <span className="text-[13px] text-[#6B7C93]">
                David completed task <span className="text-[#2C3E50] font-medium">Driver Authentication & JWT</span>
              </span>
              <span className="text-[#94A3B8] font-mono text-[11px]">4h ago</span>
            </div>
            <div className="flex items-center justify-between pt-3">
              <span className="text-[13px] text-[#6B7C93]">
                Alex approved Blueprint Version 3
              </span>
              <span className="text-[#94A3B8] font-mono text-[11px]">Yesterday</span>
            </div>
          </div>
        </div>
      </div>
    </ProjectLayout>
  );
}
