import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { anyAuthenticated } from '../lib/auth.js';
import { prisma } from '../lib/prisma.js';

const createDecisionSchema = z.object({
  projectId: z.string(),
  title: z.string().min(2),
  decision: z.string().min(2),
  reason: z.string(),
  alternatives: z.string(),
  relatedFeatures: z.array(z.string()).optional(),
  relatedArchitecture: z.array(z.string()).optional(),
});

export async function decisionRoutes(app: FastifyInstance) {
  // List Decisions
  app.get('/api/v1/projects/:projectId/decisions', { preHandler: anyAuthenticated }, async (request) => {
    const { projectId } = request.params as { projectId: string };

    const decisions = await prisma.projectDecision.findMany({
      where: { projectId },
      include: { author: true },
      orderBy: { createdAt: 'desc' },
    });

    return { decisions };
  });

  // Create Decision (ADR)
  app.post('/api/v1/decisions', { preHandler: anyAuthenticated }, async (request, reply) => {
    const userId = request.user.id;
    const body = createDecisionSchema.parse(request.body);

    const decision = await prisma.projectDecision.create({
      data: {
        projectId: body.projectId,
        authorId: userId,
        title: body.title,
        decision: body.decision,
        reason: body.reason,
        alternatives: body.alternatives,
        relatedFeatures: body.relatedFeatures || [],
        relatedArchitecture: body.relatedArchitecture || [],
      },
      include: { author: true },
    });

    await prisma.activity.create({
      data: {
        workspaceId: (await prisma.project.findUnique({ where: { id: body.projectId } }))?.workspaceId || '',
        projectId: body.projectId,
        userId,
        action: 'created_decision',
        entityType: 'decision',
        entityId: decision.id,
        metadata: { title: decision.title },
      },
    });

    return reply.status(201).send({ decision });
  });
}
