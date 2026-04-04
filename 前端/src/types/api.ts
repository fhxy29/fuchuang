import type {
  AgentMessage,
  AuthSession,
  CareerReport,
  JobRoadmap,
  JobSummary,
  MatchResult,
  ResumeTask,
  StudentProfile
} from './domain';

export interface LoginPayload {
  username: string;
  password: string;
}

export interface RegisterPayload extends LoginPayload {
  confirmPassword: string;
}

export interface JobQuery {
  keyword: string;
  page: number;
  pageSize: number;
}

export interface JobListResponse {
  list: JobSummary[];
  total: number;
}

export interface ChatPayload {
  sessionId: string;
  message: string;
}

export interface CreateSessionResponse {
  sessionId: string;
}

export interface SessionInfo {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface SessionMessage {
  id: number;
  session_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export interface CareerService {
  register(payload: RegisterPayload): Promise<void>;
  login(payload: LoginPayload): Promise<AuthSession>;
  logout(): Promise<void>;
  createSession(): Promise<CreateSessionResponse>;
  getSessions(): Promise<SessionInfo[]>;
  getSessionMessages(sessionId: string): Promise<SessionMessage[]>;
  deleteSession(sessionId: string): Promise<void>;
  uploadResume(file: File): Promise<ResumeTask>;
  getTaskStatus(taskId: string): Promise<ResumeTask>;
  getStudentProfile(): Promise<StudentProfile | null>;
  updateStudentProfile(profile: StudentProfile): Promise<StudentProfile>;
  getJobs(query: JobQuery): Promise<JobListResponse>;
  getJobRoadmap(jobId: string): Promise<JobRoadmap>;
  analyzeMatch(jobId: string): Promise<MatchResult>;
  polishReport(report: CareerReport): Promise<CareerReport>;
  checkReport(report: CareerReport): Promise<string[]>;
  exportReport(report: CareerReport): Promise<{ filename: string; content: Blob }>;
  chatWithAgent(payload: ChatPayload): Promise<AsyncIterable<string>>;
}
