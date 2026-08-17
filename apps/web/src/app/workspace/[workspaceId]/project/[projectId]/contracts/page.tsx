'use client';

import React, { useEffect, useState } from 'react';
import { ProjectLayout } from '@/components/layout/project-layout';
import { contractsApi, ApiContract } from '@/lib/api';

export default function ContractsPage({
  params,
}: {
  params: { workspaceId: string; projectId: string };
}) {
  const [contracts, setContracts] = useState<ApiContract[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    contractsApi
      .listByProject(params.projectId)
      .then((res) => setContracts(res.contracts))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [params.projectId]);

  if (loading) {
    return (
      <ProjectLayout title="Loading API Contracts...">
        <div className="py-20 text-center text-[14px] text-[#94A3B8]">Loading API specifications...</div>
      </ProjectLayout>
    );
  }

  return (
    <ProjectLayout
      title="API Contracts"
      subtitle="Interface Definitions & Payload Envelopes"
    >
      <div className="space-y-10 max-w-4xl font-sans pt-2">
        <div className="space-y-1 pb-4 border-b border-[#E1E8ED]">
          <h2 className="text-xl font-semibold tracking-tight text-[#2C3E50]">
            API Interface Specifications
          </h2>
          <p className="text-[14px] text-[#6B7C93]">
            Strict technical agreements between frontend and backend components.
          </p>
        </div>

        {contracts.length === 0 ? (
          <div className="p-8 bg-white border border-[#E1E8ED] rounded-xl shadow-card text-center text-[14px] text-[#94A3B8]">
            No API contracts recorded yet.
          </div>
        ) : (
          <div className="space-y-10">
            {contracts.map((c) => (
              <div key={c.id} className="space-y-4 pb-8 border-b border-[#E1E8ED]">
                {/* Endpoint Header */}
                <div className="flex items-center justify-between">
                  <div className="font-mono text-[15px] text-[#2C3E50] flex items-center gap-3">
                    <span className="text-[12px] font-semibold text-[#4A90E2] bg-[#EBF2FC] px-2.5 py-1 rounded-md border border-[#4A90E2]/20">
                      {c.method}
                    </span>
                    <span>{c.path}</span>
                  </div>
                  <span className="text-[10px] text-[#94A3B8] uppercase font-mono">
                    {c.status}
                  </span>
                </div>

                <p className="text-[14px] text-[#6B7C93]">{c.description}</p>

                {/* Authentication Spec */}
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider">
                    Authentication
                  </div>
                  <div className="font-mono text-[13px] text-[#6B7C93]">
                    {c.authRequired ? 'Bearer Token' : 'None Required'}
                  </div>
                </div>

                {/* Response Payload Schema */}
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider">
                    Response 200 Schema
                  </div>
                  <pre className="p-4 bg-[#F0F4F8] border border-[#E1E8ED] rounded-xl font-mono text-[13px] text-[#4A90E2] overflow-x-auto">
                    {JSON.stringify(
                      c.responseSchema || {
                        success: true,
                        data: {
                          id: 'str',
                          status: 'active',
                          timestamp: '2026-08-17T18:00:00Z',
                        },
                      },
                      null,
                      2
                    )}
                  </pre>
                </div>

                {/* Consumed By Components */}
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider">
                    Used By
                  </div>
                  <div className="flex gap-2 text-[13px] text-[#6B7C93]">
                    <span className="bg-white px-3 py-1.5 rounded-lg border border-[#E1E8ED] shadow-subtle">
                      Driver Map
                    </span>
                    <span className="bg-white px-3 py-1.5 rounded-lg border border-[#E1E8ED] shadow-subtle">
                      Live Telemetry Consumer
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </ProjectLayout>
  );
}
