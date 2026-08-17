'use client';

import React, { useEffect, useState } from 'react';
import { ProjectLayout } from '@/components/layout/project-layout';
import { projectsApi, Project } from '@/lib/api';

export default function ActivityPage({
  params,
}: {
  params: { workspaceId: string; projectId: string };
}) {
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    projectsApi
      .get(params.projectId)
      .then((res) => setProject(res.project))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [params.projectId]);

  if (loading) {
    return (
      <ProjectLayout title="Loading Activity...">
        <div className="py-20 text-center text-[14px] text-[#94A3B8]">Loading activity feed...</div>
      </ProjectLayout>
    );
  }

  const activities = [
    { title: 'Maya Patel updated the API contract GET /api/v1/drivers/location', time: '2 hours ago' },
    { title: 'David Kim completed task "Driver Authentication & JWT"', time: '4 hours ago' },
    { title: 'Alex Chen approved Blueprint Version 3', time: 'Yesterday' },
    { title: 'Sarah Lin submitted PR #12: Live Map UI Component', time: 'Yesterday' },
    { title: 'Maya Patel added PostgreSQL schema for Shuttle Stops', time: '2 days ago' },
  ];

  return (
    <ProjectLayout
      title="Activity Timeline"
      subtitle="Chronological History of Changes"
    >
      <div className="space-y-8 max-w-3xl font-sans pt-2">
        <div className="space-y-1 pb-4 border-b border-[#E1E8ED]">
          <h2 className="text-xl font-semibold tracking-tight text-[#2C3E50]">
            Project Activity
          </h2>
          <p className="text-[14px] text-[#6B7C93]">
            Verified changes to architecture, contracts, blueprints, and tasks.
          </p>
        </div>

        <div className="bg-white border border-[#E1E8ED] rounded-xl shadow-card divide-y divide-[#E1E8ED]">
          {activities.map((act, i) => (
            <div key={i} className="p-4 flex items-center justify-between">
              <span className="text-[14px] text-[#2C3E50]">{act.title}</span>
              <span className="text-[#94A3B8] font-mono text-[12px] shrink-0 ml-4">{act.time}</span>
            </div>
          ))}
        </div>
      </div>
    </ProjectLayout>
  );
}
