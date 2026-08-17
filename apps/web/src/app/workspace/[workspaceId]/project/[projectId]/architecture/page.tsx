'use client';

import React, { useEffect, useState } from 'react';
import { ProjectLayout } from '@/components/layout/project-layout';
import { architectureApi, ArchitectureComponent, DatabaseModel } from '@/lib/api';
import { X } from 'lucide-react';

export default function ArchitecturePage({
  params,
}: {
  params: { workspaceId: string; projectId: string };
}) {
  const [components, setComponents] = useState<ArchitectureComponent[]>([]);
  const [dbModels, setDbModels] = useState<DatabaseModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedComp, setSelectedComp] = useState<ArchitectureComponent | null>(null);

  useEffect(() => {
    architectureApi
      .get(params.projectId)
      .then((res) => {
        setComponents(res.components);
        setDbModels(res.databaseModels);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [params.projectId]);

  if (loading) {
    return (
      <ProjectLayout title="Loading Architecture...">
        <div className="py-20 text-center text-[14px] text-[#94A3B8]">Loading system architecture...</div>
      </ProjectLayout>
    );
  }

  return (
    <ProjectLayout
      title="System Architecture"
      subtitle="Component Topology & Database Schemas"
    >
      <div className="space-y-10 max-w-4xl font-sans pt-2">
        {/* Header Title */}
        <div className="space-y-1 pb-4 border-b border-[#E1E8ED]">
          <h2 className="text-xl font-semibold tracking-tight text-[#2C3E50]">
            Architecture & Node Graph
          </h2>
          <p className="text-[14px] text-[#6B7C93]">
            Click any system component node to inspect its interfaces, contracts, and dependent services.
          </p>
        </div>

        {/* System Data Flow Canvas */}
        <div className="space-y-3">
          <div className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider">
            System Data Flow Canvas
          </div>

          <div className="p-6 bg-[#F0F4F8] border border-[#E1E8ED] rounded-xl flex flex-col md:flex-row items-center justify-between gap-4 font-mono text-[13px]">
            {components.map((comp, idx) => (
              <React.Fragment key={comp.id}>
                <button
                  onClick={() => setSelectedComp(comp)}
                  className={`p-4 bg-white border rounded-xl hover:border-[#4A90E2] hover:shadow-card transition-all text-left w-full md:w-auto min-w-[140px] space-y-1.5 ${
                    selectedComp?.id === comp.id ? 'border-[#4A90E2] ring-2 ring-[#4A90E2]/20 shadow-card' : 'border-[#E1E8ED]'
                  }`}
                >
                  <div className="text-[10px] text-[#4A90E2] uppercase font-semibold">
                    {comp.type}
                  </div>
                  <div className="text-[13px] font-medium text-[#2C3E50]">{comp.name}</div>
                  <div className="text-[11px] text-[#94A3B8] truncate">{comp.techStack}</div>
                </button>

                {idx < components.length - 1 && (
                  <div className="text-[#94A3B8] font-sans text-[14px] hidden md:block">→</div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Database Schema Models */}
        <div className="space-y-4 pt-4 border-t border-[#E1E8ED]">
          <div className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider">
            Database Schemas
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dbModels.map((model) => (
              <div key={model.id} className="p-4 bg-white border border-[#E1E8ED] rounded-xl shadow-card space-y-3">
                <div className="flex items-center justify-between border-b border-[#E1E8ED] pb-2">
                  <span className="font-mono text-[13px] font-medium text-[#2C3E50]">{model.name}</span>
                  <span className="text-[10px] text-[#94A3B8]">Model Entity</span>
                </div>
                <p className="text-[13px] text-[#6B7C93]">{model.description}</p>
                <div className="space-y-1 font-mono text-[12px] bg-[#F0F4F8] p-3 rounded-lg">
                  {model.fields?.map((f, i) => (
                    <div key={i} className="flex justify-between text-[#6B7C93]">
                      <span>{f.isPk ? `* ${f.name}` : f.name}</span>
                      <span className="text-[#94A3B8]">{f.type}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Detail Panel */}
        {selectedComp && (
          <div className="fixed inset-y-0 right-0 w-full max-w-md bg-white border-l border-[#E1E8ED] p-6 shadow-card-lg z-40 overflow-y-auto space-y-6">
            <div className="flex items-center justify-between border-b border-[#E1E8ED] pb-4">
              <span className="text-[12px] text-[#94A3B8] uppercase font-mono tracking-wider">
                Component Detail
              </span>
              <button
                onClick={() => setSelectedComp(null)}
                className="text-[#94A3B8] hover:text-[#2C3E50] p-1 rounded-lg hover:bg-[#F0F4F8] transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] text-[#4A90E2] uppercase font-mono font-semibold">{selectedComp.type}</span>
              <h3 className="text-[16px] font-semibold text-[#2C3E50]">{selectedComp.name}</h3>
            </div>

            <div className="space-y-1">
              <div className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider">Description</div>
              <p className="text-[14px] text-[#6B7C93] leading-relaxed">{selectedComp.description}</p>
            </div>

            <div className="space-y-1">
              <div className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider">Technology Stack</div>
              <p className="font-mono text-[13px] text-[#2C3E50]">{selectedComp.techStack}</p>
            </div>
          </div>
        )}
      </div>
    </ProjectLayout>
  );
}
