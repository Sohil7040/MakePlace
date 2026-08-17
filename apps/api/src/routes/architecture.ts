import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { anyAuthenticated } from '../lib/auth.js';
import { prisma } from '../lib/prisma.js';

export async function architectureRoutes(app: FastifyInstance) {
  // Get Architecture graph & DB models
  app.get('/api/v1/projects/:projectId/architecture', { preHandler: anyAuthenticated }, async (request) => {
    const { projectId } = request.params as { projectId: string };

    const components = await prisma.architectureComponent.findMany({
      where: { projectId },
      include: { sourceConnections: true, targetConnections: true },
    });

    const connections = await prisma.architectureConnection.findMany({
      where: { projectId },
    });

    const databaseModels = await prisma.databaseModel.findMany({
      where: { projectId },
    });

    return { components, connections, databaseModels };
  });

  // Create Architecture Component
  app.post('/api/v1/architecture/components', { preHandler: anyAuthenticated }, async (request, reply) => {
    const body = request.body as { projectId: string; name: string; type: string; description: string; techStack: string };

    const component = await prisma.architectureComponent.create({
      data: {
        projectId: body.projectId,
        name: body.name,
        type: body.type || 'service',
        description: body.description || '',
        techStack: body.techStack || '',
      },
    });

    return reply.status(201).send({ component });
  });

  // Create Architecture Connection
  app.post('/api/v1/architecture/connections', { preHandler: anyAuthenticated }, async (request, reply) => {
    const body = request.body as { projectId: string; sourceComponentId: string; targetComponentId: string; label?: string; protocol?: string };

    const connection = await prisma.architectureConnection.create({
      data: {
        projectId: body.projectId,
        sourceComponentId: body.sourceComponentId,
        targetComponentId: body.targetComponentId,
        label: body.label || 'Connected',
        protocol: body.protocol || 'HTTP/JSON',
      },
    });

    return reply.status(201).send({ connection });
  });

  // Create Database Model Schema
  app.post('/api/v1/architecture/models', { preHandler: anyAuthenticated }, async (request, reply) => {
    const body = request.body as { projectId: string; name: string; description: string; fields: any[] };

    const dbModel = await prisma.databaseModel.create({
      data: {
        projectId: body.projectId,
        name: body.name,
        description: body.description || '',
        fields: body.fields || [],
      },
    });

    return reply.status(201).send({ dbModel });
  });
}
