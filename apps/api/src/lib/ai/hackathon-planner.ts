import { generateJSON } from './gemini-provider.js';

export interface HackathonPlanInput {
  remainingHours: number;
  tasks: any[];
  teamMembers: any[];
  blueprintFeatures: any[];
}

export interface HackathonPlanResult {
  remainingHours: number;
  urgencyLevel: 'CRITICAL' | 'HIGH' | 'STABLE';
  summary: string;
  criticalFeaturesToFocus: string[];
  featuresToCut: Array<{ featureName: string; reason: string }>;
  parallelExecutionTimeline: Array<{
    timeBlock: string;
    teamAssignments: Array<{ memberName: string; taskTitle: string }>;
  }>;
  demoWindowMinutes: number;
  submissionChecklist: Array<{ item: string; done: boolean }>;
  demoScript: string[];
}

export async function generateHackathonPlan(input: HackathonPlanInput): Promise<HackathonPlanResult> {
  const prompt = `You are a Veteran Hackathon Lead Coach.
The team has ONLY ${input.remainingHours} HOURS REMAINING before demo submissions!

Current Tasks:
${input.tasks?.map(t => `- [${t.status}] ${t.title} (Priority: ${t.priority})`).join('\n') || 'None'}

Features:
${input.blueprintFeatures?.map(f => `- ${f.name} [Category: ${f.category || 'mvp'}]`).join('\n') || 'None'}

Team Members:
${input.teamMembers?.map(m => `- ${m.name} (${m.role || 'Developer'})`).join('\n') || 'None'}

Generate a ruthless, highly optimized 🔥 HACKATHON EMERGENCY PLAN as a JSON object:
{
  "remainingHours": ${input.remainingHours},
  "urgencyLevel": "CRITICAL",
  "summary": "Ruthless scope cut plan for 6 hour countdown",
  "criticalFeaturesToFocus": ["Feature A", "Feature B"],
  "featuresToCut": [
    { "featureName": "Fleet Heatmap Analytics", "reason": "Non-essential for 3-minute pitch demo" }
  ],
  "parallelExecutionTimeline": [
    {
      "timeBlock": "Next 2 Hours",
      "teamAssignments": [
        { "memberName": "David Kim", "taskTitle": "Finish SSE Location Stream" },
        { "memberName": "Sarah Lin", "taskTitle": "Render Map Markers UI" }
      ]
    }
  ],
  "demoWindowMinutes": 30,
  "submissionChecklist": [
    { "item": "Deploy backend to production URL", "done": false },
    { "item": "Verify 2-minute video recording", "done": false }
  ],
  "demoScript": [
    "0:00 - State the problem: Students lose 45 min waiting for shuttles",
    "0:30 - Live Demo: Show live vehicle map updating in real-time",
    "1:30 - AI Magic: Trigger Gemini RAG re-routing advice",
    "2:30 - Wrap up & GitHub repository submission"
  ]
}`;

  const fallback: HackathonPlanResult = {
    remainingHours: input.remainingHours,
    urgencyLevel: input.remainingHours <= 3 ? 'CRITICAL' : 'HIGH',
    summary: `🔥 EMERGENCY SCOPE CUT: Focus exclusively on MVP Live Telemetry Map & Gemini RAG Dispatch!`,
    criticalFeaturesToFocus: [
      'Live Telemetry SSE API',
      'Rider Shuttle Tracking Map UI',
      'Gemini RAG Dispatch Assistant',
    ],
    featuresToCut: [
      { featureName: 'Analytics Dashboard', reason: 'Cut to save 2 hours of chart building' },
      { featureName: 'Advanced Admin Settings', reason: 'Hardcode config for demo' },
    ],
    parallelExecutionTimeline: [
      {
        timeBlock: 'Hour 1 - 3 (Core Execution)',
        teamAssignments: [
          { memberName: 'David Kim', taskTitle: 'Finalize SSE Location API' },
          { memberName: 'Sarah Lin', taskTitle: 'Complete Live Map Component' },
          { memberName: 'Maya Patel', taskTitle: 'Verify Gemini RAG Dispatch' },
          { memberName: 'Alex Chen', taskTitle: 'Integration Health Check & Polish' },
        ],
      },
      {
        timeBlock: 'Hour 4 - 5 (Testing & Freeze)',
        teamAssignments: [
          { memberName: 'All Team', taskTitle: 'End-to-End User Flow Verification' },
        ],
      },
      {
        timeBlock: 'Hour 6 (Demo & Submission)',
        teamAssignments: [
          { memberName: 'Alex & Sarah', taskTitle: 'Record Demo Pitch Video' },
        ],
      },
    ],
    demoWindowMinutes: 30,
    submissionChecklist: [
      { item: 'Verify live API endpoint accessibility', done: true },
      { item: 'Check GitHub README & setup instructions', done: true },
      { item: 'Record 2-minute live demo video', done: false },
      { item: 'Submit Devpost / Hackathon entry form', done: false },
    ],
    demoScript: [
      '0:00 - Hook: "Campus shuttles leave students stranded during peak class changes."',
      '0:40 - Live Demo: Show student opening Smart Campus Mobility live map.',
      '1:20 - AI Innovation: Show Gemini AI dynamically re-routing shuttle queue overflow.',
      '2:15 - Closing: "Built in 6 hours with ALIGN. Code available on GitHub."',
    ],
  };

  return generateJSON<HackathonPlanResult>(prompt, fallback);
}
