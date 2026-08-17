const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export type Role = 'owner' | 'admin' | 'member';
export type ProjectRole = 'lead' | 'dev' | 'designer' | 'ai_engineer' | 'member';
export type ProjectType = 'hackathon' | 'college_project' | 'startup' | 'open_source' | 'personal' | 'other';
export type ProjectStatus = 'draft' | 'active' | 'completed' | 'archived';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'blocked' | 'review' | 'done' | 'cancelled';
export type ApiContractStatus = 'draft' | 'approved' | 'implemented' | 'deprecated' | 'breaking';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string | null;
  bio?: string | null;
  skills?: string[];
  experience?: string | null;
  availability?: string | null;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  createdAt: string;
  projects?: Project[];
  members?: Array<{ id: string; role: Role; user: User }>;
  _count?: { projects: number; members: number };
}

export interface ProjectBlueprint {
  id: string;
  projectId: string;
  problemStatement: string;
  targetUsers: string;
  functionalRequirements: string[];
  nonFunctionalRequirements: string[];
  features: Array<{ name?: string; title?: string; description?: string; category: string; owner?: string; status?: string }>;
  constraints: string[];
  evaluationCriteria: string[];
  recommendedArchitecture: {
    frontend?: string;
    backend?: string;
    database?: string;
    ai?: string;
    storage?: string;
  };
  recommendedTechStack: Array<{ technology: string; reason: string; advantages?: string; disadvantages?: string; confidence?: number }>;
  developmentPhases: Array<{ phase: string; title: string; duration: string; deliverables?: string[] }>;
  risks: string[];
  dependencies: string[];
  status: 'draft' | 'review' | 'approved' | 'archived';
  version: number;
  approvedAt?: string | null;
}

export interface ProjectConstitution {
  id: string;
  projectId: string;
  repoStructure: string;
  namingConventions: string;
  codingConventions: string;
  apiConventions: string;
  databaseConventions: string;
  responseFormat: string;
  errorFormat: string;
  gitBranchStrategy: string;
  commitConventions: string;
  envConventions: string;
  testingRules: string;
  documentationRules: string;
}

export interface Requirement {
  id: string;
  projectId: string;
  title: string;
  content: string;
  priority: string;
  status: string;
  createdAt: string;
}

export interface Document {
  id: string;
  workspaceId: string;
  projectId: string;
  title: string;
  fileUrl: string;
  fileType: string;
  extractedText?: string | null;
  chunkCount: number;
  status: 'uploading' | 'processing' | 'embedded' | 'failed';
  createdAt: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  ownerId?: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  estimate?: string | null;
  acceptanceCriteria: string[];
  suggestedBranch?: string | null;
  isAiGenerated: boolean;
  order: number;
  createdAt: string;
  owner?: User | null;
  dependencies?: Array<{ id: string; dependsOnTask: Task }>;
  relatedApi?: ApiContract | null;
}

export interface ApiContract {
  id: string;
  projectId: string;
  ownerId?: string | null;
  method: string;
  path: string;
  description: string;
  requestSchema?: any;
  responseSchema?: any;
  authRequired: boolean;
  status: ApiContractStatus;
  version: string;
  lastChangedAt: string;
  createdAt: string;
  owner?: User | null;
}

export interface DatabaseModel {
  id: string;
  projectId: string;
  name: string;
  description: string;
  fields: Array<{ name: string; type: string; isPk?: boolean; unique?: boolean }>;
}

export interface ArchitectureComponent {
  id: string;
  projectId: string;
  name: string;
  type: string;
  description: string;
  techStack: string;
  sourceConnections?: ArchitectureConnection[];
  targetConnections?: ArchitectureConnection[];
}

export interface ArchitectureConnection {
  id: string;
  projectId: string;
  sourceComponentId: string;
  targetComponentId: string;
  label?: string | null;
  protocol?: string | null;
}

export interface ProjectDecision {
  id: string;
  projectId: string;
  authorId: string;
  title: string;
  decision: string;
  reason: string;
  alternatives: string;
  relatedFeatures: string[];
  relatedArchitecture: string[];
  createdAt: string;
  author?: User;
}

export interface PullRequest {
  id: string;
  projectId: string;
  prNumber: number;
  title: string;
  author: string;
  branch: string;
  targetBranch: string;
  status: 'open' | 'merged' | 'closed';
  linkedTask?: Task | null;
  aiReviewSummary?: { score: number; alignment: string; suggestedFixes: string[] } | null;
  createdAt: string;
}

