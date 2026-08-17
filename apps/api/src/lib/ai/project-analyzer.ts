import { generateJSON } from './gemini-provider.js';

export interface ProjectAnalysisInput {
  projectName: string;
  description: string;
  projectType: string;
  deadline?: string;
  requirementsText?: string;
  teamMembers?: Array<{ name: string; role?: string; skills?: string[] }>;
}

export interface GeneratedBlueprint {
  problemStatement: string;
  targetUsers: string;
  functionalRequirements: string[];
  nonFunctionalRequirements: string[];
  features: Array<{
    title: string;
    description: string;
    category: 'mvp' | 'important' | 'nice_to_have' | 'future';
    suggestedOwner?: string;
  }>;
  constraints: string[];
  evaluationCriteria: string[];
  recommendedArchitecture: {
    frontend: string;
    backend: string;
    database: string;
    ai?: string;
    storage?: string;
  };
  recommendedTechStack: Array<{
    technology: string;
    reason: string;
    advantages: string;
    disadvantages: string;
    confidence: number;
  }>;
  developmentPhases: Array<{
    phase: string;
    title: string;
    duration: string;
    deliverables: string[];
  }>;
  risks: string[];
  dependencies: string[];
}

export async function analyzeProject(input: ProjectAnalysisInput): Promise<GeneratedBlueprint> {
  const prompt = `You are a Principal Software Architect & AI Technical Lead.
Analyze the following project parameters and generate a comprehensive technical PROJECT BLUEPRINT.

Project Name: ${input.projectName}
Project Type: ${input.projectType}
Deadline / Timeframe: ${input.deadline || '6 Hours (Hackathon Mode)'}
Description:
${input.description}

Requirements / Input Documents:
${input.requirementsText || 'None provided.'}

Team Members:
${input.teamMembers?.map(m => `- ${m.name} (${m.role || 'Developer'}): ${m.skills?.join(', ') || 'Fullstack'}`).join('\n') || 'Standard 4-person dev team'}

Produce a JSON object with this exact schema:
{
  "problemStatement": "Clear summary of core problem",
  "targetUsers": "Target user personas",
  "functionalRequirements": ["Req 1", "Req 2"],
  "nonFunctionalRequirements": ["Latency < 200ms", "99.9% uptime"],
  "features": [
    { "title": "Feature Title", "description": "Details", "category": "mvp", "suggestedOwner": "Name" }
  ],
  "constraints": ["Constraint 1"],
  "evaluationCriteria": ["Metric 1"],
  "recommendedArchitecture": {
    "frontend": "Next.js 14 App Router",
    "backend": "Fastify REST API",
    "database": "Neon Postgres",
    "ai": "Gemini 2.5 Flash",
    "storage": "Cloudflare R2"
  },
  "recommendedTechStack": [
    { "technology": "PostgreSQL", "reason": "Strong relational consistency", "advantages": "ACID compliance", "disadvantages": "Connection pooling needed", "confidence": 95 }
  ],
  "developmentPhases": [
    { "phase": "Phase 1", "title": "Foundation", "duration": "1 Hour", "deliverables": ["DB schema", "Auth"] }
  ],
  "risks": ["Risk 1"],
  "dependencies": ["Dep 1"]
}`;

  const fallback: GeneratedBlueprint = {
    problemStatement: `${input.projectName} aims to solve core operational inefficiencies through automated real-time synchronization.`,
    targetUsers: 'Developers, End Users, Project Managers',
    functionalRequirements: ['User Authentication', 'Real-time telemetry / data dashboard', 'AI Automated Recommendations'],
    nonFunctionalRequirements: ['Sub-second latency', 'High data consistency', 'Responsive UI'],
    features: [
      { title: 'Core API & Auth Handler', description: 'JWT login and data API routes', category: 'mvp' },
      { title: 'Interactive Dashboard UI', description: 'Next.js real-time status UI', category: 'mvp' },
      { title: 'AI Recommendation Service', description: 'Gemini RAG backend service', category: 'important' },
    ],
    constraints: ['Time-constrained execution window', 'Type-safe contracts across API boundary'],
    evaluationCriteria: ['Demo stability', 'Feature completion rate', 'Zero breaking API changes'],
    recommendedArchitecture: {
      frontend: 'Next.js 14 + Tailwind CSS',
      backend: 'Fastify 5 API Server',
      database: 'Neon PostgreSQL + Prisma',
      ai: 'Gemini 2.5 Flash',
      storage: 'Cloudflare R2',
    },
    recommendedTechStack: [
      { technology: 'Next.js 14', reason: 'High performance React framework', advantages: 'App Router & SSR', disadvantages: 'Build time overhead', confidence: 95 },
      { technology: 'Fastify 5', reason: 'Low overhead Node API server', advantages: 'Fastest Node framework', disadvantages: 'Ecosystem plugin setup', confidence: 90 },
      { technology: 'PostgreSQL', reason: 'Relational consistency & pgvector support', advantages: 'ACID & Vector search', disadvantages: 'Requires index optimization', confidence: 95 },
    ],
    developmentPhases: [
      { phase: 'Phase 1', title: 'API & Database Foundation', duration: '1 Hour', deliverables: ['Prisma Schema', 'JWT Auth'] },
      { phase: 'Phase 2', title: 'Frontend UI & Features', duration: '2 Hours', deliverables: ['Dashboard', 'Controls'] },
      { phase: 'Phase 3', title: 'AI Integration & Delivery', duration: '1.5 Hours', deliverables: ['Gemini RAG', 'Hackathon Mode'] },
    ],
    risks: ['Strict deadline pressure', 'API integration mismatch'],
    dependencies: ['Database deployment', 'Fastify server initialization'],
  };

  return generateJSON<GeneratedBlueprint>(prompt, fallback);
}
