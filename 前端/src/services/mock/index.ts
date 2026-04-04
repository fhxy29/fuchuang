import type { CareerService, ChatPayload, JobQuery, LoginPayload, RegisterPayload } from '@/types/api';
import type { CareerReport, ResumeTask, StudentProfile } from '@/types/domain';
import { buildGeneratedProfile, buildMatchResult, buildReport, seedJobs, seedRoadmaps } from './data';

type MockTask = ResumeTask & { polls: number };

const wait = (ms = 400) => new Promise((resolve) => window.setTimeout(resolve, ms));

let currentProfile: StudentProfile | null = null;
let currentTask: MockTask | null = null;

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

async function ensureTaskCompletion(taskId: string) {
  if (!currentTask || currentTask.taskId !== taskId) {
    throw new Error('未找到任务');
  }

  currentTask.polls += 1;

  if (currentTask.polls === 1) {
    currentTask.status = 'pending';
    currentTask.progress = 18;
  } else if (currentTask.polls === 2) {
    currentTask.status = 'processing';
    currentTask.progress = 56;
  } else if (currentTask.polls === 3) {
    currentTask.status = 'processing';
    currentTask.progress = 82;
  } else {
    currentTask.status = 'completed';
    currentTask.progress = 100;
    currentProfile = buildGeneratedProfile();
  }
}

export const mockService: CareerService = {
  async register(payload: RegisterPayload) {
    await wait(350);
    if (payload.password !== payload.confirmPassword) {
      throw new Error('两次密码输入不一致');
    }
  },
  async login(payload: LoginPayload) {
    await wait(380);
    return {
      token: `mock-token-${payload.username}`,
      username: payload.username
    };
  },
  async logout() {
    await wait(120);
  },
  async createSession() {
    await wait(200);
    return {
      sessionId: `mock-session-${Math.random().toString(36).slice(2, 10)}`
    };
  },
  async uploadResume(file: File) {
    await wait(420);
    currentTask = {
      taskId: makeId('task'),
      status: 'pending',
      progress: 12,
      polls: 0
    };
    currentProfile = null;
    return {
      taskId: currentTask.taskId,
      status: 'pending',
      progress: 12,
      errorMessage: file.name.endsWith('.pdf') || file.name.endsWith('.docx') || file.name.endsWith('.doc') ? undefined : '暂不支持该格式'
    };
  },
  async getTaskStatus(taskId: string) {
    await wait(480);
    await ensureTaskCompletion(taskId);
    return currentTask as ResumeTask;
  },
  async getStudentProfile() {
    await wait(320);
    return currentProfile;
  },
  async updateStudentProfile(profile: StudentProfile) {
    await wait(260);
    currentProfile = {
      ...profile,
      skills: [...profile.skills],
      certificates: [...profile.certificates],
      projectExperiences: [...profile.projectExperiences],
      internshipExperiences: [...profile.internshipExperiences],
      strengths: [...profile.strengths],
      abilityScores: { ...profile.abilityScores }
    };
    return currentProfile;
  },
  async getJobs(query: JobQuery) {
    await wait(260);
    const filtered = seedJobs.filter((item) => {
      const keyword = query.keyword.trim().toLowerCase();
      if (!keyword) {
        return true;
      }
      return [item.title, item.industry, item.companyName, item.summary]
        .join(' ')
        .toLowerCase()
        .includes(keyword);
    });
    const start = (query.page - 1) * query.pageSize;
    const list = filtered.slice(start, start + query.pageSize);
    return {
      list,
      total: filtered.length
    };
  },
  async getJobRoadmap(jobId: string) {
    await wait(280);
    return seedRoadmaps[jobId] ?? seedRoadmaps['job-data-analyst'];
  },
  async analyzeMatch(jobId: string) {
    await wait(500);
    if (!currentProfile) {
      throw new Error('请先上传简历并生成能力画像');
    }
    return buildMatchResult(jobId, currentProfile);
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
  async chatWithAgent(payload: ChatPayload): Promise<AsyncIterable<string>> {
    await wait(640);
    const reply = agentReply(payload.message);

    // 模拟流式返回，按字符或标点分块
    const chunks = reply.split(/(?<=。|，|；|\s)/);
    let index = 0;

    return {
      async *[Symbol.asyncIterator]() {
        while (index < chunks.length) {
          const chunk = chunks[index];
          if (chunk) {
            yield chunk;
          }
          index++;
          // 模拟打字延迟
          await new Promise((resolve) => window.setTimeout(resolve, 30));
        }
      }
    };
  }
};

export function buildFallbackReport() {
  const profile = currentProfile ?? buildGeneratedProfile();
  return buildReport(buildMatchResult('job-data-analyst', profile), profile);
}