export interface IntegrationCheck {
  id: string;
  projectId: string;
  score: number;
  statusSummary: any;
  issues: Array<{ severity: string; title: string; description: string }>;
  ranAt: string;
}

export interface Project {
  id: string;
  workspaceId: string;
  name: string;
  slug: string;
  description: string;
  projectType: ProjectType;
  status: ProjectStatus;
  deadline?: string | null;
  repoUrl?: string | null;
  createdAt: string;
  workspace?: Workspace;
  members?: Array<{ id: string; role: ProjectRole; user: User }>;
  blueprint?: ProjectBlueprint | null;
  constitution?: ProjectConstitution | null;
  requirements?: Requirement[];
  documents?: Document[];
  tasks?: Task[];
  apiContracts?: ApiContract[];
  databaseModels?: DatabaseModel[];
  architectureComponents?: ArchitectureComponent[];
  architectureConnections?: ArchitectureConnection[];
  decisions?: ProjectDecision[];
  gitRepositories?: Array<{ id: string; repoName: string; repoUrl: string; pullRequests: PullRequest[] }>;
  integrationChecks?: IntegrationCheck[];
  _count?: { tasks: number; apiContracts: number; documents: number; decisions: number };
}

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

export function setToken(token: string) {
  localStorage.setItem('token', token);
}

export function clearToken() {
  localStorage.removeItem('token');
}

