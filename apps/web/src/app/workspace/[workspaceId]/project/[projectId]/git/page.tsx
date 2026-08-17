'use client';

import React, { useEffect, useState } from 'react';
import { ProjectLayout } from '@/components/layout/project-layout';
import { githubApi, PullRequest } from '@/lib/api';
import { GitBranch, GitPullRequest, Bot, CheckCircle2, AlertTriangle, ExternalLink, Sparkles } from 'lucide-react';

export default function GitPage({
  params,
}: {
  params: { workspaceId: string; projectId: string };
}) {
  const [prs, setPrs] = useState<PullRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState<string | null>(null);

  useEffect(() => {
    fetchGit();
  }, [params.projectId]);

  const fetchGit = () => {
    setLoading(true);
    githubApi
      .get(params.projectId)
      .then((res) => setPrs(res.pullRequests))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  const handleRunReview = async (prId: string) => {
    setReviewing(prId);
    try {
      await githubApi.reviewPR(prId);
      fetchGit();
    } catch (err) {
      console.error('Review error:', err);
    } finally {
      setReviewing(null);
    }
  };

  return (
    <ProjectLayout
      title="GitHub Activity & AI PR Constitution Review"
      subtitle="Connect repositories, link PRs to tasks, and review code against the Project Constitution"
    >
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Repo Header */}
        <div className="bg-zinc-900/90 border border-zinc-800 p-6 rounded-2xl flex items-center justify-between shadow-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center text-white">
              <GitBranch className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                github.com/team-phoenix/smart-campus-mobility
                <a href="https://github.com/team-phoenix/smart-campus-mobility" target="_blank" rel="noreferrer">
                  <ExternalLink className="w-3.5 h-3.5 text-zinc-500 hover:text-white" />
                </a>
              </h2>
              <p className="text-xs text-zinc-400">Connected Repository (GitHub Integration Active)</p>
            </div>
          </div>

          <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-lg">
            Connected
          </span>
        </div>

        {/* Pull Requests List */}
        <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <GitPullRequest className="w-5 h-5 text-purple-400" />
              <h3 className="text-sm font-bold text-white">Linked Pull Requests</h3>
            </div>
            <span className="text-xs font-mono text-zinc-400">{prs.length} PRs</span>
          </div>

          <div className="space-y-4">
            {prs.map((pr) => (
              <div key={pr.id} className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-indigo-400 font-mono">#{pr.prNumber}</span>
                    <h4 className="text-xs font-bold text-white">{pr.title}</h4>
                  </div>

                  <span
                    className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold ${
                      pr.status === 'merged'
                        ? 'bg-purple-500/20 text-purple-300'
                        : 'bg-emerald-500/20 text-emerald-300'
                    }`}
                  >
                    {pr.status}
                  </span>
                </div>

                <div className="flex items-center gap-4 text-[11px] text-zinc-400 font-mono">
                  <span>Author: {pr.author}</span>
                  <span>Branch: {pr.branch} → {pr.targetBranch}</span>
                  {pr.linkedTask && <span className="text-indigo-400">Linked Task: {pr.linkedTask.title}</span>}
                </div>

                {/* AI PR Review Summary */}
                {pr.aiReviewSummary ? (
                  <div className="bg-zinc-900 p-3 rounded-lg border border-zinc-800 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-indigo-300 flex items-center gap-1.5">
                        <Bot className="w-3.5 h-3.5 text-indigo-400" /> ALIGN AI Constitution Review:
                      </span>
                      <span className="font-mono text-emerald-400 text-[11px]">
                        Score: {pr.aiReviewSummary.score}/100
                      </span>
                    </div>
                    <p className="text-zinc-300 text-[11px]">{pr.aiReviewSummary.alignment}</p>
                  </div>
                ) : (
                  <button
                    onClick={() => handleRunReview(pr.id)}
                    disabled={reviewing === pr.id}
                    className="px-3 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 rounded-lg text-xs font-semibold border border-indigo-500/30 transition-all flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {reviewing === pr.id ? 'Running AI Review...' : 'Run AI Constitution Review'}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </ProjectLayout>
  );
}
