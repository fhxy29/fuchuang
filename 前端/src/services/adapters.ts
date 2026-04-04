import type {
  CareerReport,
  JobRoadmap,
  JobSummary,
  MatchResult,
  ResumeTask,
  StudentProfile
} from '@/types/domain';

export function adaptResumeTask(raw: ResumeTask): ResumeTask {
  return {
    taskId: raw.taskId,
    status: raw.status,
    progress: Math.max(0, Math.min(100, raw.progress)),
    errorMessage: raw.errorMessage
  };
}

export function adaptProfile(raw: StudentProfile): StudentProfile {
  return {
    ...raw,
    skills: [...raw.skills],
    certificates: [...raw.certificates],
    projectExperiences: [...raw.projectExperiences],
    internshipExperiences: [...raw.internshipExperiences],
    strengths: [...raw.strengths],
    abilityScores: { ...raw.abilityScores }
  };
}

export function adaptJobSummary(raw: JobSummary): JobSummary {
  return {
    ...raw,
    requirementTags: [...raw.requirementTags]
  };
}

export function adaptRoadmap(raw: JobRoadmap): JobRoadmap {
  return {
    ...raw,
    requirementTags: [...raw.requirementTags],
    verticalPath: raw.verticalPath.map((item) => ({ ...item })),
    switchPaths: raw.switchPaths.map((item) => ({ ...item }))
  };
}

export function adaptMatchResult(raw: MatchResult): MatchResult {
  return {
    ...raw,
    dimensions: raw.dimensions.map((item) => ({ ...item })),
    gaps: raw.gaps.map((item) => ({ ...item })),
    strengths: [...raw.strengths],
    suggestions: [...raw.suggestions]
  };
}

export function adaptReport(raw: CareerReport): CareerReport {
  return {
    ...raw,
    growthPath: [...raw.growthPath],
    milestones: raw.milestones.map((item) => ({ ...item })),
    evaluationMetrics: [...raw.evaluationMetrics]
  };
}
