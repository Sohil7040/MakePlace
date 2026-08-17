'use client';

import React, { useState } from 'react';
import { ProjectLayout } from '@/components/layout/project-layout';
import { aiAssistantApi } from '@/lib/api';

export default function AiAssistantPage({
  params,
}: {
  params: { workspaceId: string; projectId: string };
}) {
  const [messages, setMessages] = useState<Array<{ role: string; content: string; sources?: any[] }>>([
    {
      role: 'assistant',
      content: `Ask Align anything about the project context, technical architecture, API contracts, task dependencies, or work prioritization.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const res = await aiAssistantApi.chat(params.projectId, userMsg);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: res.message.content, sources: res.sources },
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: `Error: ${err.message || 'Unable to retrieve project context.'}` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const sampleQuestions = [
    "What should I work on next?",
    "What tasks are currently blocked?",
    "Why was PostgreSQL selected for storage?",
    "What depends on the driver location API?",
  ];

  return (
    <ProjectLayout title="Ask Align" subtitle="Project Context & Architecture Intelligence">
      <div className="max-w-2xl mx-auto space-y-8 font-sans pt-2">
        <div className="space-y-1 pb-4 border-b border-[#E1E8ED]">
          <h2 className="text-xl font-semibold tracking-tight text-[#2C3E50]">
            Ask Align
          </h2>
          <p className="text-[14px] text-[#6B7C93]">
            Ask questions grounded strictly in this project's database, blueprint, tasks, and contracts.
          </p>
        </div>

        {/* Message Feed */}
        <div className="space-y-6">
          {messages.map((m, idx) => (
            <div key={idx} className="space-y-1.5">
              <div className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider font-mono">
                {m.role === 'user' ? 'YOU' : 'ALIGN'}
              </div>
              <div className={`text-[14px] leading-relaxed whitespace-pre-wrap p-4 rounded-xl shadow-card ${
                m.role === 'user'
                  ? 'bg-[#EBF2FC] text-[#2C3E50] border border-[#4A90E2]/20'
                  : 'bg-white text-[#2C3E50] border border-[#E1E8ED]'
              }`}>
                {m.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="space-y-1.5 animate-pulse">
              <div className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider font-mono">
                ALIGN
              </div>
              <div className="text-[14px] text-[#94A3B8]">Thinking...</div>
            </div>
          )}
        </div>

        {/* Sample Questions */}
        <div className="space-y-2 pt-4 border-t border-[#E1E8ED]">
          <div className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider">
            Suggested Questions
          </div>
          <div className="flex flex-wrap gap-2">
            {sampleQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => setInput(q)}
                className="text-[13px] bg-[#F0F4F8] hover:bg-[#EBF2FC] text-[#6B7C93] hover:text-[#4A90E2] px-3 py-1.5 rounded-lg border border-[#E1E8ED] transition-all"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} className="flex gap-3 pt-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about the project..."
            className="flex-1 h-12 bg-white border border-[#E1E8ED] rounded-lg px-4 text-[15px] text-[#2C3E50] placeholder-[#94A3B8] focus:outline-none focus:border-[#4A90E2] focus:ring-2 focus:ring-[#4A90E2]/20 shadow-card transition-all"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="h-12 px-6 bg-[#4A90E2] text-white hover:bg-[#3A7BD5] rounded-lg text-[15px] font-medium shadow-card transition-all disabled:opacity-50"
          >
            Ask
          </button>
        </form>
      </div>
    </ProjectLayout>
  );
}
