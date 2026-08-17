import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { anyAuthenticated } from '../lib/auth.js';
import { prisma } from '../lib/prisma.js';
import { generateTasksFromBlueprint, generateWorkPrompt } from '../lib/ai/task-planner.js';

const createTaskSchema = z.object({
  projectId: z.string(),
  title: z.string().min(2),
  description: z.string().optional(),
  ownerId: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  status: z.enum(['backlog', 'todo', 'in_progress', 'blocked', 'review', 'done', 'cancelled']).default('todo'),
  estimate: z.string().optional(),
  acceptanceCriteria: z.array(z.string()).optional(),
  suggestedBranch: z.string().optional(),
  relatedApiId: z.string().optional(),
  relatedModelId: z.string().optional(),
});

const updateTaskSchema = createTaskSchema.partial();

export async function taskRoutes(app: FastifyInstance) {
  // List tasks for a project
  app.get('/api/v1/projects/:projectId/tasks', { preHandler: anyAuthenticated }, async (request) => {
    const { projectId } = request.params as { projectId: string };

    const targetProj = await prisma.project.findFirst({
      where: { OR: [{ id: projectId }, { slug: projectId }] },
    });
    const resolvedId = targetProj ? targetProj.id : projectId;

    const tasks = await prisma.task.findMany({
      where: { projectId: resolvedId },
      include: {
        owner: true,
        createdBy: true,
        dependencies: { include: { dependsOnTask: true } },
        dependentOn: { include: { task: true } },
        relatedApi: true,
        relatedModel: true,
      },
      orderBy: { order: 'asc' },
    });

    return { tasks };
  });

  // Create Task
  app.post('/api/v1/tasks', { preHandler: anyAuthenticated }, async (request, reply) => {
    const userId = request.user.id;
    const body = createTaskSchema.parse(request.body);

    const task = await prisma.task.create({
      data: {
        projectId: body.projectId,
        title: body.title,
        description: body.description || '',
        ownerId: body.ownerId || null,
        priority: body.priority,
        status: body.status,
        estimate: body.estimate || '1h',
        acceptanceCriteria: body.acceptanceCriteria || [],
        suggestedBranch: body.suggestedBranch || `feature/${body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        relatedApiId: body.relatedApiId || null,
        relatedModelId: body.relatedModelId || null,
        createdByUserId: userId,
      },
      include: { owner: true, relatedApi: true },
    });

    await prisma.activity.create({
      data: {
        workspaceId: (await prisma.project.findUnique({ where: { id: body.projectId } }))?.workspaceId || '',
        projectId: body.projectId,
        userId,
        action: 'created_task',
        entityType: 'task',
        entityId: task.id,
        metadata: { title: task.title },
      },
    });

    return reply.status(201).send({ task });
  });

  // Update Task
  app.patch('/api/v1/tasks/:id', { preHandler: anyAuthenticated }, async (request, reply) => {
    const userId = request.user.id;
    const { id } = request.params as { id: string };
    const body = updateTaskSchema.parse(request.body);

    const existing = await prisma.task.findUnique({ where: { id } });
    if (!existing) return reply.status(404).send({ error: 'Task not found' });

    const task = await prisma.task.update({
      where: { id },
      data: {
        ...(body.title && { title: body.title }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.ownerId !== undefined && { ownerId: body.ownerId }),
        ...(body.priority && { priority: body.priority }),
        ...(body.status && { status: body.status }),
        ...(body.estimate !== undefined && { estimate: body.estimate }),
        ...(body.acceptanceCriteria && { acceptanceCriteria: body.acceptanceCriteria }),
        ...(body.suggestedBranch && { suggestedBranch: body.suggestedBranch }),
      },
      include: { owner: true, relatedApi: true },
    });

    if (body.status && body.status !== existing.status) {
      await prisma.activity.create({
        data: {
          workspaceId: (await prisma.project.findUnique({ where: { id: existing.projectId } }))?.workspaceId || '',
          projectId: existing.projectId,
          userId,
          action: 'updated_task_status',
          entityType: 'task',
          entityId: task.id,
          metadata: { title: task.title, oldStatus: existing.status, newStatus: body.status },
        },
      });
    }

    return { task };
  });

  // Delete Task
  app.delete('/api/v1/tasks/:id', { preHandler: anyAuthenticated }, async (request) => {
    const { id } = request.params as { id: string };
    await prisma.task.delete({ where: { id } });
    return { success: true };
  });

  // Auto-generate AI Tasks from Project Blueprint
  app.post('/api/v1/projects/:projectId/generate-tasks', { preHandler: anyAuthenticated }, async (request, reply) => {
    const userId = request.user.id;
    const { projectId } = request.params as { projectId: string };

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: { blueprint: true, members: { include: { user: true } }, constitution: true },
    });

    if (!project || !project.blueprint) {
      return reply.status(400).send({ error: 'Project or approved blueprint not found' });
    }

    const members = project.members.map((m) => ({
      id: m.userId,
      name: m.user.name,
      role: m.role,
      skills: m.user.skills,
    }));

    const generated = await generateTasksFromBlueprint({
      blueprint: project.blueprint,
      constitution: project.constitution,
      teamMembers: members,
    });

    const createdTasks: any[] = [];
    for (let idx = 0; idx < generated.length; idx++) {
      const g = generated[idx];
      const ownerId = g.suggestedOwnerIndex !== undefined && members[g.suggestedOwnerIndex]
        ? members[g.suggestedOwnerIndex].id
        : members[0]?.id || userId;

      const task = await prisma.task.create({
        data: {
          projectId,
          title: g.title,
          description: g.description,
          ownerId,
          priority: g.priority,
          status: 'todo',
          estimate: g.estimate,
          acceptanceCriteria: g.acceptanceCriteria,
          suggestedBranch: g.suggestedBranch,
          isAiGenerated: true,
          createdByUserId: userId,
          order: idx,
        },
      });
      createdTasks.push(task);
    }

    return reply.status(201).send({ tasks: createdTasks });
  });

  // Generate Personalized Developer Work Prompt
  app.get('/api/v1/tasks/:id/work-prompt', { preHandler: anyAuthenticated }, async (request, reply) => {
    const { id } = request.params as { id: string };

    const task = await prisma.task.findUnique({
      where: { id },
      include: {
        project: {
          include: {
            constitution: true,
            apiContracts: true,
            databaseModels: true,
          },
        },
        relatedApi: true,
        relatedModel: true,
      },
    });

    if (!task) return reply.status(404).send({ error: 'Task not found' });

    const workPrompt = await generateWorkPrompt({
      task,
      project: task.project,
      constitution: task.project.constitution,
      apiContracts: task.relatedApi ? [task.relatedApi] : task.project.apiContracts,
      dbModels: task.relatedModel ? [task.relatedModel] : task.project.databaseModels,
    });

    return { taskId: id, title: task.title, workPrompt };
  });
}
