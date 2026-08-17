'use client';

import React, { useEffect, useState } from 'react';
import { ProjectLayout } from '@/components/layout/project-layout';
import { projectsApi, Project } from '@/lib/api';
import Link from 'next/link';

export default function PlanPage({
  params,
}: {
  params: { workspaceId: string; projectId: string };
}) {
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'hierarchy' | 'blueprint' | 'requirements'>('hierarchy');

  useEffect(() => {
    projectsApi
      .get(params.projectId)
      .then((res) => setProject(res.project))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [params.projectId]);

  if (loading) {
    return (
      <ProjectLayout title="Loading Plan...">
        <div className="py-20 text-center text-[14px] text-[#94A3B8]">Loading project plan...</div>
      </ProjectLayout>
    );
  }

  const tasks = project?.tasks || [];
  const blueprint = project?.blueprint;
  const requirements = project?.requirements || [];

  return (
    <ProjectLayout
      title={project?.name || 'Plan'}
      subtitle="Project Hierarchy, Blueprint & Requirements"
    >
      <div className="space-y-8 max-w-4xl font-sans">
        {/* Top View Selector Tabs */}
        <div className="flex items-center gap-8 border-b border-[#E1E8ED] pb-3 text-[14px]">
          <button
            onClick={() => setActiveTab('hierarchy')}
            className={`pb-2 font-medium transition-colors ${
              activeTab === 'hierarchy'
                ? 'text-[#2C3E50] border-b-2 border-[#4A90E2]'
                : 'text-[#94A3B8] hover:text-[#6B7C93]'
            }`}
          >
            Project Hierarchy
          </button>
          <button
            onClick={() => setActiveTab('blueprint')}
            className={`pb-2 font-medium transition-colors ${
              activeTab === 'blueprint'
                ? 'text-[#2C3E50] border-b-2 border-[#4A90E2]'
                : 'text-[#94A3B8] hover:text-[#6B7C93]'
            }`}
          >
            Blueprint (Source of Truth)
          </button>
          <button
            onClick={() => setActiveTab('requirements')}
            className={`pb-2 font-medium transition-colors ${
              activeTab === 'requirements'
                ? 'text-[#2C3E50] border-b-2 border-[#4A90E2]'
                : 'text-[#94A3B8] hover:text-[#6B7C93]'
            }`}
          >
            Requirements ({requirements.length})
          </button>
        </div>

        {/* Tab 1: Hierarchy Tree View */}
        {activeTab === 'hierarchy' && (
          <div className="space-y-6 pt-2">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-[#2C3E50]">MVP Scope & Modules</h2>
              <p className="text-[14px] text-[#6B7C93]">
                Decomposed feature hierarchy and underlying implementation tasks.
              </p>
            </div>

            <div className="font-mono text-[13px] text-[#6B7C93] space-y-6 bg-white p-6 border border-[#E1E8ED] rounded-xl shadow-card">
              <div className="text-[15px] font-semibold text-[#4A90E2]">MVP Scope</div>

              {/* Module 1 */}
              <div className="pl-4 border-l-2 border-[#E1E8ED] space-y-2">
                <div className="text-[13px] font-semibold text-[#2C3E50]">├── Authentication & User Identity</div>
                <div className="pl-6 border-l border-[#E1E8ED] space-y-1 text-[#94A3B8]">
                  <div>├── User & Driver Database Schema (Complete)</div>
                  <div>├── JWT Authentication API (Complete)</div>
                  <div>└── Login & Profile Frontend Surface (Complete)</div>
                </div>
              </div>

              {/* Module 2 */}
              <div className="pl-4 border-l-2 border-[#E1E8ED] space-y-2">
                <div className="text-[13px] font-semibold text-[#2C3E50]">├── Live Driver Telemetry & Map UI</div>
                <div className="pl-6 border-l border-[#E1E8ED] space-y-1 text-[#94A3B8]">
                  <div>├── GET /api/v1/drivers/:id/location Contract (In progress)</div>
                  <div>├── WebSocket / SSE Location Broadcast (In progress)</div>
                  <div>└── Mapbox Rider UI Component (In progress)</div>
                </div>
              </div>

              {/* Module 3 */}
              <div className="pl-4 border-l-2 border-[#E1E8ED] space-y-2">
                <div className="text-[13px] font-semibold text-[#2C3E50]">└── Dynamic Route Optimization Engine</div>
                <div className="pl-6 border-l border-[#E1E8ED] space-y-1 text-[#94A3B8]">
                  <div>├── Demand Ingestion & Station Queue Model (Planned)</div>
                  <div>└── Dispatch Recommendation Handler (Planned)</div>
                </div>
              </div>
            </div>

            <div className="pt-2 text-right">
              <Link
                href={`/workspace/${params.workspaceId}/project/${params.projectId}/tasks`}
                className="text-[13px] text-[#4A90E2] hover:underline font-medium"
              >
                View all {tasks.length} tasks in Work view →
              </Link>
            </div>
          </div>
        )}

        {/* Tab 2: Blueprint Document View */}
        {activeTab === 'blueprint' && (
          <div className="space-y-8 pt-2">
            <div className="flex items-center justify-between border-b border-[#E1E8ED] pb-4">
              <div>
                <h2 className="text-lg font-semibold text-[#2C3E50]">Project Blueprint</h2>
                <p className="text-[13px] text-[#94A3B8]">Version {blueprint?.version || 3} · Approved</p>
              </div>
              <span className="text-[12px] text-[#059669] bg-[#ECFDF5] px-3 py-1 rounded-md border border-[#059669]/20 font-medium">
                Approved Source of Truth
              </span>
            </div>

            {blueprint ? (
              <div className="space-y-6 text-[14px] text-[#6B7C93] leading-relaxed">
                <div>
                  <h3 className="text-[13px] font-semibold text-[#2C3E50] uppercase tracking-wider mb-1">
                    Problem Statement
                  </h3>
                  <p>{blueprint.problemStatement}</p>
                </div>

                <div>
                  <h3 className="text-[13px] font-semibold text-[#2C3E50] uppercase tracking-wider mb-1">
                    Target Users
                  </h3>
                  <p>{blueprint.targetUsers}</p>
                </div>

                <div>
                  <h3 className="text-[13px] font-semibold text-[#2C3E50] uppercase tracking-wider mb-2">
                    Recommended Architecture
                  </h3>
                  <div className="grid grid-cols-2 gap-4 bg-white p-5 border border-[#E1E8ED] rounded-xl shadow-card">
                    <div>
                      <span className="text-[#94A3B8] block text-[12px]">Frontend</span>
                      <span className="text-[#2C3E50] font-medium">
                        {blueprint.recommendedArchitecture?.frontend || 'Next.js 14 App Router'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#94A3B8] block text-[12px]">Backend API</span>
                      <span className="text-[#2C3E50] font-medium">
                        {blueprint.recommendedArchitecture?.backend || 'Fastify Node.js Service'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#94A3B8] block text-[12px]">Database</span>
                      <span className="text-[#2C3E50] font-medium">
                        {blueprint.recommendedArchitecture?.database || 'PostgreSQL with pgvector'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#94A3B8] block text-[12px]">AI & Telemetry</span>
                      <span className="text-[#2C3E50] font-medium">
                        {blueprint.recommendedArchitecture?.ai || 'Gemini 1.5 Flash + SSE Stream'}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-[13px] font-semibold text-[#2C3E50] uppercase tracking-wider mb-2">
                    Tech Stack Selection Rationale
                  </h3>
                  <div className="space-y-2">
                    {blueprint.recommendedTechStack?.map((ts, i) => (
                      <div key={i} className="border-b border-[#E1E8ED] pb-2">
                        <div className="text-[#2C3E50] font-medium">{ts.technology}</div>
                        <div className="text-[#94A3B8]">{ts.reason}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-[13px] font-semibold text-[#2C3E50] uppercase tracking-wider mb-2">
                    Key Project Risks
                  </h3>
                  <ul className="list-disc list-inside space-y-1">
                    {blueprint.risks?.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="text-[14px] text-[#94A3B8] py-10 text-center">
                No blueprint found for this project.
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Requirements View */}
        {activeTab === 'requirements' && (
          <div className="space-y-6 pt-2">
            <h2 className="text-lg font-semibold text-[#2C3E50]">Requirements Spec</h2>
            {requirements.length > 0 ? (
              <div className="space-y-4">
                {requirements.map((req) => (
                  <div
                    key={req.id}
                    className="p-4 bg-white border border-[#E1E8ED] rounded-xl shadow-card space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium text-[#2C3E50]">{req.title}</h3>
                      <span className="text-[11px] text-[#4A90E2] uppercase tracking-wider font-mono font-medium">
                        {req.priority} priority
                      </span>
                    </div>
                    <p className="text-[14px] text-[#6B7C93] leading-relaxed">
                      {req.content}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-[14px] text-[#94A3B8] py-10 text-center">
                No requirements recorded yet.
              </div>
            )}
          </div>
        )}
      </div>
    </ProjectLayout>
  );
}
