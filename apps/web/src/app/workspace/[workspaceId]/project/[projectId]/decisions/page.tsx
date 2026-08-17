'use client';

import React, { useEffect, useState } from 'react';
import { ProjectLayout } from '@/components/layout/project-layout';
import { decisionsApi, ProjectDecision } from '@/lib/api';

export default function DecisionsPage({
  params,
}: {
  params: { workspaceId: string; projectId: string };
}) {
  const [decisions, setDecisions] = useState<ProjectDecision[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [decisionText, setDecisionText] = useState('');
  const [reason, setReason] = useState('');
  const [alternatives, setAlternatives] = useState('');

  useEffect(() => {
    fetchDecisions();
  }, [params.projectId]);

  const fetchDecisions = () => {
    setLoading(true);
    decisionsApi
      .listByProject(params.projectId)
      .then((res) => setDecisions(res.decisions))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !decisionText || !reason) return;

    try {
      await decisionsApi.create({
        projectId: params.projectId,
        title,
        decision: decisionText,
        reason,
        alternatives: alternatives || 'None',
      });
      setShowModal(false);
      setTitle('');
      setDecisionText('');
      setReason('');
      setAlternatives('');
      fetchDecisions();
    } catch (err) {
      console.error('Decision create error:', err);
    }
  };

  if (loading) {
    return (
      <ProjectLayout title="Loading Decisions...">
        <div className="py-20 text-center text-xs text-[#777C73]">Loading decision log...</div>
      </ProjectLayout>
    );
  }

  return (
    <ProjectLayout
      title="Project Decisions"
      subtitle="Architectural & Technical Decision Record (ADRs)"
    >
      <div className="space-y-8 max-w-3xl text-xs text-[#F2F3EE] font-sans pt-2">
        <div className="flex items-center justify-between border-b border-[#2A2D28] pb-4">
          <div className="space-y-1">
            <h2 className="text-xl font-medium tracking-tight text-[#F2F3EE]">
              Decision Record Log
            </h2>
            <p className="text-xs text-[#777C73]">
              Chronological record of key architectural choices and rationale.
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="px-3 py-1.5 bg-[#26352D] text-[#89A895] hover:bg-[#89A895] hover:text-[#111210] rounded transition-colors text-xs font-medium"
          >
            Record decision
          </button>
        </div>

        {/* Decisions List */}
        {decisions.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#777C73]">
            No decisions recorded yet. Important technical decisions will appear here.
          </div>
        ) : (
          <div className="space-y-8">
            {decisions.map((d) => (
              <div key={d.id} className="space-y-3 pb-6 border-b border-[#2A2D28]">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-[#F2F3EE]">{d.title}</h3>
                  <span className="text-[11px] text-[#777C73]">
                    {new Date(d.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="space-y-2 text-xs leading-relaxed">
                  <div>
                    <span className="text-[11px] font-semibold text-[#777C73] uppercase tracking-wider block mb-0.5">
                      Decision
                    </span>
                    <p className="text-[#F2F3EE]">{d.decision}</p>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-[#777C73] uppercase tracking-wider block mb-0.5">
                      Rationale
                    </span>
                    <p className="text-[#B6BAB1]">{d.reason}</p>
                  </div>
                  {d.alternatives && d.alternatives !== 'None' && (
                    <div>
                      <span className="text-[11px] font-semibold text-[#777C73] uppercase tracking-wider block mb-0.5">
                        Alternatives Considered
                      </span>
                      <p className="text-[#777C73]">{d.alternatives}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Record Decision Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <form
              onSubmit={handleCreate}
              className="w-full max-w-md bg-[#181A17] border border-[#2A2D28] rounded p-6 space-y-4 text-xs"
            >
              <h3 className="text-sm font-medium text-[#F2F3EE]">Record Decision (ADR)</h3>

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Decision title"
                required
                className="w-full bg-[#111210] border border-[#2A2D28] rounded p-2.5 text-xs text-[#F2F3EE] placeholder-[#777C73] focus:outline-none focus:border-[#89A895]"
              />

              <textarea
                value={decisionText}
                onChange={(e) => setDecisionText(e.target.value)}
                placeholder="What was decided?"
                required
                rows={2}
                className="w-full bg-[#111210] border border-[#2A2D28] rounded p-2.5 text-xs text-[#F2F3EE] placeholder-[#777C73] focus:outline-none focus:border-[#89A895] resize-none"
              />

              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Why was this decided?"
                required
                rows={2}
                className="w-full bg-[#111210] border border-[#2A2D28] rounded p-2.5 text-xs text-[#F2F3EE] placeholder-[#777C73] focus:outline-none focus:border-[#89A895] resize-none"
              />

              <textarea
                value={alternatives}
                onChange={(e) => setAlternatives(e.target.value)}
                placeholder="Alternatives considered"
                rows={2}
                className="w-full bg-[#111210] border border-[#2A2D28] rounded p-2.5 text-xs text-[#F2F3EE] placeholder-[#777C73] focus:outline-none focus:border-[#89A895] resize-none"
              />

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-3 py-1.5 bg-[#111210] text-[#777C73] hover:text-[#F2F3EE] rounded text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-[#26352D] text-[#89A895] hover:bg-[#89A895] hover:text-[#111210] rounded text-xs font-medium"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </ProjectLayout>
  );
}

