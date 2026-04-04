import type {
  CareerReport,
  JobGraph,
  JobPosting,
  JobProfile,
  JobSummary,
  ManualProfileEntry,
  MatchResult,
  ProfileHistoryItem,
  StudentProfileDetail
} from '@/types/domain';

export function adaptProfileHistoryItem(raw: ProfileHistoryItem): ProfileHistoryItem {
  return {
    ...raw
  };
}

export function adaptProfileDetail(raw: StudentProfileDetail): StudentProfileDetail {
  return {
    ...raw,
    radarScores: { ...raw.radarScores }
  };
}

export function adaptManualProfileEntry(raw: ManualProfileEntry): ManualProfileEntry {
  return {
    education: { ...raw.education },
    skills: [...raw.skills],
    internships: raw.internships.map((item) => ({ ...item })),
    projects: raw.projects.map((item) => ({ ...item })),
    awards: [...raw.awards],
    selfEvaluation: raw.selfEvaluation
  };
}

export function adaptJobSummary(raw: JobSummary): JobSummary {
  return {
    ...raw,
    tags: [...raw.tags]
  };
}

export function adaptJobProfile(raw: JobProfile): JobProfile {
  return {
    ...raw,
    radarScores: { ...raw.radarScores },
    details: {
      technicalSkills: [...raw.details.technicalSkills],
      certificates: [...raw.details.certificates],
      learningRequirements: [...raw.details.learningRequirements]
    }
  };
}

export function adaptJobGraph(raw: JobGraph): JobGraph {
  return {
    nodes: raw.nodes.map((item) => ({ ...item })),
    edges: raw.edges.map((item) => ({
      ...item,
      suggestions: [...item.suggestions]
    }))
  };
}

export function adaptJobPosting(raw: JobPosting): JobPosting {
  return {
    ...raw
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
