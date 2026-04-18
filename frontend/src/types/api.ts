import type {
  AgentMessage,
  AgentSessionSummary,
  AuthSession,
  JobGraph,
  JobPosting,
  JobProfile,
  JobSummary,
  ManualProfileEntry,
  MatchResult,
  ProfileHistoryItem,
  ReportExportFormat,
  ReportDetail,
  ReportHistoryItem,
  ReportPolishResult,
  StudentProfileDetail,
  TaskStatus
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

export interface ReportGeneratePayload {
  profileId: string;
  targetCategoryId: string;
}

export interface ReportGenerateResult {
  reportId: string;
}

export interface ReportHistoryQuery {
  page: number;
  limit: number;
}

export interface ReportHistoryListResponse {
  list: ReportHistoryItem[];
  total: number;
  page: number;
  limit: number;
}

export interface ReportUpdatePayload {
  targetCategoryId: string;
  matchAnalysis: ReportDetail['matchAnalysis'];
  careerPath: ReportDetail['careerPath'];
  actionPlan: ReportDetail['actionPlan'];
}

export interface ReportPolishPayload {
  moduleName: string;
  draftContent: Record<string, unknown>;
}

export interface AgentSessionResult {
  sessionId: string;
}

export interface ChatPayload {
  sessionId: string;
  message: string;
  onChunk?: (chunk: string) => void;
}

export interface CareerService {
  register(payload: RegisterPayload): Promise<RegisterResult>;
  login(payload: LoginPayload): Promise<AuthSession>;
  logout(): Promise<void>;
  getTaskStatus(taskId: string): Promise<TaskStatus>;
  getProfileHistory(query: ProfileHistoryQuery): Promise<ProfileHistoryListResponse>;
  createManualProfile(payload: ManualProfileEntry): Promise<ProfileGenerationResult>;
  createResumeProfile(file: File): Promise<ProfileGenerationResult>;
  getProfileDetail(profileId: string): Promise<StudentProfileDetail>;
  getJobs(query: JobQuery): Promise<JobListResponse>;
  getJobProfile(categoryId: string): Promise<JobProfile>;
  getJobGraph(categoryId: string): Promise<JobGraph>;
  getJobPostings(query: JobPostingQuery): Promise<JobPostingListResponse>;
  analyzeMatch(jobId: string): Promise<MatchResult>;
  generateReport(payload: ReportGeneratePayload): Promise<ReportGenerateResult>;
  getReport(reportId: string): Promise<ReportDetail>;
  getReportHistory(query: ReportHistoryQuery): Promise<ReportHistoryListResponse>;
  updateReport(reportId: string, payload: ReportUpdatePayload): Promise<void>;
  polishReportModule(reportId: string, payload: ReportPolishPayload): Promise<ReportPolishResult>;
  exportReport(format: ReportExportFormat): Promise<Blob>;
  createAgentSession(): Promise<AgentSessionResult>;
  getAgentSessions(): Promise<AgentSessionSummary[]>;
  getAgentSessionMessages(sessionId: string): Promise<AgentMessage[]>;
  deleteAgentSession(sessionId: string): Promise<void>;
  chatWithAgent(payload: ChatPayload): Promise<void>;
}
