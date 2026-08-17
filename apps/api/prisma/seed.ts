import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding ALIGN database with "Smart Campus Mobility" demo project...');

  // Clean existing data
  await prisma.activity.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.aiMessage.deleteMany();
  await prisma.aiConversation.deleteMany();
  await prisma.pullRequest.deleteMany();
  await prisma.gitRepository.deleteMany();
  await prisma.integrationCheck.deleteMany();
  await prisma.projectIntegration.deleteMany();
  await prisma.taskDependency.deleteMany();
  await prisma.task.deleteMany();
  await prisma.feature.deleteMany();
  await prisma.milestone.deleteMany();
  await prisma.apiContract.deleteMany();
  await prisma.databaseModel.deleteMany();
  await prisma.architectureConnection.deleteMany();
  await prisma.architectureComponent.deleteMany();
  await prisma.projectDecision.deleteMany();
  await prisma.projectConstitution.deleteMany();
  await prisma.projectBlueprint.deleteMany();
  await prisma.documentChunk.deleteMany();
  await prisma.document.deleteMany();
  await prisma.requirement.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.team.deleteMany();
  await prisma.workspaceMember.deleteMany();
  await prisma.workspace.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);

  // 1. Create Users
  const alex = await prisma.user.create({
    data: {
      name: 'Alex Chen',
      email: 'alex@align.dev',
      passwordHash,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      bio: 'Engineering Lead & Systems Architect. Hackathon enthusiast.',
      skills: ['TypeScript', 'Next.js', 'Fastify', 'PostgreSQL', 'System Architecture'],
      experience: 'Senior Lead Developer',
      availability: 'Full-time (Hackathon Mode)',
    },
  });

  const sarah = await prisma.user.create({
    data: {
      name: 'Sarah Lin',
      email: 'sarah@align.dev',
      passwordHash,
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      bio: 'Frontend Specialist & UI/UX Craftsman.',
      skills: ['React', 'Tailwind CSS', 'Framer Motion', 'React Flow', 'Mapbox'],
      experience: 'Frontend Engineer',
      availability: 'Full-time',
    },
  });

  const david = await prisma.user.create({
    data: {
      name: 'David Kim',
      email: 'david@align.dev',
      passwordHash,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      bio: 'Backend & Infrastructure Engineer.',
      skills: ['Node.js', 'Fastify', 'Prisma', 'PostgreSQL', 'Docker', 'Redis'],
      experience: 'Backend Engineer',
      availability: 'Full-time',
    },
  });

  const maya = await prisma.user.create({
    data: {
      name: 'Maya Patel',
      email: 'maya@align.dev',
      passwordHash,
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150',
      bio: 'AI & Data Systems Specialist.',
      skills: ['Gemini API', 'pgvector', 'Python', 'LangChain', 'RAG Architecture'],
      experience: 'AI Engineer',
      availability: 'Full-time',
    },
  });

  // 2. Create Workspace
  const workspace = await prisma.workspace.create({
    data: {
      name: 'Team Phoenix',
      slug: 'team-phoenix',
      description: 'Engineering workspace for fast-moving hackathon and product teams.',
      members: {
        create: [
          { userId: alex.id, role: 'owner' },
          { userId: sarah.id, role: 'admin' },
          { userId: david.id, role: 'member' },
          { userId: maya.id, role: 'member' },
        ],
      },
    },
  });

  // 3. Create Team
  const team = await prisma.team.create({
    data: {
      workspaceId: workspace.id,
      name: 'Mobility Squad',
      description: 'Building next-gen smart transit solutions for university campuses.',
    },
  });

  // 4. Create Seed Project: Smart Campus Mobility
  const deadlineHours = new Date(Date.now() + 6 * 60 * 60 * 1000); // 6 hours remaining

  const project = await prisma.project.create({
    data: {
      workspaceId: workspace.id,
      teamId: team.id,
      name: 'Smart Campus Mobility',
      slug: 'smart-campus-mobility',
      description: 'An AI-powered real-time shuttle tracking, dynamic route optimization, and student transit intelligence platform.',
      projectType: 'hackathon',
      status: 'active',
      deadline: deadlineHours,
      repoUrl: 'https://github.com/team-phoenix/smart-campus-mobility',
      members: {
        create: [
          { userId: alex.id, role: 'lead' },
          { userId: sarah.id, role: 'designer' },
          { userId: david.id, role: 'dev' },
          { userId: maya.id, role: 'ai_engineer' },
        ],
      },
    },
  });

  // 5. Requirements
  const req1 = await prisma.requirement.create({
    data: {
      projectId: project.id,
      title: 'Real-time Shuttle Tracking & Telemetry Streaming',
      content: 'System must ingest GPS telemetry from shuttle driver devices every 3 seconds and stream position updates to rider clients with sub-second latency.',
      priority: 'high',
      status: 'active',
    },
  });

  const req2 = await prisma.requirement.create({
    data: {
      projectId: project.id,
      title: 'AI Dynamic Route Optimization & Capacity Predictor',
      content: 'Use Gemini AI RAG to dynamically re-route shuttles during peak class change hours based on historical passenger density and real-time check-in signals.',
      priority: 'high',
      status: 'active',
    },
  });

  // 6. Documents & RAG Context
  const doc = await prisma.document.create({
    data: {
      workspaceId: workspace.id,
      projectId: project.id,
      title: 'Campus Transit Hackathon Problem Statement & API Spec.pdf',
      fileUrl: 'https://storage.align.dev/docs/campus-transit-spec.pdf',
      fileType: 'application/pdf',
      extractedText: `Smart Campus Mobility Hackathon 2026 Problem Statement:
University students lose an estimated 45 minutes daily waiting for campus shuttles with unknown arrival times. Shuttle drivers operate on rigid static loops without visibility into crowd concentrations.
Requirements:
1. Live vehicle tracking map with estimated arrivals.
2. Dynamic dispatch recommendations when stop queues exceed 30 passengers.
3. Mobile check-in badge for riders to reserve seats.
4. Clean REST API for fleet management.`,
      chunkCount: 2,
      status: 'embedded',
      chunks: {
        create: [
          {
            projectId: project.id,
            workspaceId: workspace.id,
            content: 'Problem: Students lose 45 minutes daily waiting for campus shuttles. Need live vehicle map and ETA predictions.',
            chunkIndex: 0,
            embedding: Array(768).fill(0.01),
          },
          {
            projectId: project.id,
            workspaceId: workspace.id,
            content: 'AI Dispatching requirement: Re-route drivers when stop queues exceed 30 passengers.',
            chunkIndex: 1,
            embedding: Array(768).fill(0.02),
          },
        ],
      },
    },
  });

  // 7. Project Blueprint
  await prisma.projectBlueprint.create({
    data: {
      projectId: project.id,
      problemStatement: 'Campus shuttles suffer from unpredictable arrival times, overcrowding during peak hours, and lack of real-time passenger capacity insights for campus transit management.',
      targetUsers: 'University Students, Shuttle Drivers, Campus Transportation Admins',
      functionalRequirements: [
        'Live interactive map with real-time shuttle location markers',
        'Student digital seat reservation & QR pass',
        'Driver automated stop queue density reporter',
        'AI Dynamic Dispatch suggestions when passenger queues overflow',
        'Integration health monitor for API telemetry contracts',
      ],
      nonFunctionalRequirements: [
        'Sub-second telemetry update latency via SSE',
        '99.9% API uptime under 1,000 concurrent student map connections',
        'Strict RAG data isolation per university workspace',
      ],
      features: [
        { name: 'Live Shuttle Telemetry Map', category: 'mvp', owner: 'Sarah Lin', status: 'in_progress' },
        { name: 'Rider Seat Check-in & Pass', category: 'mvp', owner: 'Sarah Lin', status: 'todo' },
        { name: 'Shuttle Location & Telemetry API', category: 'mvp', owner: 'David Kim', status: 'in_progress' },
        { name: 'Gemini AI Dynamic Dispatch Engine', category: 'important', owner: 'Maya Patel', status: 'in_progress' },
        { name: 'Fleet Analytics & Driver Heatmap', category: 'nice_to_have', owner: 'Alex Chen', status: 'backlog' },
      ],
      constraints: [
        'Must complete MVP build within 6-hour hackathon timeframe',
        'Single database instance (Neon Postgres with pgvector)',
        'Zero breaking API changes across frontend and backend boundaries',
      ],
      evaluationCriteria: [
        'Real-time accuracy of shuttle map updates',
        'Response time of AI dispatch recommendations (< 2s)',
        'Zero runtime crashes during peak demo flow',
      ],
      recommendedArchitecture: {
        frontend: 'Next.js 14 App Router + Tailwind CSS + Mapbox/React Flow',
        backend: 'Fastify 5 REST API + SSE stream endpoints',
        database: 'Neon PostgreSQL + Prisma ORM + pgvector extension',
        ai: 'Gemini 2.5 Flash for RAG and dynamic route analysis',
        storage: 'Cloudflare R2 for document ingestion',
      },
      recommendedTechStack: [
        { tech: 'Next.js 14', reason: 'High performance React framework with App Router and SSR' },
        { tech: 'Fastify 5', reason: 'Ultra-fast Node.js framework ideal for low-latency SSE telemetry' },
        { tech: 'Prisma + Neon Postgres', reason: 'Type-safe relational storage with instant serverless branch scaling' },
        { tech: 'Gemini API', reason: 'State-of-the-art multimodal context and fast structured JSON generation' },
      ],
      developmentPhases: [
        { phase: 'Phase 1', title: 'Architecture & Contracts', duration: '1 Hour', status: 'completed' },
        { phase: 'Phase 2', title: 'Core Telemetry & Map UI', duration: '2.5 Hours', status: 'in_progress' },
        { phase: 'Phase 3', title: 'AI Dispatch & RAG', duration: '1.5 Hours', status: 'in_progress' },
        { phase: 'Phase 4', title: 'Integration & Demo Prep', duration: '1 Hour', status: 'upcoming' },
      ],
      risks: [
        'High latency under heavy Map socket polling — Mitigation: SSE streaming',
        'Database connection pool exhaustion — Mitigation: Prisma connection proxy',
      ],
      dependencies: [
        'Fastify telemetry API required before Map component rendering',
        'Prisma Shuttle schema required before API route execution',
      ],
      status: 'approved',
      version: 1,
      approvedAt: new Date(),
      approvedByUserId: alex.id,
    },
  });

  // 8. Project Constitution
  await prisma.projectConstitution.create({
    data: {
      projectId: project.id,
      repoStructure: 'Monorepo setup: apps/api for Fastify server, apps/web for Next.js 14 web client, apps/api/prisma for ORM schemas.',
      namingConventions: 'camelCase for variables/methods, PascalCase for React components and Types, snake_case for PostgreSQL database column mappings.',
      codingConventions: 'Strict TypeScript. No `any` types allowed. Use Zod schemas for all backend request payloads.',
      apiConventions: 'RESTful URLs prefixed with /api/v1. Standard JSON payload: { success: boolean, data: T, error?: string }.',
      databaseConventions: 'Primary keys string CUIDs. Foreign key cascade deletes enabled for child entities.',
      responseFormat: '{ "success": true, "data": { ... } }',
      errorFormat: '{ "success": false, "error": "Human readable error description", "statusCode": 400 }',
      gitBranchStrategy: 'main branch is protected. Feature branches named `feature/<feature-name>`, hotfixes `fix/<issue-name>`.',
      commitConventions: 'Conventional Commits: `feat: ...`, `fix: ...`, `docs: ...`, `refactor: ...`.',
      envConventions: 'All secrets stored in `.env`. Server secrets NEVER exported to `NEXT_PUBLIC_*`.',
      testingRules: 'All API contracts must have Zod validation unit tests prior to merge.',
      documentationRules: 'Keep README.md updated with setup instructions and environment variable specs.',
    },
  });

  // 9. Architecture Components & Connections
  const cWeb = await prisma.architectureComponent.create({
    data: {
      projectId: project.id,
      name: 'Next.js Rider Web Client',
      type: 'frontend',
      description: 'Rider app with live map visualization, shuttle stop ETAs, and seat reservation.',
      techStack: 'Next.js 14, Tailwind CSS, Lucide, React Flow',
    },
  });

  const cApi = await prisma.architectureComponent.create({
    data: {
      projectId: project.id,
      name: 'Fastify Telemetry & Core API',
      type: 'backend',
      description: 'REST API backend handling JWT auth, telemetry streaming, and task management.',
      techStack: 'Fastify 5, TypeScript, Zod, JWT',
    },
  });

  const cDb = await prisma.architectureComponent.create({
    data: {
      projectId: project.id,
      name: 'Neon PostgreSQL Database',
      type: 'database',
      description: 'Relational data store for users, project entities, and vector embeddings.',
      techStack: 'Neon Postgres, Prisma ORM, pgvector',
    },
  });

  const cAi = await prisma.architectureComponent.create({
    data: {
      projectId: project.id,
      name: 'Gemini AI Dispatch Engine',
      type: 'service',
      description: 'AI model predicting passenger surges and issuing dynamic rerouting orders.',
      techStack: 'Gemini 2.5 Flash, RAG pipeline',
    },
  });

  await prisma.architectureConnection.createMany({
    data: [
      { projectId: project.id, sourceComponentId: cWeb.id, targetComponentId: cApi.id, label: 'REST / SSE Telemetry', protocol: 'HTTP/SSE' },
      { projectId: project.id, sourceComponentId: cApi.id, targetComponentId: cDb.id, label: 'Prisma Queries', protocol: 'PostgreSQL' },
      { projectId: project.id, sourceComponentId: cApi.id, targetComponentId: cAi.id, label: 'Prompt / RAG Ingestion', protocol: 'HTTPS / JSON' },
    ],
  });

  // 10. Database Models
  const mUser = await prisma.databaseModel.create({
    data: {
      projectId: project.id,
      name: 'User',
      description: 'System user entity representing students, drivers, and engineering team members.',
      fields: [
        { name: 'id', type: 'String (CUID)', isPk: true },
        { name: 'email', type: 'String', unique: true },
        { name: 'role', type: 'Role Enum' },
      ],
    },
  });

  const mShuttle = await prisma.databaseModel.create({
    data: {
      projectId: project.id,
      name: 'ShuttleVehicle',
      description: 'Telemetry state for active campus shuttle buses.',
      fields: [
        { name: 'id', type: 'String (CUID)', isPk: true },
        { name: 'vehicleCode', type: 'String' },
        { name: 'currentLat', type: 'Float' },
        { name: 'currentLng', type: 'Float' },
        { name: 'capacity', type: 'Int' },
        { name: 'passengersCount', type: 'Int' },
      ],
    },
  });

  // 11. API Contracts
  const apiAuth = await prisma.apiContract.create({
    data: {
      projectId: project.id,
      ownerId: david.id,
      method: 'POST',
      path: '/api/v1/auth/login',
      description: 'Authenticate team members and shuttle drivers to return JWT tokens.',
      requestSchema: { email: 'string', password: 'string' },
      responseSchema: { success: true, data: { token: 'string', user: { id: 'string', name: 'string' } } },
      authRequired: false,
      status: 'approved',
      version: '1.0.0',
    },
  });

  const apiShuttles = await prisma.apiContract.create({
    data: {
      projectId: project.id,
      ownerId: david.id,
      method: 'GET',
      path: '/api/v1/shuttles/locations',
      description: 'Stream current GPS locations and occupancy percentages for all active shuttles.',
      requestSchema: {},
      responseSchema: { success: true, data: [{ shuttleId: 'string', lat: 37.7749, lng: -122.4194, occupancy: 85 }] },
      authRequired: true,
      status: 'implemented',
      version: '1.1.0',
    },
  });

  const apiDispatch = await prisma.apiContract.create({
    data: {
      projectId: project.id,
      ownerId: maya.id,
      method: 'POST',
      path: '/api/v1/dispatch/optimize',
      description: 'Trigger Gemini AI dynamic route re-calculation based on peak stop queues.',
      requestSchema: { stopId: 'string', currentQueueLength: 'number' },
      responseSchema: { success: true, data: { reRouteRecommended: true, newRouteWaypoints: ['Stop A', 'Stop C'] } },
      authRequired: true,
      status: 'draft',
      version: '0.9.0',
    },
  });

  // 12. Tasks & Dependencies
  const task1 = await prisma.task.create({
    data: {
      projectId: project.id,
      title: 'Define Database Models for Shuttles and Telemetry',
      description: 'Create Prisma schema models for ShuttleVehicle, TelemetryLog, and RiderPass.',
      ownerId: david.id,
      createdByUserId: alex.id,
      priority: 'high',
      status: 'done',
      estimate: '1h',
      acceptanceCriteria: ['Prisma schema updated', 'Database migration generated cleanly'],
      suggestedBranch: 'feature/shuttle-schema',
      relatedModelId: mShuttle.id,
    },
  });

  const task2 = await prisma.task.create({
    data: {
      projectId: project.id,
      title: 'Implement Authentication & Fastify JWT Handler',
      description: 'Set up JWT login endpoint and Fastify preHandler hook for authenticated routes.',
      ownerId: david.id,
      createdByUserId: alex.id,
      priority: 'high',
      status: 'done',
      estimate: '1.5h',
      acceptanceCriteria: ['POST /api/v1/auth/login works', 'JWT verification tests pass'],
      suggestedBranch: 'feature/auth-jwt',
      relatedApiId: apiAuth.id,
    },
  });

  const task3 = await prisma.task.create({
    data: {
      projectId: project.id,
      title: 'Build Live Shuttle Telemetry Streaming Endpoint',
      description: 'Implement SSE endpoint sending real-time coordinate updates every 3s.',
      ownerId: david.id,
      createdByUserId: alex.id,
      priority: 'urgent',
      status: 'in_progress',
      estimate: '2h',
      acceptanceCriteria: ['SSE client connects cleanly', 'GPS telemetry data matches schema'],
      suggestedBranch: 'feature/telemetry-sse',
      relatedApiId: apiShuttles.id,
    },
  });

  const task4 = await prisma.task.create({
    data: {
      projectId: project.id,
      title: 'Design Interactive Live Shuttle Map UI Component',
      description: 'Build Next.js map screen displaying animated shuttle markers and stop arrival cards.',
      ownerId: sarah.id,
      createdByUserId: alex.id,
      priority: 'urgent',
      status: 'in_progress',
      estimate: '2.5h',
      acceptanceCriteria: ['Smooth marker updates', 'Responsive dark mode UI'],
      suggestedBranch: 'feature/live-map-ui',
    },
  });

  const task5 = await prisma.task.create({
    data: {
      projectId: project.id,
      title: 'Integrate Gemini RAG Dynamic Route Optimization AI Agent',
      description: 'Construct RAG retrieval pipeline and Gemini prompt for dynamic shuttle dispatching.',
      ownerId: maya.id,
      createdByUserId: alex.id,
      priority: 'high',
      status: 'in_progress',
      estimate: '2h',
      acceptanceCriteria: ['Context fetched via pgvector', 'JSON dispatch recommendations validated with Zod'],
      suggestedBranch: 'feature/gemini-dispatch',
      relatedApiId: apiDispatch.id,
    },
  });

  const task6 = await prisma.task.create({
    data: {
      projectId: project.id,
      title: 'Build Integration Health & Breaking Change Monitor',
      description: 'Create alignment dashboard widget calculating live synchronization score across APIs and database.',
      ownerId: alex.id,
      createdByUserId: alex.id,
      priority: 'medium',
      status: 'done',
      estimate: '1h',
      acceptanceCriteria: ['Score calculated dynamically (0-100)', 'Alerts for outdated API consumers'],
      suggestedBranch: 'feature/integration-health',
    },
  });

  // Dependencies: Task 3 depends on Task 1 and 2; Task 4 depends on Task 3.
  await prisma.taskDependency.createMany({
    data: [
      { taskId: task3.id, dependsOnTaskId: task1.id },
      { taskId: task3.id, dependsOnTaskId: task2.id },
      { taskId: task4.id, dependsOnTaskId: task3.id },
      { taskId: task5.id, dependsOnTaskId: task1.id },
    ],
  });

  // 13. Project Decisions
  await prisma.projectDecision.create({
    data: {
      projectId: project.id,
      authorId: alex.id,
      title: 'Use Server-Sent Events (SSE) instead of WebSockets for Telemetry Streaming',
      decision: 'Selected HTTP SSE over bi-directional WebSockets for live shuttle position updates.',
      reason: 'SSE offers simpler reconnection semantics over standard HTTP/2, lower server memory overhead in Fastify, and easier firewall traversal.',
      alternatives: 'Raw WebSockets, Polling via HTTP GET every 3 seconds.',
      relatedFeatures: ['Live Shuttle Telemetry Map', 'Shuttle Location & Telemetry API'],
      relatedArchitecture: ['Next.js Rider Web Client', 'Fastify Telemetry & Core API'],
    },
  });

  await prisma.projectDecision.create({
    data: {
      projectId: project.id,
      authorId: david.id,
      title: 'Choose Neon PostgreSQL over MongoDB for Transit Data Store',
      decision: 'Standardized on PostgreSQL with pgvector extension.',
      reason: 'Transit operations rely on strict relational integrity between drivers, shuttles, stops, and check-in tickets. pgvector allows co-locating RAG vector search.',
      alternatives: 'MongoDB + Pinecone vector index.',
      relatedFeatures: ['Shuttle Location & Telemetry API', 'Gemini AI Dynamic Dispatch Engine'],
      relatedArchitecture: ['Neon PostgreSQL Database'],
    },
  });

  // 14. GitHub & PR Integration
  const gitRepo = await prisma.gitRepository.create({
    data: {
      projectId: project.id,
      repoName: 'smart-campus-mobility',
      repoUrl: 'https://github.com/team-phoenix/smart-campus-mobility',
      provider: 'github',
    },
  });

  await prisma.pullRequest.create({
    data: {
      projectId: project.id,
      gitRepoId: gitRepo.id,
      prNumber: 12,
      title: 'feat(api): add JWT authentication middleware and login route',
      author: 'davidkim',
      branch: 'feature/auth-jwt',
      targetBranch: 'main',
      status: 'merged',
      linkedTaskId: task2.id,
      aiReviewSummary: {
        score: 95,
        alignment: 'Approved — Adheres strictly to Project Constitution error format and Zod validation rules.',
        suggestedFixes: [],
      },
    },
  });

  await prisma.pullRequest.create({
    data: {
      projectId: project.id,
      gitRepoId: gitRepo.id,
      prNumber: 14,
      title: 'feat(telemetry): implement SSE shuttle location broadcast stream',
      author: 'davidkim',
      branch: 'feature/telemetry-sse',
      targetBranch: 'main',
      status: 'open',
      linkedTaskId: task3.id,
      aiReviewSummary: {
        score: 88,
        alignment: 'Minor Risk — Verify CORS credentials header on fastify-sse endpoint.',
        suggestedFixes: ['Set maxConnections header to avoid memory leak on client drop.'],
      },
    },
  });

  // 15. Integration Check
  await prisma.integrationCheck.create({
    data: {
      projectId: project.id,
      score: 92,
      statusSummary: {
        apiContractsSync: 'SYNCED',
        databaseSchemaSync: 'SYNCED',
        completedTasksRatio: '3 / 6 Completed',
        blockedDependencies: 1,
      },
      issues: [
        { severity: 'warning', title: 'API Contract Pending Approval', description: 'POST /api/v1/dispatch/optimize is in draft status while Task #5 is in progress.' },
        { severity: 'info', title: 'Task Blocked Alert', description: 'Task #4 (Map UI) is blocked until Task #3 (Telemetry SSE API) completes PR review.' },
      ],
    },
  });

  // 16. Activities
  await prisma.activity.createMany({
    data: [
      { workspaceId: workspace.id, projectId: project.id, userId: alex.id, action: 'created_project', entityType: 'project', entityId: project.id, metadata: { name: project.name } },
      { workspaceId: workspace.id, projectId: project.id, userId: alex.id, action: 'approved_blueprint', entityType: 'blueprint', metadata: { version: 1 } },
      { workspaceId: workspace.id, projectId: project.id, userId: david.id, action: 'completed_task', entityType: 'task', entityId: task2.id, metadata: { title: task2.title } },
      { workspaceId: workspace.id, projectId: project.id, userId: maya.id, action: 'updated_contract', entityType: 'apiContract', entityId: apiDispatch.id, metadata: { path: apiDispatch.path } },
    ],
  });

  console.log('✅ ALIGN Seed database completed successfully!');
  console.log('Credentials for demo users:');
  console.log('  Alex Chen (Lead): alex@align.dev / password123');
  console.log('  Sarah Lin (Frontend): sarah@align.dev / password123');
  console.log('  David Kim (Backend): david@align.dev / password123');
  console.log('  Maya Patel (AI Engineer): maya@align.dev / password123');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
