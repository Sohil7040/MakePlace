import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { anyAuthenticated } from '../lib/auth.js';
import { prisma } from '../lib/prisma.js';
import { processAndEmbedDocument } from '../lib/ai/rag-service.js';

const uploadDocSchema = z.object({
  projectId: z.string(),
  workspaceId: z.string(),
  title: z.string().min(1),
  fileUrl: z.string().url(),
  fileType: z.string().default('text/plain'),
  extractedText: z.string().optional(),
});

export async function documentRoutes(app: FastifyInstance) {
  // List documents for a project
  app.get('/api/v1/projects/:projectId/documents', { preHandler: anyAuthenticated }, async (request) => {
    const { projectId } = request.params as { projectId: string };

    const documents = await prisma.document.findMany({
      where: { projectId },
      include: {
        _count: { select: { chunks: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return { documents };
  });

  // Create Document & Trigger Vector RAG Chunking
  app.post('/api/v1/documents', { preHandler: anyAuthenticated }, async (request, reply) => {
    const userId = request.user.id;
    const body = uploadDocSchema.parse(request.body);

    const doc = await prisma.document.create({
      data: {
        workspaceId: body.workspaceId,
        projectId: body.projectId,
        title: body.title,
        fileUrl: body.fileUrl,
        fileType: body.fileType,
        extractedText: body.extractedText || body.title,
        status: 'processing',
      },
    });

    // Trigger async vector chunking & embedding
    processAndEmbedDocument(doc.id, body.extractedText || body.title).catch((e) => {
      app.log.error(e, `RAG chunking failed for document: ${doc.id}`);
    });

    await prisma.activity.create({
      data: {
        workspaceId: body.workspaceId,
        projectId: body.projectId,
        userId,
        action: 'uploaded_document',
        entityType: 'document',
        entityId: doc.id,
        metadata: { title: doc.title },
      },
    });

    return reply.status(201).send({ document: doc });
  });

  // Delete Document
  app.delete('/api/v1/documents/:id', { preHandler: anyAuthenticated }, async (request) => {
    const { id } = request.params as { id: string };
    await prisma.document.delete({ where: { id } });
    return { success: true };
  });
}
