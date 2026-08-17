import { generateJSON } from './gemini-provider.js';

export interface ImpactAnalysisInput {
  entityType: 'api_contract' | 'database_model' | 'architecture' | 'constitution';
  entityName: string;
  changeDescription: string;
  projectId: string;
  tasks?: any[];
  apiContracts?: any[];
  dbModels?: any[];
  pullRequests?: any[];
}

export interface ImpactAnalysisResult {
  hasBreakingChange: boolean;
  severity: 'low' | 'medium' | 'high' | 'critical';
  summary: string;
  explanation: string;
  affectedEntities: Array<{
    type: 'task' | 'api' | 'db_model' | 'pr' | 'frontend_component';
    name: string;
    reason: string;
  }>;
  recommendedActions: string[];
}

export async function analyzeChangeImpact(input: ImpactAnalysisInput): Promise<ImpactAnalysisResult> {
  const prompt = `You are an AI System Architect performing CHANGE IMPACT ANALYSIS.

An engineer updated a core technical specification in the project:
Entity Type: ${input.entityType}
Entity Name: ${input.entityName}
Change Details: ${input.changeDescription}

Project Tasks:
${input.tasks?.map(t => `- Task #${t.id}: ${t.title} [Status: ${t.status}]`).join('\n') || 'None'}

API Contracts:
${input.apiContracts?.map(a => `- ${a.method} ${a.path} [Status: ${a.status}]`).join('\n') || 'None'}

Database Models:
${input.dbModels?.map(m => `- Model ${m.name}`).join('\n') || 'None'}

Pull Requests:
${input.pullRequests?.map(p => `- PR #${p.prNumber}: ${p.title}`).join('\n') || 'None'}

Analyze if this change will break existing consumers, tasks, or pull requests. Return JSON:
{
  "hasBreakingChange": true,
  "severity": "high",
  "summary": "Short breaking change warning title",
  "explanation": "Detailed explanation of why this change impacts downstream components",
  "affectedEntities": [
    { "type": "task", "name": "Task Title", "reason": "Relies on old schema" }
  ],
  "recommendedActions": [
    "Update Task #4 acceptance criteria",
    "Notify backend developer"
  ]
}`;

  const fallback: ImpactAnalysisResult = {
    hasBreakingChange: true,
    severity: 'high',
    summary: `POSSIBLE BREAKING CHANGE: ${input.entityName} modified`,
    explanation: `Modifying ${input.entityName} changes the API payload contract expected by frontend consumers and open pull requests.`,
    affectedEntities: [
      { type: 'api', name: input.entityName, reason: 'Modified schema payload structure' },
      { type: 'task', name: 'Frontend API Integration Task', reason: 'Consumes this modified contract' },
    ],
    recommendedActions: [
      'Notify team members working on dependent tasks',
      'Update frontend API client types in apps/web/src/lib/api.ts',
      'Run integration check after updating dependent code',
    ],
  };

  return generateJSON<ImpactAnalysisResult>(prompt, fallback);
}
