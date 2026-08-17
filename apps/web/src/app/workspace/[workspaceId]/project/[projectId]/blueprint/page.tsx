'use client';

import React, { useEffect, useState } from 'react';
import { ProjectLayout } from '@/components/layout/project-layout';
import { projectsApi, Project } from '@/lib/api';

export default function BlueprintPage({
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
      <ProjectLayout title="Loading Blueprint...">
        <div className="py-20 text-center text-xs text-[#777C73]">Loading blueprint...</div>
      </ProjectLayout>
    );
  }

  const blueprint = project?.blueprint;

  return (
    <ProjectLayout
      title={project?.name || 'Blueprint'}
      subtitle="Approved Source of Truth"
    >
      <div className="space-y-8 max-w-3xl text-xs text-[#F2F3EE] font-sans pt-2">
        {/* Header Metadata */}
        <div className="flex items-center justify-between border-b border-[#2A2D28] pb-6">
          <div className="space-y-1">
            <div className="text-2xl font-medium tracking-tight text-[#F2F3EE]">
              Blueprint
            </div>
            <div className="text-xs text-[#777C73]">
              Version {blueprint?.version || 3} · Approved by Lead Architect
            </div>
          </div>
          <span className="text-xs text-[#6F9B7D] bg-[#26352D] px-2.5 py-1 rounded">
            Approved
          </span>
        </div>

        {blueprint ? (
          <div className="space-y-8 text-xs text-[#B6BAB1] leading-relaxed">
            {/* Version Change Log */}
            <div className="space-y-2 pb-6 border-b border-[#2A2D28]">
              <div className="text-[11px] font-semibold text-[#777C73] uppercase tracking-wider">
                VERSION HISTORY & CHANGES
              </div>
              <ul className="list-disc list-inside space-y-1 text-xs text-[#F2F3EE]">
                <li>Added live telemetry streaming API specification</li>
                <li>Removed third-party social OAuth dependency for MVP</li>
                <li>Migrated storage target to S3/R2 compatible bucket</li>
              </ul>
            </div>

            {/* Problem Statement */}
            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-[#777C73] uppercase tracking-wider">
                PROBLEM STATEMENT
              </div>
              <p className="text-sm text-[#F2F3EE]">{blueprint.problemStatement}</p>
            </div>

            {/* Target Users */}
            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-[#777C73] uppercase tracking-wider">
                TARGET USERS
              </div>
              <p className="text-xs text-[#B6BAB1]">{blueprint.targetUsers}</p>
            </div>

            {/* Recommended Architecture */}
            <div className="space-y-3">
              <div className="text-[11px] font-semibold text-[#777C73] uppercase tracking-wider">
                ARCHITECTURE & TECH STACK
              </div>
              <div className="bg-[#181A17] p-5 border border-[#2A2D28] rounded space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[#777C73] block">Frontend</span>
                    <span className="text-[#F2F3EE] font-medium">
                      {blueprint.recommendedArchitecture?.frontend || 'Next.js 14 App Router'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#777C73] block">Backend API</span>
                    <span className="text-[#F2F3EE] font-medium">
                      {blueprint.recommendedArchitecture?.backend || 'Fastify Node.js Service'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#777C73] block">Database</span>
                    <span className="text-[#F2F3EE] font-medium">
                      {blueprint.recommendedArchitecture?.database || 'PostgreSQL with pgvector'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#777C73] block">AI & Realtime</span>
                    <span className="text-[#F2F3EE] font-medium">
                      {blueprint.recommendedArchitecture?.ai || 'Gemini 1.5 Flash + SSE'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Tech Stack Selection Reasons */}
            <div className="space-y-3">
              <div className="text-[11px] font-semibold text-[#777C73] uppercase tracking-wider">
                TECHNOLOGY SELECTION REASONS
              </div>
              <div className="space-y-3">
                {blueprint.recommendedTechStack?.map((ts, idx) => (
                  <div key={idx} className="border-b border-[#2A2D28] pb-3 space-y-1">
                    <div className="font-medium text-[#F2F3EE]">{ts.technology}</div>
                    <div className="text-xs text-[#777C73]">{ts.reason}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Risks */}
            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-[#777C73] uppercase tracking-wider">
                PROJECT RISKS & MITIGATIONS
              </div>
              <ul className="list-disc list-inside space-y-1 text-xs text-[#B6BAB1]">
                {blueprint.risks?.map((risk, idx) => (
                  <li key={idx}>{risk}</li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <div className="py-12 text-center text-xs text-[#777C73]">
            No blueprint generated.
          </div>
        )}
      </div>
    </ProjectLayout>
  );
}

