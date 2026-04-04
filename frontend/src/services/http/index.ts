import client from './client';
import type {
  CareerService,
  ChatPayload,
  JobPostingQuery,
  JobQuery,
  LoginPayload,
  ProfileHistoryQuery,
  RegisterResult,
  RegisterPayload
} from '@/types/api';
import type { AuthSession, CareerReport, JobGraph, JobPosting, JobProfile, JobSummary, ManualProfileEntry, ProfileHistoryItem, StudentProfileDetail } from '@/types/domain';

interface AuthApiResponse {
  code: number;
  message: string;
  data: {
    token?: string;
    user_id?: string;
  } | null;
}

interface ApiEnvelope<T> {
  code: number;
  message: string;
  data: T;
}

interface JobCategoriesApiData {
  total: number;
  page: number;
  limit: number;
  items: Array<{
    category_id: string | number;
    category_name: string;
    salary_range: string;
    industry: string;
    active_postings_count: number;
    tags: string[];
  }>;
}

interface JobProfileApiData {
  job_id: string | number;
  job_name: string;
  description: string;
  ai_summary: string;
  radar_scores: {
    technical: number;
    certificate: number;
    innovation: number;
    learning: number;
    stress_tolerance: number;
    communication: number;
    internship: number;
  };
  details: {
    technical_skills: string[];
    certificates: string[];
    learning_requirements: string | string[];
  };
}

interface JobGraphApiData {
  nodes: Array<{
    id: string | number;
    name: string;
    type: string;
  }>;
  edges: Array<{
    source: string | number;
    target: string | number;
    relation_type: string;
    suggestions: string[] | string;
  }>;
}

interface JobPostingsApiData {
  total: number;
  page: number;
  limit: number;
  items: Array<{
    id: string | number;
    job_code: string;
    job_title: string;
    salary_range: string;
    company_name: string;
    location: string;
    industry: string;
    company_size: string;
    company_type: string;
    description: string;
  }>;
}

interface ProfileHistoryApiData {
  total: number;
  page: number;
  limit: number;
  items: Array<{
    profile_id: string | number;
    input_type: 'FILE' | 'MANUAL';
    title: string;
    score_completeness: number;
    score_competitiveness: number;
    created_at: string;
  }>;
}

interface ProfileGenerationApiData {
  profile_id: string | number;
}

interface ProfileDetailApiData {
  profile_id: string | number;
  input_type: 'FILE' | 'MANUAL';
  score_completeness: number;
  score_competitiveness: number;
  radar_scores: {
    technical: number;
    certificate: number;
    innovation: number;
    learning: number;
    stress_tolerance: number;
    communication: number;
    internship: number;
  };
  ai_evaluation: string;
  created_at: string;
}

function buildExportBlob(report: CareerReport) {
  return new Blob([JSON.stringify(report, null, 2)], {
    type: 'application/json;charset=utf-8'
  });
}

export const realService: CareerService = {
  async register(payload: RegisterPayload) {
    const { data } = await client.post<AuthApiResponse>('/auth/register', payload);
    return normalizeRegisterResponse(data);
  },
  async login(payload: LoginPayload) {
    const { data } = await client.post<AuthApiResponse>('/auth/login', payload);
    return normalizeLoginResponse(data, payload.username);
  },
  async logout() {
    await client.post('/auth/logout');
  },
  async getProfileHistory(query: ProfileHistoryQuery) {
    const { data } = await client.get<ApiEnvelope<ProfileHistoryApiData>>('/profiles', {
      params: {
        page: query.page,
        limit: query.limit
      }
    });
    return normalizeProfileHistory(data.data);
  },
  async createManualProfile(payload: ManualProfileEntry) {
    const { data } = await client.post<ApiEnvelope<ProfileGenerationApiData>>('/profiles/manual-entry', {
      education: {
        university: payload.education.university,
        major: payload.education.major,
        grade: payload.education.grade,
        degree: payload.education.degree
      },
      skills: payload.skills,
      internships: payload.internships.map((item) => ({
        company: item.company,
        position: item.position,
        duration: item.duration,
        description: item.description
      })),
      projects: payload.projects.map((item) => ({
        project_name: item.projectName,
        role: item.role,
        duration: item.duration,
        description: item.description
      })),
      awards: payload.awards,
      self_evaluation: payload.selfEvaluation
    });
    return normalizeProfileGeneration(data.data);
  },
  async createResumeProfile(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await client.post<ApiEnvelope<ProfileGenerationApiData>>('/profiles/upload-resume', formData);
    return normalizeProfileGeneration(data.data);
  },
  async getProfileDetail(profileId: string) {
    const { data } = await client.get<ApiEnvelope<ProfileDetailApiData>>(`/profiles/${profileId}`);
    return normalizeProfileDetail(data.data);
  },
  async getJobs(query: JobQuery) {
    const { data } = await client.get<ApiEnvelope<JobCategoriesApiData>>('/job-categories', {
      params: {
        keyword: query.keyword,
        page: query.page,
        limit: query.limit
      }
    });
    return normalizeJobListResponse(data.data);
  },
  async getJobProfile(categoryId: string) {
    const { data } = await client.get<ApiEnvelope<JobProfileApiData>>(`/job-categories/${categoryId}/profile`);
    return normalizeJobProfile(data.data);
  },
  async getJobGraph(categoryId: string) {
    const { data } = await client.get<ApiEnvelope<JobGraphApiData>>(`/job-categories/${categoryId}/graph`);
    return normalizeJobGraph(data.data);
  },
  async getJobPostings(query: JobPostingQuery) {
    const { data } = await client.get<ApiEnvelope<JobPostingsApiData>>('/job-postings', {
      params: {
        category_id: query.categoryId,
        page: query.page,
        limit: query.limit
      }
    });
    return normalizeJobPostings(data.data);
  },
  async analyzeMatch(jobId: string) {
    const { data } = await client.post('/match/analyze', { jobId });
    return data;
  },
  async polishReport(report) {
    const { data } = await client.post('/report/polish', report);
    return data;
  },
  async checkReport(report) {
    const { data } = await client.post('/report/check', report);
    return data.missingItems ?? data;
  },
  async exportReport(report) {
    const response = await client.get('/report/export', {
      params: { format: 'pdf' },
      responseType: 'blob'
    });
    return {
      filename: 'career-report.pdf',
      content: response.data ?? buildExportBlob(report)
    };
  },
  async chatWithAgent(payload: ChatPayload) {
    const { data } = await client.post('/agent/chat', payload);
    return data;
  }
};

