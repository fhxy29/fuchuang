import type {
  AgentMessage,
  AuthSession,
  CareerReport,
  JobGraph,
  JobPosting,
  JobProfile,
  JobSummary,
  ManualProfileEntry,
  MatchResult,
  ProfileHistoryItem,
  StudentProfileDetail
} from './domain';

export interface LoginPayload {
  username: string;
  password: string;
}

export type RegisterPayload = LoginPayload;

export interface RegisterResult {
  userId: string;
}

export interface ProfileHistoryQuery {
  page: number;
  limit: number;
}

export interface ProfileHistoryListResponse {
  list: ProfileHistoryItem[];
  total: number;
  page: number;
  limit: number;
}

export interface ProfileGenerationResult {
  profileId: string;
}

export interface JobQuery {
  keyword: string;
  page: number;
  limit: number;
}

export interface JobListResponse {
  list: JobSummary[];
  total: number;
  page: number;
  limit: number;
}

export interface JobPostingQuery {
  categoryId: string;
  page: number;
  limit: number;
}

export interface JobPostingListResponse {
  list: JobPosting[];
  total: number;
  page: number;
  limit: number;
}

export interface ChatPayload {
  sessionId: string;
  message: string;
}

export interface CareerService {
  register(payload: RegisterPayload): Promise<RegisterResult>;
  login(payload: LoginPayload): Promise<AuthSession>;
  logout(): Promise<void>;
  getProfileHistory(query: ProfileHistoryQuery): Promise<ProfileHistoryListResponse>;
  createManualProfile(payload: ManualProfileEntry): Promise<ProfileGenerationResult>;
  createResumeProfile(file: File): Promise<ProfileGenerationResult>;
  getProfileDetail(profileId: string): Promise<StudentProfileDetail>;
  getJobs(query: JobQuery): Promise<JobListResponse>;
  getJobProfile(categoryId: string): Promise<JobProfile>;
  getJobGraph(categoryId: string): Promise<JobGraph>;
  getJobPostings(query: JobPostingQuery): Promise<JobPostingListResponse>;
  analyzeMatch(jobId: string): Promise<MatchResult>;
  polishReport(report: CareerReport): Promise<CareerReport>;
  checkReport(report: CareerReport): Promise<string[]>;
  exportReport(report: CareerReport): Promise<{ filename: string; content: Blob }>;
  chatWithAgent(payload: ChatPayload): Promise<AgentMessage>;
}
