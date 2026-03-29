import type { CareerService, ChatPayload, JobPostingQuery, JobQuery, LoginPayload, ProfileHistoryQuery, RegisterPayload } from '@/types/api';
import type { AgentMessage, CareerReport, ManualProfileEntry } from '@/types/domain';
import { buildMatchResult, buildReport, seedJobGraphs, seedJobPostings, seedJobProfiles, seedJobs, seedProfileDetails, seedProfileHistory } from './data';

const wait = (ms = 400) => new Promise((resolve) => window.setTimeout(resolve, ms));

let currentProfileHistory = [...seedProfileHistory];
let latestProfileId = currentProfileHistory[0]?.profileId ?? '1025';

function makeId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

function agentReply(text: string) {
  if (text.includes('数据分析师')) {
    return '如果你想成为数据分析师，优先补齐 SQL、Python 和业务指标拆解能力，再用 2 个完整案例验证结果表达能力。';
  }
  if (text.includes('简历')) {
    return '简历建议突出岗位关键词、量化项目成果，并把最能证明能力的经历前置展示。';
  }
  return '建议先确定目标岗位，再从技能、项目、实习三条线同步推进，形成可以证明能力的闭环。';
}

export const mockService: CareerService = {
  async register(payload: RegisterPayload) {
    await wait(350);
    return {
      userId: makeId('user')
    };
  },
  async login(payload: LoginPayload) {
    await wait(380);
    return {
      token: `mock-token-${payload.username}`,
      userName: payload.username,
      userId: makeId('user')
    };
  },
  async logout() {
    await wait(120);
  },
  async getProfileHistory(query: ProfileHistoryQuery) {
    await wait(220);
    const start = (query.page - 1) * query.limit;
    return {
      list: currentProfileHistory.slice(start, start + query.limit),
      total: currentProfileHistory.length,
      page: query.page,
      limit: query.limit
    };
  },
  async createManualProfile(payload: ManualProfileEntry) {
    await wait(900);
    const profileId = String(1026 + currentProfileHistory.length);
    const createdAt = new Date().toISOString().replace('T', ' ').slice(0, 19);
    currentProfileHistory = [
      {
        profileId,
        inputType: 'MANUAL',
        title: `${payload.education.university}_${payload.education.major}_手动录入`,
        completeness: 86,
        competitiveness: 80,
        createdAt
      },
      ...currentProfileHistory
    ];
    seedProfileDetails[profileId] = {
      profileId,
      inputType: 'MANUAL',
      completeness: 86,
      competitiveness: 80,
      radarScores: {
        technical: 82,
        certificate: 64,
        innovation: 84,
        learning: 88,
        stressTolerance: 78,
        communication: 81,
        internship: 69
      },
      aiEvaluation: `${payload.education.major} 方向基础较好，具备一定项目与技能沉淀。建议围绕目标岗位继续强化证书储备、真实业务项目和实习经历，进一步提升竞争力。`,
      createdAt
    };
    latestProfileId = profileId;
    return { profileId };
  },
  async createResumeProfile(file: File) {
    await wait(1100);
    const profileId = String(1026 + currentProfileHistory.length);
    const createdAt = new Date().toISOString().replace('T', ' ').slice(0, 19);
    currentProfileHistory = [
      {
        profileId,
        inputType: 'FILE',
        title: file.name,
        completeness: 91,
        competitiveness: 84,
        createdAt
      },
      ...currentProfileHistory
    ];
    seedProfileDetails[profileId] = {
      profileId,
      inputType: 'FILE',
      completeness: 91,
      competitiveness: 84,
      radarScores: {
        technical: 84,
        certificate: 66,
        innovation: 78,
        learning: 87,
        stressTolerance: 80,
        communication: 79,
        internship: 73
      },
      aiEvaluation: '系统已基于上传简历完成智能解析。当前画像完整度较高，建议在简历版本稳定后继续补充针对目标岗位的项目成果与量化表达。',
      createdAt
    };
    latestProfileId = profileId;
    return { profileId };
  },
  async getProfileDetail(profileId: string) {
    await wait(260);
    return seedProfileDetails[profileId] ?? seedProfileDetails['1025'];
  },
  async getJobs(query: JobQuery) {
    await wait(260);
    const filtered = seedJobs.filter((item) => {
      const keyword = query.keyword.trim().toLowerCase();
      if (!keyword) {
        return true;
      }
      return [item.title, item.industry, ...item.tags]
        .join(' ')
        .toLowerCase()
        .includes(keyword);
    });
    const start = (query.page - 1) * query.limit;
    const list = filtered.slice(start, start + query.limit);
    return {
      list,
      total: filtered.length,
      page: query.page,
      limit: query.limit
    };
  },
  async getJobProfile(categoryId: string) {
    await wait(280);
    return seedJobProfiles[categoryId] ?? seedJobProfiles['category-data-analyst'];
  },
  async getJobGraph(categoryId: string) {
    await wait(240);
    return seedJobGraphs[categoryId] ?? seedJobGraphs['category-data-analyst'];
  },
  async getJobPostings(query: JobPostingQuery) {
    await wait(300);
    const source = seedJobPostings[query.categoryId] ?? seedJobPostings['category-data-analyst'];
    const start = (query.page - 1) * query.limit;
    const list = source.slice(start, start + query.limit);
    return {
      list,
      total: source.length,
      page: query.page,
      limit: query.limit
    };
  },
  async analyzeMatch(jobId: string) {
    await wait(500);
    const profile = seedProfileDetails[latestProfileId] ?? seedProfileDetails[currentProfileHistory[0]?.profileId ?? '1025'];
    if (!profile) {
      throw new Error('请先上传简历并生成能力画像');
    }
    return buildMatchResult(jobId, profile);
  },
  async polishReport(report: CareerReport) {
    await wait(360);
    return {
      ...report,
      summary: `${report.summary} AI 已进一步润色语言表达，使报告更适合用于展示与投递准备。`
    };
  },
  async checkReport(report: CareerReport) {
    await wait(240);
    const missing: string[] = [];
    if (!report.summary.trim()) missing.push('缺少职业规划摘要');
    if (!report.industryTrend.trim()) missing.push('缺少行业趋势分析');
    if (!report.matchConclusion.trim()) missing.push('缺少人岗匹配结论');
    if (!report.milestones.length) missing.push('缺少阶段行动计划');
    return missing;
  },
  async exportReport(report: CareerReport) {
    await wait(180);
    return {
      filename: `${report.targetJob}-career-report.txt`,
      content: new Blob([JSON.stringify(report, null, 2)], { type: 'text/plain;charset=utf-8' })
    };
  },
  async chatWithAgent(payload: ChatPayload): Promise<AgentMessage> {
    await wait(640);
    return {
      id: makeId('msg'),
      role: 'assistant',
      content: agentReply(payload.message),
      timestamp: new Date().toISOString(),
      streamState: 'complete'
    };
  }
};

export function buildFallbackReport() {
  const profileId = latestProfileId ?? currentProfileHistory[0]?.profileId ?? '1025';
  const profile = seedProfileDetails[profileId] ?? seedProfileDetails['1025'];
  const profileTitle = currentProfileHistory.find((item) => item.profileId === profile.profileId)?.title ?? `画像 ${profile.profileId}`;
  return buildReport(buildMatchResult('category-data-analyst', profile), profile, profileTitle);
}
