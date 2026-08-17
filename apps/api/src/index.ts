import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import { authRoutes } from './routes/auth.js';
import { workspaceRoutes } from './routes/workspaces.js';
import { projectRoutes } from './routes/projects.js';
import { taskRoutes } from './routes/tasks.js';
import { documentRoutes } from './routes/documents.js';
import { contractRoutes } from './routes/contracts.js';
import { architectureRoutes } from './routes/architecture.js';
import { decisionRoutes } from './routes/decisions.js';
import { hackathonRoutes } from './routes/hackathon.js';
import { githubRoutes } from './routes/github.js';
import { aiAssistantRoutes } from './routes/ai-assistant.js';
import { uploadRoutes } from './routes/upload.js';
import { webhookRoutes } from './routes/webhooks.js';
import { prisma } from './lib/prisma.js';

const app = Fastify({ logger: true });

async function start() {
  await app.register(cors, {
    origin: [
      'http://localhost:3000',
      'https://align.dev',
      process.env.NEXT_PUBLIC_APP_URL || ''
    ].filter(Boolean),
    credentials: true,
  });

  await app.register(jwt, {
    secret: process.env.JWT_SECRET || 'dev-secret-change-me',
    sign: { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
  });

  app.get('/health', async () => ({ status: 'ok', service: 'ALIGN API Engine' }));

  // Register ALIGN Domain Routes
  await app.register(authRoutes);
  await app.register(workspaceRoutes);
  await app.register(projectRoutes);
  await app.register(taskRoutes);
  await app.register(documentRoutes);
  await app.register(contractRoutes);
  await app.register(architectureRoutes);
  await app.register(decisionRoutes);
  await app.register(hackathonRoutes);
  await app.register(githubRoutes);
  await app.register(aiAssistantRoutes);
  await app.register(uploadRoutes);
  await app.register(webhookRoutes);

  const port = Number(process.env.API_PORT || 3001);
  const host = '0.0.0.0';

  try {
    await app.listen({ port, host });
    app.log.info(`ALIGN API running on http://${host}:${port}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

async function shutdown() {
  await app.close();
  await prisma.$disconnect();
  process.exit(0);
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

start();
