'use client';

import React, { useEffect, useState } from 'react';
import { ProjectLayout } from '@/components/layout/project-layout';
import { documentsApi, Document } from '@/lib/api';
import Link from 'next/link';
import { Search, Upload, FileText, Cloud } from 'lucide-react';

export default function DocumentsPage({
  params,
}: {
  params: { workspaceId: string; projectId: string };
}) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    fetchDocuments();
  }, [params.projectId]);

  const fetchDocuments = () => {
    setLoading(true);
    documentsApi
      .listByProject(params.projectId)
      .then((res) => setDocuments(res.documents))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  if (loading) {
    return (
      <ProjectLayout title="Project Knowledge" subtitle="Documents & Requirements Ingestion">
        <div className="max-w-4xl pt-4 animate-pulse space-y-8">
          <div className="space-y-2">
            <div className="h-8 w-56 bg-[#E1E8ED] rounded" />
            <div className="h-4 w-96 bg-[#F0F4F8] rounded" />
          </div>
          <div className="h-12 w-full bg-[#F0F4F8] rounded-lg" />
          <div className="h-48 w-full bg-[#F0F4F8] rounded-lg" />
        </div>
      </ProjectLayout>
    );
  }

  return (
    <ProjectLayout
      title="Project Knowledge"
      subtitle="Documents & Requirements Ingestion"
    >
      <div className="space-y-8 max-w-4xl font-sans pt-2">
        {/* Page Title */}
        <div className="space-y-1 pb-5 border-b border-[#E1E8ED]">
          <h2 className="text-[26px] font-semibold tracking-tight text-[#2C3E50]">
            Knowledge Base
          </h2>
          <p className="text-[15px] text-[#6B7C93] leading-relaxed">
            Project documentation, technical specifications, and vector-embedded background specs.
          </p>
        </div>

        {/* Query Project Knowledge Input */}
        <div className="space-y-3">
          <div className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider">
            Query Project Knowledge
          </div>
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask Align a question about these documents..."
                className="w-full h-12 bg-white border border-[#E1E8ED] rounded-lg pl-10 pr-4 text-[15px] text-[#2C3E50] placeholder-[#94A3B8] focus:outline-none focus:border-[#4A90E2] focus:ring-2 focus:ring-[#4A90E2]/20 shadow-card transition-all"
              />
            </div>
            <Link
              href={`/workspace/${params.workspaceId}/project/${params.projectId}/ai-assistant?q=${encodeURIComponent(query)}`}
              className="h-12 px-6 bg-[#4A90E2] text-white hover:bg-[#3A7BD5] rounded-lg text-[15px] font-medium flex items-center gap-2 shadow-card transition-all"
            >
              Ask Align
            </Link>
          </div>
        </div>

        {/* Documents Inventory */}
        <div className="space-y-4 pt-5 border-t border-[#E1E8ED]">
          <div className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider">
            Documents ({documents.length})
          </div>

          {documents.length === 0 ? (
            /* ─── Rich Empty State ─── */
            <div className="bg-white border border-[#E1E8ED] rounded-xl shadow-card p-10 text-center space-y-6">
              {/* Pastel Upload Illustration */}
              <div className="flex justify-center">
                <div className="w-24 h-24 bg-[#EBF2FC] rounded-full flex items-center justify-center">
                  <Cloud className="w-12 h-12 text-[#4A90E2]" />
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-[#2C3E50]">
                  No Project Documents Yet
                </h3>
                <p className="text-[15px] text-[#6B7C93] max-w-md mx-auto leading-relaxed">
                  Upload requirements, architecture notes, API documentation, or other project files to build your knowledge base.
                </p>
              </div>

              {/* Drag & Drop Zone */}
              <div className="border-2 border-dashed border-[#E1E8ED] rounded-xl p-8 hover:border-[#4A90E2] hover:bg-[#EBF2FC]/30 transition-all cursor-pointer group">
                <div className="flex flex-col items-center gap-3">
                  <Upload className="w-8 h-8 text-[#94A3B8] group-hover:text-[#4A90E2] transition-colors" />
                  <p className="text-[15px] text-[#6B7C93] group-hover:text-[#4A90E2] transition-colors">
                    Drag & drop files here, or click to browse
                  </p>
                </div>
              </div>

              <button className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border-2 border-[#4A90E2] text-[#4A90E2] hover:bg-[#4A90E2] hover:text-white rounded-lg text-[15px] font-medium transition-all shadow-subtle">
                <Upload className="w-4 h-4" />
                Upload document
              </button>

              <p className="text-[13px] text-[#94A3B8]">
                Supported formats: PDF, DOCX, MD, TXT
              </p>
            </div>
          ) : (
            /* ─── Document List ─── */
            <div className="bg-white border border-[#E1E8ED] rounded-xl shadow-card divide-y divide-[#E1E8ED]">
              {documents.map((doc) => (
                <div key={doc.id} className="p-4 flex items-center justify-between hover:bg-[#F8F9FA] transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-[#EBF2FC] rounded-lg flex items-center justify-center">
                      <FileText className="w-4 h-4 text-[#4A90E2]" />
                    </div>
                    <div className="space-y-0.5">
                      <div className="text-[14px] font-medium text-[#2C3E50]">
                        {doc.title}
                      </div>
                      <div className="text-[12px] text-[#94A3B8] flex items-center gap-2 font-mono">
                        <span>{doc.fileType || 'Document'}</span>
                        <span>·</span>
                        <span>{doc.chunkCount} vector chunks</span>
                      </div>
                    </div>
                  </div>

                  <span className="text-[11px] uppercase font-mono text-[#7ED321] bg-[#ECFDF5] px-2.5 py-1 rounded-md border border-[#7ED321]/20 font-medium">
                    {doc.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </ProjectLayout>
  );
}
