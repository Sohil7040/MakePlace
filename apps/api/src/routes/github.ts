import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { anyAuthenticated } from '../lib/auth.js';
import { prisma } from '../lib/prisma.js';
import { generateJSON } from '../lib/ai/gemini-provider.js';

export async function githubRoutes(app: FastifyInstance) {
  // List connected repositories & PRs
  app.get('/api/v1/projects/:projectId/github', { preHandler: anyAuthenticated }, async (request) => {
    const { projectId } = request.params as { projectId: string };

    const repos = await prisma.gitRepository.findMany({
      where: { projectId },
      include: { pullRequests: { include: { linkedTask: true } } },
    });

    const prs = await prisma.pullRequest.findMany({
      where: { projectId },
      include: { linkedTask: true, gitRepo: true },
      orderBy: { createdAt: 'desc' },
    });

    return { repositories: repos, pullRequests: prs };
  });

  // Connect GitHub Repo
  app.post('/api/v1/projects/:projectId/github/repositories', { preHandler: anyAuthenticated }, async (request, reply) => {
    const { projectId } = request.params as { projectId: string };
    const { repoName, repoUrl } = request.body as { repoName: string; repoUrl: string };

    const repo = await prisma.gitRepository.create({
      data: {
        projectId,
        repoName,
        repoUrl,
        provider: 'github',
      },
    });

    return reply.status(201).send({ repository: repo });
  });

  // Trigger AI PR Review against Project Constitution & Contracts
  app.post('/api/v1/pull-requests/:id/ai-review', { preHandler: anyAuthenticated }, async (request, reply) => {
    const { id } = request.params as { id: string };

    const pr = await prisma.pullRequest.findUnique({
      where: { id },
      include: {
        project: {
          include: { constitution: true, apiContracts: true },
        },
        linkedTask: true,
      },
    });

    if (!pr) return reply.status(404).send({ error: 'Pull Request not found' });

    const prompt = `You are ALIGN AI Code Reviewer.
Review the following Pull Request against our PROJECT CONSTITUTION and API CONTRACTS.

PR Title: ${pr.title}
Author: ${pr.author}
Branch: ${pr.branch} -> ${pr.targetBranch}
Linked Task: ${pr.linkedTask ? pr.linkedTask.title : 'None'}

Constitution:
${pr.project.constitution ? JSON.stringify(pr.project.constitution) : 'Standard rules'}

API Contracts:
${JSON.stringify(pr.project.apiContracts)}

Does this code change align with our architecture, naming conventions, and API contracts?
Generate JSON:
{
  "score": 92,
  "alignment": "High Alignment — Follows API contract and error format conventions.",
  "suggestedFixes": [
    "Verify Zod payload validation in new handler"
  ]
}`;

    const reviewSummary = await generateJSON(prompt, {
      score: 90,
      alignment: 'Passed — Adheres to Project Constitution coding standards.',
      suggestedFixes: ['Add unit test coverage for newly added routes.'],
    });

    const updatedPR = await prisma.pullRequest.update({
      where: { id },
      data: { aiReviewSummary: reviewSummary as any },
    });

    return { pullRequest: updatedPR, reviewSummary };
  });
}