function normalizeLoginResponse(response: AuthApiResponse, fallbackUserName: string): AuthSession {
  const token = response.data?.token;
  if (!token) {
    throw new Error(response.message || '登录返回缺少 token');
  }

  return {
    token,
    userName: fallbackUserName,
    userId: response.data?.user_id
  };
}

function normalizeRegisterResponse(response: AuthApiResponse): RegisterResult {
  const userId = response.data?.user_id;
  if (!userId) {
    throw new Error(response.message || '注册返回缺少 user_id');
  }

  return {
    userId
  };
}

function normalizeProfileHistory(data: ProfileHistoryApiData) {
  return {
    list: data.items.map<ProfileHistoryItem>((item) => ({
      profileId: String(item.profile_id),
      inputType: item.input_type,
      title: item.title,
      completeness: item.score_completeness,
      competitiveness: item.score_competitiveness,
      createdAt: item.created_at
    })),
    total: data.total,
    page: data.page,
    limit: data.limit
  };
}

function normalizeProfileGeneration(data: ProfileGenerationApiData) {
  return {
    profileId: String(data.profile_id)
  };
}

function normalizeProfileDetail(data: ProfileDetailApiData): StudentProfileDetail {
  return {
    profileId: String(data.profile_id),
    inputType: data.input_type,
    completeness: data.score_completeness,
    competitiveness: data.score_competitiveness,
    radarScores: {
      technical: data.radar_scores.technical,
      certificate: data.radar_scores.certificate,
      innovation: data.radar_scores.innovation,
      learning: data.radar_scores.learning,
      stressTolerance: data.radar_scores.stress_tolerance,
      communication: data.radar_scores.communication,
      internship: data.radar_scores.internship
    },
    aiEvaluation: data.ai_evaluation,
    createdAt: data.created_at
  };
}

function normalizeJobListResponse(data: JobCategoriesApiData) {
  return {
    list: data.items.map<JobSummary>((item) => ({
      id: String(item.category_id),
      title: item.category_name,
      salaryRange: item.salary_range,
      industry: item.industry,
      activePostingsCount: item.active_postings_count,
      tags: [...item.tags]
    })),
    total: data.total,
    page: data.page,
    limit: data.limit
  };
}

function normalizeJobProfile(data: JobProfileApiData): JobProfile {
  return {
    jobId: String(data.job_id),
    title: data.job_name,
    description: data.description,
    aiSummary: data.ai_summary,
    radarScores: {
      technical: data.radar_scores.technical,
      certificate: data.radar_scores.certificate,
      innovation: data.radar_scores.innovation,
      learning: data.radar_scores.learning,
      stressTolerance: data.radar_scores.stress_tolerance,
      communication: data.radar_scores.communication,
      internship: data.radar_scores.internship
    },
    details: {
      technicalSkills: [...data.details.technical_skills],
      certificates: [...data.details.certificates],
      learningRequirements: Array.isArray(data.details.learning_requirements)
        ? [...data.details.learning_requirements]
        : data.details.learning_requirements
          ? [data.details.learning_requirements]
          : []
    }
  };
}

function normalizeJobGraph(data: JobGraphApiData): JobGraph {
  return {
    nodes: data.nodes.map((item) => ({
      id: String(item.id),
      name: item.name,
      type: item.type
    })),
    edges: data.edges.map((item) => ({
      source: String(item.source),
      target: String(item.target),
      relationType: item.relation_type,
      suggestions: Array.isArray(item.suggestions) ? [...item.suggestions] : [item.suggestions]
    }))
  };
}

function normalizeJobPostings(data: JobPostingsApiData) {
  return {
    list: data.items.map<JobPosting>((item) => ({
      id: String(item.id),
      jobCode: item.job_code,
      title: item.job_title,
      salaryRange: item.salary_range,
      companyName: item.company_name,
      location: item.location,
      industry: item.industry,
      companySize: item.company_size,
      companyType: item.company_type,
      description: item.description
    })),
    total: data.total,
    page: data.page,
    limit: data.limit
  };
}
