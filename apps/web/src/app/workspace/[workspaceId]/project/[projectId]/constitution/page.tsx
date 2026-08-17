'use client';

import React, { useEffect, useState } from 'react';
import { ProjectLayout } from '@/components/layout/project-layout';
import { projectsApi, Project } from '@/lib/api';

export default function ConstitutionPage({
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
      <ProjectLayout title="Loading Constitution...">
        <div className="py-20 text-center text-xs text-[#777C73]">Loading technical agreements...</div>
      </ProjectLayout>
    );
  }

  const constitution = project?.constitution;

  return (
    <ProjectLayout
      title="Project Constitution"
      subtitle="Technical Agreements & Standards"
    >
      <div className="space-y-8 max-w-3xl text-xs text-[#F2F3EE] font-sans pt-2">
        <div className="space-y-1 pb-4 border-b border-[#2A2D28]">
          <h2 className="text-xl font-medium tracking-tight text-[#F2F3EE]">
            Technical Constitution
          </h2>
          <p className="text-xs text-[#777C73]">
            Mandatory technical rules agreed upon by the development team.
          </p>
        </div>

        <div className="space-y-6 text-xs text-[#B6BAB1] leading-relaxed">
          {/* API Standards */}
          <div className="space-y-2">
            <div className="text-[11px] font-semibold text-[#777C73] uppercase tracking-wider">
              API STANDARDS
            </div>
            <div className="bg-[#181A17] p-4 border border-[#2A2D28] rounded font-mono text-xs space-y-2 text-[#F2F3EE]">
              <div>Prefix: <span className="text-[#89A895]">{constitution?.apiConventions || '/api/v1'}</span></div>
              <div>Envelope Format: <span className="text-[#89A895]">{constitution?.responseFormat || '{ success, data, error }'}</span></div>
            </div>
          </div>

          {/* Database Conventions */}
          <div className="space-y-2">
            <div className="text-[11px] font-semibold text-[#777C73] uppercase tracking-wider">
              DATABASE CONVENTIONS
            </div>
            <div className="bg-[#181A17] p-4 border border-[#2A2D28] rounded font-mono text-xs text-[#F2F3EE]">
              Naming: <span className="text-[#89A895]">{constitution?.databaseConventions || 'snake_case for tables and columns'}</span>
            </div>
          </div>

          {/* Git Branching & Commits */}
          <div className="space-y-2">
            <div className="text-[11px] font-semibold text-[#777C73] uppercase tracking-wider">
              GIT BRANCHING & COMMITS
            </div>
            <div className="bg-[#181A17] p-4 border border-[#2A2D28] rounded font-mono text-xs space-y-1 text-[#F2F3EE]">
              <div>Branches: <span className="text-[#89A895]">{constitution?.gitBranchStrategy || 'feature/*, fix/*, release/*'}</span></div>
              <div>Commits: <span className="text-[#89A895]">{constitution?.commitConventions || 'Conventional Commits (feat, fix, docs, refactor)'}</span></div>
            </div>
          </div>
        </div>
      </div>
    </ProjectLayout>
  );
}
