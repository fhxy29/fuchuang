import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { buildFallbackReport, careerService } from '@/services';
import type { AsyncState, CareerReport, MatchResult, StudentProfileDetail } from '@/types/domain';

const STORAGE_KEY = 'career-report-draft';

function getProfileReportTitle(profile: StudentProfileDetail, profileTitle?: string) {
  return `${profileTitle ?? `画像 ${profile.profileId}`} 职业规划成长报告`;
}

function getProfileSummaryHook(profile: StudentProfileDetail) {
  return `当前画像完整度为 ${profile.completeness}% ，竞争力评分为 ${profile.competitiveness}，AI 评语已同步纳入报告依据`;
}

export function createDraftReport(profile: StudentProfileDetail, match: MatchResult, profileTitle?: string): CareerReport {
  return {
    title: getProfileReportTitle(profile, profileTitle),
    targetJob: match.jobTitle,
    summary: `${getProfileSummaryHook(profile)}。你当前与 ${match.jobTitle} 的匹配度为 ${match.overallScore} 分，具备进入目标岗位的基础潜力，建议优先围绕核心技能缺口和作品深度进行补强。`,
    industryTrend: '目标行业仍保持较高的人才需求，企业对“专业能力 + 业务理解 + 落地执行”的复合要求持续增强。',
    matchConclusion: `优势集中在 ${match.strengths[0]}；短板主要体现在 ${match.gaps[0]?.category ?? '岗位实践深度'}，需要通过项目与实习补足。`,
    growthPath: [match.jobTitle, `高级${match.jobTitle}`, '方向负责人'],
    milestones: [
      {
        phase: '短期',
        timeline: '30 天',
        focus: '围绕目标岗位核心技能建立学习和练习计划',
        deliverable: '完成技能缺口清单与 1 个案例作品'
      },
      {
        phase: '中期',
        timeline: '60-90 天',
        focus: '通过项目实践或实习验证岗位能力',
        deliverable: '沉淀 2 个项目成果并完成简历重构'
      }
    ],
    evaluationMetrics: ['每周完成一次岗位 JD 拆解', '每月新增一个可展示成果', '每两周复盘一次匹配差距']
  };
}

export const useReportStore = defineStore('report', () => {
  const draft = ref<CareerReport | null>(loadDraft());
  const missingItems = ref<string[]>([]);
  const state = ref<AsyncState>('idle');
  const dirty = ref(false);

  const hasDraft = computed(() => Boolean(draft.value));

  function ensureDraft(profile?: StudentProfileDetail | null, match?: MatchResult | null, profileTitle?: string) {
    if (draft.value) {
      return draft.value;
    }
    if (profile && match) {
      draft.value = createDraftReport(profile, match, profileTitle);
    } else {
      draft.value = buildFallbackReport();
    }
    dirty.value = false;
    persistDraft(draft.value);
    return draft.value;
  }

  function replaceDraft(next: CareerReport) {
    draft.value = structuredCloneCompat(next);
    dirty.value = true;
  }

  function markPersisted() {
    dirty.value = false;
    persistDraft(draft.value);
  }

  async function polish() {
    if (!draft.value) {
      return null;
    }
    state.value = 'loading';
    draft.value = await careerService.polishReport(draft.value);
    state.value = 'success';
    dirty.value = true;
    return draft.value;
  }

  async function check() {
    if (!draft.value) {
      return [];
    }
    state.value = 'loading';
    missingItems.value = await careerService.checkReport(draft.value);
    state.value = 'success';
    return missingItems.value;
  }

  async function exportCurrent() {
    if (!draft.value) {
      throw new Error('当前没有可导出的报告');
    }
    state.value = 'loading';
    const file = await careerService.exportReport(draft.value);
    state.value = 'success';
    return file;
  }

  return {
    draft,
    missingItems,
    state,
    dirty,
    hasDraft,
    ensureDraft,
    replaceDraft,
    markPersisted,
    polish,
    check,
    exportCurrent
  };
});

function loadDraft() {
  const value = window.localStorage.getItem(STORAGE_KEY);
  if (!value) {
    return null;
  }
  try {
    return JSON.parse(value) as CareerReport;
  } catch {
    return null;
  }
}

function persistDraft(current: CareerReport | null) {
  if (!current) {
    return;
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
}

function structuredCloneCompat<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
