import { generateJSON, generateText } from './gemini-provider.js';

export interface TaskGenerationInput {
  blueprint: any;
  constitution?: any;
  teamMembers?: Array<{ id: string; name: string; role?: string; skills?: string[] }>;
}

export interface GeneratedTaskItem {
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  estimate: string;
  acceptanceCriteria: string[];
  suggestedBranch: string;
  suggestedOwnerIndex?: number;
  category: string;
  dependsOnTaskIndices?: number[];
}

export async function generateTasksFromBlueprint(input: TaskGenerationInput): Promise<GeneratedTaskItem[]> {
  const prompt = `You are an Agile Engineering Manager.
Based on the following Project Blueprint and Team, generate granular developer tasks with dependencies.

Blueprint Summary:
Problem: ${input.blueprint.problemStatement}
Features: ${JSON.stringify(input.blueprint.features)}
Architecture: ${JSON.stringify(input.blueprint.recommendedArchitecture)}

Team:
${input.teamMembers?.map((m, idx) => `[Index ${idx}] ${m.name} (${m.role}): ${m.skills?.join(', ')}`).join('\n') || 'Default team'}

Generate 6-8 specific actionable development tasks as a JSON array:
[
  {
    "title": "Task title",
    "description": "Clear step-by-step description",
    "priority": "high",
    "estimate": "1.5h",
    "acceptanceCriteria": ["Criteria 1", "Criteria 2"],
    "suggestedBranch": "feature/branch-name",
    "suggestedOwnerIndex": 0,
    "category": "mvp",
    "dependsOnTaskIndices": []
  }
]`;

  const fallback: GeneratedTaskItem[] = [
    {
      title: 'Initialize Prisma Database Schema & Models',
      description: 'Define relational models and push migration to Neon PostgreSQL.',
      priority: 'high',
      estimate: '1h',
      acceptanceCriteria: ['Schema compiled cleanly', 'Prisma client generated'],
      suggestedBranch: 'feature/db-schema',
      suggestedOwnerIndex: 0,
      category: 'mvp',
      dependsOnTaskIndices: [],
    },
    {
      title: 'Implement Authentication API Routes',
      description: 'Create login and user registration endpoints with JWT tokens.',
      priority: 'high',
      estimate: '1.5h',
      acceptanceCriteria: ['POST /api/v1/auth/login verified', 'Password hashing active'],
      suggestedBranch: 'feature/auth-api',
      suggestedOwnerIndex: 1,
      category: 'mvp',
      dependsOnTaskIndices: [0],
    },
    {
      title: 'Build Dashboard Layout & Navigation',
      description: 'Construct responsive Next.js dark mode sidebar and overview dashboard.',
      priority: 'high',
      estimate: '2h',
      acceptanceCriteria: ['Dark theme styled cleanly', 'Sidebar route switches active'],
      suggestedBranch: 'feature/dashboard-ui',
      suggestedOwnerIndex: 2,
      category: 'mvp',
      dependsOnTaskIndices: [],
    },
    {
      title: 'Integrate Gemini RAG Service',
      description: 'Implement pgvector RAG retrieval pipeline for AI project assistant.',
      priority: 'medium',
      estimate: '2h',
      acceptanceCriteria: ['Vector embeddings stored', 'RAG search isolated by project'],
      suggestedBranch: 'feature/gemini-rag',
      suggestedOwnerIndex: 3,
      category: 'important',
      dependsOnTaskIndices: [0],
    },
  ];

  return generateJSON<GeneratedTaskItem[]>(prompt, fallback);
}

export async function generateWorkPrompt(params: {
  task: any;
  project: any;
  constitution?: any;
  apiContracts?: any[];
  dbModels?: any[];
}): Promise<string> {
  const prompt = `You are a Senior Technical Lead writing an explicit developer prompt for an AI-assisted IDE (Cursor / Antigravity).

TASK:
Title: ${params.task.title}
Description: ${params.task.description}
Priority: ${params.task.priority}
Acceptance Criteria: ${params.task.acceptanceCriteria?.join('; ')}
Suggested Branch: ${params.task.suggestedBranch}

PROJECT CONTEXT:
Project Name: ${params.project.name}
Description: ${params.project.description}

TECHNICAL CONSTITUTION:
${params.constitution ? JSON.stringify(params.constitution) : 'Follow standard TypeScript, Next.js 14, Fastify 5 conventions.'}

RELATED API CONTRACTS:
${params.apiContracts ? JSON.stringify(params.apiContracts) : 'None'}

RELATED DB MODELS:
${params.dbModels ? JSON.stringify(params.dbModels) : 'None'}

Generate a crisp, high-precision Developer Work Prompt in Markdown.
You MUST include:
1. Executive Task Goal
2. Step-by-Step Implementation Instructions
3. Explicit "WHAT NOT TO TOUCH / DO NOT CHANGE" rules to prevent breaking adjacent features
4. Expected Verification Commands (e.g. build / test scripts)
5. Expected API Payload / Response Contract format`;

  return generateText(prompt);
}
