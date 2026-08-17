import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { anyAuthenticated } from '../lib/auth.js';
import { prisma } from '../lib/prisma.js';
import { generateHackathonPlan } from '../lib/ai/hackathon-planner.js';

export async function hackathonRoutes(app: FastifyInstance) {
  // Trigger 🔥 Hackathon Emergency Mode Analysis
  app.post('/api/v1/projects/:projectId/hackathon-mode', { preHandler: anyAuthenticated }, async (request, reply) => {
    const { projectId } = request.params as { projectId: string };
    const { remainingHours } = (request.body as { remainingHours?: number }) || {};

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        blueprint: true,
        tasks: true,
        members: { include: { user: true } },
      },
    });

    if (!project) return reply.status(404).send({ error: 'Project not found' });

    const hours = remainingHours || 6;

    const plan = await generateHackathonPlan({
      remainingHours: hours,
      tasks: project.tasks,
      teamMembers: project.members.map((m) => ({ name: m.user.name, role: m.role })),
      blueprintFeatures: (project.blueprint?.features as any[]) || [],
    });

    return { hackathonPlan: plan };
  });
}
