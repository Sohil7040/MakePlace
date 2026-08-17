import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { anyAuthenticated } from '../lib/auth.js';
import { prisma } from '../lib/prisma.js';
import { analyzeProject } from '../lib/ai/project-analyzer.js';

const createProjectSchema = z.object({
  workspaceId: z.string(),
  name: z.string().min(2),
  description: z.string(),
  projectType: z.enum(['hackathon', 'college_project', 'startup', 'open_source', 'personal', 'other']).default('hackathon'),
  deadline: z.string().optional(),
  repoUrl: z.string().optional(),
  requirementsText: z.string().optional(),
});

export async function projectRoutes(app: FastifyInstance) {
  // List projects for a workspace
  app.get('/api/v1/workspaces/:workspaceId/projects', { preHandler: anyAuthenticated }, async (request) => {
    const { workspaceId } = request.params as { workspaceId: string };

    const projects = await prisma.project.findMany({
      where: { workspaceId },
      include: {
        blueprint: true,
        members: { include: { user: true } },
        _count: { select: { tasks: true, apiContracts: true, documents: true, decisions: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return { projects };
  });

  // Get project full context
  app.get('/api/v1/projects/:id', { preHandler: anyAuthenticated }, async (request, reply) => {
    const { id } = request.params as { id: string };

    const project = await prisma.project.findFirst({
      where: {
        OR: [
          { id },
          { slug: id },
        ],
      },
      include: {
        workspace: true,
        team: true,
        members: { include: { user: true } },
        blueprint: true,
        constitution: true,
        requirements: true,
        documents: true,
        tasks: {
          include: {
            owner: true,
            dependencies: { include: { dependsOnTask: true } },
            relatedApi: true,
          },
          orderBy: { order: 'asc' },
        },
        apiContracts: { include: { owner: true } },
        databaseModels: true,
        architectureComponents: {
          include: { sourceConnections: true, targetConnections: true },
        },
        architectureConnections: true,
        decisions: { include: { author: true } },
        gitRepositories: { include: { pullRequests: true } },
        integrationChecks: { orderBy: { ranAt: 'desc' }, take: 1 },
      },
    });

    if (!project) return reply.status(404).send({ error: 'Project not found' });
    return { project };
  });

  // Create New Project & Trigger AI Blueprint Ingestion
  app.post('/api/v1/projects', { preHandler: anyAuthenticated }, async (request, reply) => {
    const userId = request.user.id;
    const body = createProjectSchema.parse(request.body);

    const slug = body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const deadlineDate = body.deadline ? new Date(body.deadline) : new Date(Date.now() + 6 * 60 * 60 * 1000);

    const project = await prisma.project.create({
      data: {
        workspaceId: body.workspaceId,
        name: body.name,
        slug,
        description: body.description,
        projectType: body.projectType,
        deadline: deadlineDate,
        repoUrl: body.repoUrl || '',
        members: {
          create: { userId, role: 'lead' },
        },
      },
    });

    // Save requirement if provided
    if (body.requirementsText) {
      await prisma.requirement.create({
        data: {
          projectId: project.id,
          title: 'Project Requirements Spec',
          content: body.requirementsText,
          priority: 'high',
        },
      });
    }

    // Trigger AI Blueprint generation
    try {
      const blueprintData = await analyzeProject({
        projectName: body.name,
        description: body.description,
        projectType: body.projectType,
        deadline: body.deadline,
        requirementsText: body.requirementsText,
      });

      await prisma.projectBlueprint.create({
        data: {
          projectId: project.id,
          problemStatement: blueprintData.problemStatement,
          targetUsers: blueprintData.targetUsers,
          functionalRequirements: blueprintData.functionalRequirements,
          nonFunctionalRequirements: blueprintData.nonFunctionalRequirements,
          features: blueprintData.features,
          constraints: blueprintData.constraints,
          evaluationCriteria: blueprintData.evaluationCriteria,
          recommendedArchitecture: blueprintData.recommendedArchitecture,
          recommendedTechStack: blueprintData.recommendedTechStack,
          developmentPhases: blueprintData.developmentPhases,
          risks: blueprintData.risks,
          dependencies: blueprintData.dependencies,
          status: 'draft',
        },
      });
    } catch (e) {
      app.log.error(e, 'AI Blueprint generation warning');
    }

    // Record activity
    await prisma.activity.create({
      data: {
        workspaceId: body.workspaceId,
        projectId: project.id,
        userId,
        action: 'created_project',
        entityType: 'project',
        entityId: project.id,
        metadata: { name: project.name },
      },
    });

    return reply.status(201).send({ project });
  });

  // Approve Blueprint & Generate Constitution + Architecture + Tasks
  app.post('/api/v1/projects/:id/approve-blueprint', { preHandler: anyAuthenticated }, async (request, reply) => {
    const userId = request.user.id;
    const { id } = request.params as { id: string };

    const blueprint = await prisma.projectBlueprint.findUnique({ where: { projectId: id } });
    if (!blueprint) return reply.status(404).send({ error: 'Blueprint not found' });

    const updatedBlueprint = await prisma.projectBlueprint.update({
      where: { projectId: id },
      data: {
        status: 'approved',
        approvedAt: new Date(),
        approvedByUserId: userId,
      },
    });

    // Auto-create Project Constitution if missing
    let constitution = await prisma.projectConstitution.findUnique({ where: { projectId: id } });
    if (!constitution) {
      constitution = await prisma.projectConstitution.create({
        data: {
          projectId: id,
          repoStructure: 'Monorepo: apps/api (Fastify), apps/web (Next.js 14), prisma (Schemas)',
          namingConventions: 'camelCase for variables, PascalCase for components, snake_case for DB columns',
          codingConventions: 'Strict TypeScript. Zod schemas for all backend APIs.',
          apiConventions: 'RESTful URLs prefixed with /api/v1. Standard payload format.',
          databaseConventions: 'Relational PostgreSQL schema with CUID primary keys.',
          responseFormat: '{ success: true, data: { ... } }',
          errorFormat: '{ success: false, error: "message" }',
          gitBranchStrategy: 'feature/<feature-name> branches off main.',
          commitConventions: 'Conventional Commits format: feat: ..., fix: ..., docs: ...',
          envConventions: 'Store all secret keys in .env. Never expose secrets to web client.',
          testingRules: 'Typecheck and contract validation mandatory before merge.',
          documentationRules: 'Keep README.md updated with setup specs.',
        },
      });
    }

    await prisma.activity.create({
      data: {
        workspaceId: updatedBlueprint.projectId,
        projectId: id,
        userId,
        action: 'approved_blueprint',
        entityType: 'blueprint',
        metadata: { version: updatedBlueprint.version },
      },
    });

    return { success: true, blueprint: updatedBlueprint, constitution };
  });

  // Integration Health Check Score Calculation
  app.get('/api/v1/projects/:id/integration-health', { preHandler: anyAuthenticated }, async (request) => {
    const { id } = request.params as { id: string };

    const contracts = await prisma.apiContract.findMany({ where: { projectId: id } });
    const tasks = await prisma.task.findMany({ where: { projectId: id } });
    const dbModels = await prisma.databaseModel.findMany({ where: { projectId: id } });

    const draftContracts = contracts.filter((c) => c.status === 'draft' || c.status === 'breaking');
    const blockedTasks = tasks.filter((t) => t.status === 'blocked');
    const doneTasks = tasks.filter((t) => t.status === 'done');

    let score = 100;
    if (draftContracts.length > 0) score -= draftContracts.length * 5;
    if (blockedTasks.length > 0) score -= blockedTasks.length * 8;
    if (tasks.length > 0 && doneTasks.length === 0) score -= 10;

    score = Math.max(20, Math.min(100, score));

    const issues: any[] = [];
    if (draftContracts.length > 0) {
      issues.push({
        severity: 'warning',
        title: 'Unapproved API Contracts',
        description: `${draftContracts.length} API contract(s) are in draft or breaking status.`,
      });
    }
    if (blockedTasks.length > 0) {
      issues.push({
        severity: 'critical',
        title: 'Blocked Task Dependencies',
        description: `${blockedTasks.length} developer task(s) are currently blocked by dependencies.`,
      });
    }

    const check = await prisma.integrationCheck.create({
      data: {
        projectId: id,
        score,
        statusSummary: {
          contractsTotal: contracts.length,
          tasksCompleted: `${doneTasks.length} / ${tasks.length}`,
          blockedTasksCount: blockedTasks.length,
          dbModelsCount: dbModels.length,
        },
        issues,
      },
    });

    return { integrationHealth: check };
  });
}
