import type { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma.js';

export async function webhookRoutes(app: FastifyInstance) {
  app.post('/api/v1/webhooks/activity', async (request, reply) => {
    app.log.info({ body: request.body }, 'ALIGN Webhook: activity event');
    return reply.status(200).send({ received: true, event: 'activity' });
  });

  app.post('/api/v1/webhooks/breaking-change', async (request, reply) => {
    app.log.info({ body: request.body }, 'ALIGN Webhook: breaking-change alert');
    return reply.status(200).send({ received: true, event: 'breaking-change' });
  });
}