async function ensureDemoToken(): Promise<string | null> {
  let token = getToken();
  if (token) return token;
  try {
    const res = await fetch(`${API_URL}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'alex@align.dev', password: 'password123' }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.token) {
        setToken(data.token);
        return data.token;
      }
    }
  } catch (err) {
    console.warn('Auto demo login failed:', err);
  }
  return null;
}

async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  let token = getToken();
  if (!token && !path.includes('/auth/login')) {
    token = await ensureDemoToken();
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  let res = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (res.status === 401 && !path.includes('/auth/login')) {
    clearToken();
    token = await ensureDemoToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
      res = await fetch(`${API_URL}${path}`, { ...options, headers });
    }
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new ApiError(res.status, body.error || 'Request failed');
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export const authApi = {
  login: (email: string, password: string) =>
    api<{ token: string; user: User }>('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (data: { name: string; email: string; password: string; role?: Role }) =>
    api<{ token: string; user: User }>('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  me: () => api<{ user: User & { workspaceMembers?: any[] } }>('/api/v1/auth/me'),
};

export const workspacesApi = {
  list: () => api<{ workspaces: Workspace[] }>('/api/v1/workspaces'),
  get: (idOrSlug: string) => api<{ workspace: Workspace }>(`/api/v1/workspaces/${idOrSlug}`),
  create: (data: { name: string; slug: string; description?: string }) =>
    api<{ workspace: Workspace }>('/api/v1/workspaces', { method: 'POST', body: JSON.stringify(data) }),
};

export const projectsApi = {
  listByWorkspace: (workspaceId: string) =>
    api<{ projects: Project[] }>(`/api/v1/workspaces/${workspaceId}/projects`),
  get: (id: string) => api<{ project: Project }>(`/api/v1/projects/${id}`),
  create: (data: {
    workspaceId: string;
    name: string;
    description: string;
    projectType?: ProjectType;
    deadline?: string;
    repoUrl?: string;
    requirementsText?: string;
  }) => api<{ project: Project }>('/api/v1/projects', { method: 'POST', body: JSON.stringify(data) }),
  approveBlueprint: (projectId: string) =>
    api<{ success: boolean; blueprint: ProjectBlueprint; constitution: ProjectConstitution }>(
      `/api/v1/projects/${projectId}/approve-blueprint`,
      { method: 'POST', body: JSON.stringify({}) }
    ),
  getIntegrationHealth: (projectId: string) =>
    api<{ integrationHealth: IntegrationCheck }>(`/api/v1/projects/${projectId}/integration-health`),
};

export const tasksApi = {
  listByProject: (projectId: string) => api<{ tasks: Task[] }>(`/api/v1/projects/${projectId}/tasks`),
  create: (data: Partial<Task> & { projectId: string; title: string }) =>
    api<{ task: Task }>('/api/v1/tasks', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Partial<Task>) =>
    api<{ task: Task }>(`/api/v1/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (id: string) => api<{ success: boolean }>(`/api/v1/tasks/${id}`, { method: 'DELETE' }),
  generateTasks: (projectId: string) =>
    api<{ tasks: Task[] }>(`/api/v1/projects/${projectId}/generate-tasks`, { method: 'POST', body: JSON.stringify({}) }),
  getWorkPrompt: (taskId: string) =>
    api<{ taskId: string; title: string; workPrompt: string }>(`/api/v1/tasks/${taskId}/work-prompt`),
};

export const documentsApi = {
  listByProject: (projectId: string) => api<{ documents: Document[] }>(`/api/v1/projects/${projectId}/documents`),
  create: (data: { projectId: string; workspaceId: string; title: string; fileUrl: string; fileType?: string; extractedText?: string }) =>
    api<{ document: Document }>('/api/v1/documents', { method: 'POST', body: JSON.stringify(data) }),
  delete: (id: string) => api<{ success: boolean }>(`/api/v1/documents/${id}`, { method: 'DELETE' }),
};

export const contractsApi = {
  listByProject: (projectId: string) => api<{ contracts: ApiContract[] }>(`/api/v1/projects/${projectId}/contracts`),
  create: (data: Partial<ApiContract> & { projectId: string; path: string; description: string }) =>
    api<{ contract: ApiContract }>('/api/v1/contracts', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Partial<ApiContract>) =>
    api<{ contract: ApiContract; impactAnalysis?: any }>(`/api/v1/contracts/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
};

export const architectureApi = {
  get: (projectId: string) =>
    api<{ components: ArchitectureComponent[]; connections: ArchitectureConnection[]; databaseModels: DatabaseModel[] }>(
      `/api/v1/projects/${projectId}/architecture`
    ),
  createComponent: (data: { projectId: string; name: string; type: string; description: string; techStack: string }) =>
    api<{ component: ArchitectureComponent }>('/api/v1/architecture/components', { method: 'POST', body: JSON.stringify(data) }),
  createConnection: (data: { projectId: string; sourceComponentId: string; targetComponentId: string; label?: string }) =>
    api<{ connection: ArchitectureConnection }>('/api/v1/architecture/connections', { method: 'POST', body: JSON.stringify(data) }),
  createModel: (data: { projectId: string; name: string; description: string; fields: any[] }) =>
    api<{ dbModel: DatabaseModel }>('/api/v1/architecture/models', { method: 'POST', body: JSON.stringify(data) }),
};

export const decisionsApi = {
  listByProject: (projectId: string) => api<{ decisions: ProjectDecision[] }>(`/api/v1/projects/${projectId}/decisions`),
  create: (data: { projectId: string; title: string; decision: string; reason: string; alternatives: string; relatedFeatures?: string[]; relatedArchitecture?: string[] }) =>
    api<{ decision: ProjectDecision }>('/api/v1/decisions', { method: 'POST', body: JSON.stringify(data) }),
};

export const hackathonApi = {
  getPlan: (projectId: string, remainingHours: number = 6) =>
    api<{ hackathonPlan: any }>(`/api/v1/projects/${projectId}/hackathon-mode`, {
      method: 'POST',
      body: JSON.stringify({ remainingHours }),
    }),
};

export const githubApi = {
  get: (projectId: string) =>
    api<{ repositories: any[]; pullRequests: PullRequest[] }>(`/api/v1/projects/${projectId}/github`),
  connectRepo: (projectId: string, repoName: string, repoUrl: string) =>
    api<{ repository: any }>(`/api/v1/projects/${projectId}/github/repositories`, {
      method: 'POST',
      body: JSON.stringify({ repoName, repoUrl }),
    }),
  reviewPR: (pullRequestId: string) =>
    api<{ pullRequest: PullRequest; reviewSummary: any }>(`/api/v1/pull-requests/${pullRequestId}/ai-review`, {
      method: 'POST',
      body: JSON.stringify({}),
    }),
};

export const aiAssistantApi = {
  chat: (projectId: string, message: string, conversationId?: string) =>
    api<{ conversationId: string; message: any; sources: any[] }>('/api/v1/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ projectId, message, conversationId }),
    }),
  getConversations: (projectId: string) =>
    api<{ conversations: any[] }>(`/api/v1/projects/${projectId}/ai-conversations`),
};

export const uploadApi = {
  uploadFile: async (file: File) => {
    const token = getToken();
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch(`${API_URL}/api/upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });

    if (!res.ok) {
      throw new ApiError(res.status, 'Upload failed');
    }
    const { publicUrl } = await res.json();
    return publicUrl as string;
  },
};

export { ApiError };
