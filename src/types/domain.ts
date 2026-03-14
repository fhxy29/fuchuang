export type AsyncState = 'idle' | 'loading' | 'success' | 'error';

export interface AuthSession {
  token: string;
  userName: string;
}

export type TaskStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface ResumeTask {
  taskId: string;
  status: TaskStatus;
  progress: number;
  errorMessage?: string;
}

export interface ProfileAbilityScore {
  learning: number;
  communication: number;
  resilience: number;
  innovation: number;
  execution: number;
}

export interface StudentProfile {
  fullName: string;
  school: string;
  major: string;
  graduationYear: string;
  targetDirection: string;
  completeness: number;
  competitiveness: number;
  skills: string[];
  certificates: string[];
  projectExperiences: string[];
  internshipExperiences: string[];
  strengths: string[];
  abilityScores: ProfileAbilityScore;
}

export interface JobSummary {
  id: string;
  title: string;
  city: string;
  salary: string;
  industry: string;
  companyName: string;
  education: string;
  experience: string;
  requirementTags: string[];
  summary: string;
}

export interface JobRoadmapNode {
  stage: string;
  title: string;
  years: string;
  focus: string;
}

export interface JobRoadmapBranch {
  title: string;
  reason: string;
}

export interface JobRoadmap {
  jobId: string;
  title: string;
  overview: string;
  requirementTags: string[];
  verticalPath: JobRoadmapNode[];
  switchPaths: JobRoadmapBranch[];
}

export interface MatchDimensionScore {
  name: string;
  score: number;
  weight: number;
}

export interface MatchGap {
  category: string;
  current: number;
  target: number;
}

export interface MatchResult {
  jobId: string;
  jobTitle: string;
  overallScore: number;
  dimensions: MatchDimensionScore[];
  gaps: MatchGap[];
  strengths: string[];
  suggestions: string[];
}

export interface ReportMilestone {
  phase: string;
  timeline: string;
  focus: string;
  deliverable: string;
}

export interface CareerReport {
  title: string;
  targetJob: string;
  summary: string;
  industryTrend: string;
  matchConclusion: string;
  growthPath: string[];
  milestones: ReportMilestone[];
  evaluationMetrics: string[];
}

export type AgentRole = 'user' | 'assistant';
export type AgentStreamState = 'idle' | 'streaming' | 'complete' | 'error';

export interface AgentMessage {
  id: string;
  role: AgentRole;
  content: string;
  timestamp: string;
  streamState: AgentStreamState;
}
