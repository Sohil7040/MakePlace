import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { anyAuthenticated } from '../lib/auth.js';
import { prisma } from '../lib/prisma.js';
import { analyzeChangeImpact } from '../lib/ai/impact-analyzer.js';

const createContractSchema = z.object({
  projectId: z.string(),
  method: z.string().default('GET'),
  path: z.string().min(1),
  description: z.string(),
  requestSchema: z.any().optional(),
  responseSchema: z.any().optional(),
  authRequired: z.boolean().default(true),
  status: z.enum(['draft', 'approved', 'implemented', 'deprecated', 'breaking']).default('draft'),
  version: z.string().default('1.0.0'),
});

const updateContractSchema = createContractSchema.partial();

export async function contractRoutes(app: FastifyInstance) {
  // List API Contracts
  app.get('/api/v1/projects/:projectId/contracts', { preHandler: anyAuthenticated }, async (request) => {
    const { projectId } = request.params as { projectId: string };

    const contracts = await prisma.apiContract.findMany({
      where: { projectId },
      include: { owner: true, tasks: true },
      orderBy: { createdAt: 'desc' },
    });

    return { contracts };
  });

  // Create API Contract
  app.post('/api/v1/contracts', { preHandler: anyAuthenticated }, async (request, reply) => {
    const userId = request.user.id;
    const body = createContractSchema.parse(request.body);

    const contract = await prisma.apiContract.create({
      data: {
        projectId: body.projectId,
        ownerId: userId,
        method: body.method.toUpperCase(),
        path: body.path,
        description: body.description,
        requestSchema: body.requestSchema || {},
        responseSchema: body.responseSchema || {},
        authRequired: body.authRequired,
        status: body.status,
        version: body.version,
      },
    });

    return reply.status(201).send({ contract });
  });

  // Update Contract & Run Change Impact Analysis
  app.patch('/api/v1/contracts/:id', { preHandler: anyAuthenticated }, async (request, reply) => {
    const userId = request.user.id;
    const { id } = request.params as { id: string };
    const body = updateContractSchema.parse(request.body);

    const existing = await prisma.apiContract.findUnique({ where: { id } });
    if (!existing) return reply.status(404).send({ error: 'Contract not found' });

    const contract = await prisma.apiContract.update({
      where: { id },
      data: {
        ...(body.method && { method: body.method.toUpperCase() }),
        ...(body.path && { path: body.path }),
        ...(body.description && { description: body.description }),
        ...(body.requestSchema && { requestSchema: body.requestSchema }),
        ...(body.responseSchema && { responseSchema: body.responseSchema }),
        ...(body.status && { status: body.status }),
        ...(body.version && { version: body.version }),
        lastChangedAt: new Date(),
      },
    });

    // Run AI Change Impact Analysis if path/method/schema changes
    let impactAnalysis = null;
    if (body.path || body.requestSchema || body.responseSchema || body.status === 'breaking') {
      const tasks = await prisma.task.findMany({ where: { projectId: existing.projectId } });
      const prs = await prisma.pullRequest.findMany({ where: { projectId: existing.projectId } });

      impactAnalysis = await analyzeChangeImpact({
        entityType: 'api_contract',
        entityName: `${contract.method} ${contract.path}`,
        changeDescription: `Contract updated. Path: ${contract.path}, Status: ${contract.status}`,
        projectId: existing.projectId,
        tasks,
        pullRequests: prs,
      });

      if (impactAnalysis.hasBreakingChange) {
        // Create Notification
        await prisma.notification.create({
          data: {
            userId,
            projectId: existing.projectId,
            title: `⚠️ Breaking Change Warning: ${contract.method} ${contract.path}`,
            message: impactAnalysis.summary,
            type: 'breaking_change',
            linkUrl: `/workspace/${existing.projectId}/contracts`,
          },
        });
      }
    }

    return { contract, impactAnalysis };
  });
}
