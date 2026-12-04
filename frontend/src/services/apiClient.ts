/**
 * SkillBridge Lanka AI — Backend Fetch API Client
 */

import type {
  AuthResponse,
  CareerProgressResponse,
  HealthResponse,
  ImportURLRequest,
  ImportURLResponse,
  LearningResource,
  LearningResourcesResponse,
  LoginRequest,
  MissionGenerateRequest,
  MissionRead,
  MissionSubmitResponse,
  OpportunityAnalysisResponse,
  OpportunityAnalyzeRequest,
  OpportunityListResponse,
  ProfileCreate,
  ProfileDeleteResponse,
  ProfileRead,
  SkillPassportRead,
  SubmissionCreate,
  WorkflowEventsResponse,
} from '../types/api';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
    ...init,
  });

  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      detail = body?.detail || body?.error?.message || detail;
    } catch {
      // ignore non-JSON error
    }
    throw new Error(detail);
  }
  return res.json() as Promise<T>;
}

export const apiClient = {
  health: () => request<HealthResponse>('/api/health'),

  register: (payload: ProfileCreate) =>
    request<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: LoginRequest) =>
    request<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  checkUsername: (username: string) =>
    request<{ available: boolean }>(`/api/auth/check-username?username=${encodeURIComponent(username)}`),

  createProfile: (payload: ProfileCreate) =>
    request<ProfileRead>('/api/profiles', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getProfile: (profileId: string) => request<ProfileRead>(`/api/profiles/${profileId}`),

  deleteProfile: (profileId: string) =>
    request<ProfileDeleteResponse>(`/api/profiles/${profileId}`, {
      method: 'DELETE',
    }),

  listOpportunities: (params?: {
    search?: string;
    district?: string;
    source_status?: string;
    profile_id?: string;
    crawl_web?: boolean;
  }) => {
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.district) qs.set('district', params.district);
    if (params?.source_status) qs.set('source_status', params.source_status);
    if (params?.profile_id) qs.set('profile_id', params.profile_id);
    if (params?.crawl_web) qs.set('crawl_web', 'true');
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<OpportunityListResponse>(`/api/opportunities${suffix}`);
  },

  analyzeOpportunities: (payload: OpportunityAnalyzeRequest) =>
    request<OpportunityAnalysisResponse>('/api/opportunities/analyze', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  importUrl: (payload: ImportURLRequest) =>
    request<ImportURLResponse>('/api/opportunities/import-url', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  generateMission: (payload: MissionGenerateRequest) =>
    request<MissionRead>('/api/missions/generate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getMission: (missionId: string) => request<MissionRead>(`/api/missions/${missionId}`),

  submitMission: (missionId: string, payload: SubmissionCreate) =>
    request<MissionSubmitResponse>(`/api/missions/${missionId}/submit`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getPassport: (profileId: string) => request<SkillPassportRead>(`/api/passport/${profileId}`),

  getProgress: (profileId: string) =>
    request<CareerProgressResponse>(`/api/progress/${profileId}`),

  getWorkflowEvents: (workflowId: string) =>
    request<WorkflowEventsResponse>(`/api/workflows/${workflowId}/events`),

  getResources: (params?: {
    skill?: string;
    language?: string;
    resource_type?: string;
    difficulty?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }) => {
    const query = new URLSearchParams();
    if (params?.skill) query.set('skill', params.skill);
    if (params?.language) query.set('language', params.language);
    if (params?.resource_type) query.set('resource_type', params.resource_type);
    if (params?.difficulty) query.set('difficulty', params.difficulty);
    if (params?.search) query.set('search', params.search);
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.offset) query.set('offset', String(params.offset));
    const qs = query.toString();
    return request<LearningResourcesResponse>(`/api/resources${qs ? `?${qs}` : ''}`);
  },

  getRecommendedResources: (profileId: string, limit?: number) =>
    request<LearningResourcesResponse>(
      `/api/resources/recommended/${profileId}${limit ? `?limit=${limit}` : ''}`
    ),

  toggleResourceCompletion: (
    resourceId: string,
    profileId: string,
    completed?: boolean
  ): Promise<{ resource_id: string; completed: boolean }> => {
    const params = new URLSearchParams({ profile_id: profileId });
    if (completed !== undefined) {
      params.set('completed', String(completed));
    }
    return request<{ resource_id: string; completed: boolean }>(
      `/api/resources/${encodeURIComponent(resourceId)}/toggle-complete?${params.toString()}`,
      { method: 'POST' }
    );
  },

  getCompletedResources: (
    profileId: string
  ): Promise<{ profile_id: string; completed_ids: string[]; total: number }> =>
    request<{ profile_id: string; completed_ids: string[]; total: number }>(
      `/api/resources/completed/${encodeURIComponent(profileId)}`
    ),
};
