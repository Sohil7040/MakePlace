import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { anyAuthenticated } from '../lib/auth.js';
import { prisma } from '../lib/prisma.js';

const createWorkspaceSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  description: z.string().optional(),
});

export async function workspaceRoutes(app: FastifyInstance) {
  // List user's workspaces
  app.get('/api/v1/workspaces', { preHandler: anyAuthenticated }, async (request) => {
    const userId = request.user.id;

    const members = await prisma.workspaceMember.findMany({
      where: { userId },
      include: {
        workspace: {
          include: {
            _count: { select: { projects: true, members: true } },
          },
        },
      },
    });

    return { workspaces: members.map((m) => m.workspace) };
  });

  // Get workspace details by ID or slug
  app.get('/api/v1/workspaces/:idOrSlug', { preHandler: anyAuthenticated }, async (request, reply) => {
    const { idOrSlug } = request.params as { idOrSlug: string };

    const workspace = await prisma.workspace.findFirst({
      where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
      include: {
        members: { include: { user: true } },
        teams: true,
        projects: {
          include: {
            _count: { select: { tasks: true, members: true, apiContracts: true } },
            blueprint: { select: { status: true } },
          },
        },
      },
    });

    if (!workspace) return reply.status(404).send({ error: 'Workspace not found' });
    return { workspace };
  });

  // Create Workspace
  app.post('/api/v1/workspaces', { preHandler: anyAuthenticated }, async (request, reply) => {
    const userId = request.user.id;
    const body = createWorkspaceSchema.parse(request.body);

    const existing = await prisma.workspace.findUnique({ where: { slug: body.slug } });
    if (existing) return reply.status(400).send({ error: 'Workspace slug already taken' });

    const workspace = await prisma.workspace.create({
      data: {
        name: body.name,
        slug: body.slug,
        description: body.description || '',
        members: {
          create: { userId, role: 'owner' },
        },
        teams: {
          create: { name: 'Engineering Team', description: 'Default team' },
        },
      },
    });

    return reply.status(201).send({ workspace });
  });
}
