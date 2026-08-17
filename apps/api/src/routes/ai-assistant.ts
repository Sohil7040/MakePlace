import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { anyAuthenticated } from '../lib/auth.js';
import { prisma } from '../lib/prisma.js';
import { askProjectAssistant } from '../lib/ai/rag-service.js';

const chatSchema = z.object({
  projectId: z.string(),
  conversationId: z.string().optional(),
  message: z.string().min(1),
});

export async function aiAssistantRoutes(app: FastifyInstance) {
  // Query Global AI Project Assistant with RAG
  app.post('/api/v1/ai/chat', { preHandler: anyAuthenticated }, async (request, reply) => {
    const userId = request.user.id;
    const body = chatSchema.parse(request.body);

    let conversationId = body.conversationId;
    if (!conversationId) {
      const conv = await prisma.aiConversation.create({
        data: {
          projectId: body.projectId,
          userId,
          title: `Chat: ${body.message.slice(0, 30)}...`,
        },
      });
      conversationId = conv.id;
    }

    // Save User message
    await prisma.aiMessage.create({
      data: {
        conversationId,
        role: 'user',
        content: body.message,
      },
    });

    // Ask AI Project Assistant using RAG pipeline
    const { answer, sources } = await askProjectAssistant({
      projectId: body.projectId,
      query: body.message,
      userMessage: body.message,
    });

    // Save Assistant message
    const assistantMsg = await prisma.aiMessage.create({
      data: {
        conversationId,
        role: 'assistant',
        content: answer,
        sources: sources as any,
      },
    });

    return {
      conversationId,
      message: assistantMsg,
      sources,
    };
  });

  // Get Chat History
  app.get('/api/v1/projects/:projectId/ai-conversations', { preHandler: anyAuthenticated }, async (request) => {
    const { projectId } = request.params as { projectId: string };

    const conversations = await prisma.aiConversation.findMany({
      where: { projectId },
      include: {
        messages: { orderBy: { createdAt: 'asc' } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return { conversations };
  });
}
