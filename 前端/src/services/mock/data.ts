import type {
  CareerReport,
  JobRoadmap,
  JobSummary,
  MatchResult,
  ResumeTask,
  StudentProfile
} from '@/types/domain';

export const seedJobs: JobSummary[] = [
  {
    id: 'job-data-analyst',
    title: '数据分析师',
    city: '上海',
    salary: '12K-20K',
    industry: '互联网 / 企业服务',
    companyName: '星图智能',
    education: '本科及以上',
    experience: '应届 / 1年以内',
    requirementTags: ['SQL', 'Python', '数据建模', '可视化', '业务沟通'],
    summary: '负责业务数据分析、指标体系搭建和增长洞察输出。'
  },
  {
    id: 'job-ai-product',
    title: 'AI 产品经理',
    city: '杭州',
    salary: '15K-25K',
    industry: '人工智能',
    companyName: '云帆科技',
    education: '本科及以上',
    experience: '应届 / 2年以内',
    requirementTags: ['需求分析', 'Prompt', '原型设计', '跨团队协作', '行业研究'],
    summary: '围绕 AI Agent 场景设计产品流程，推进算法与业务协同。'
  },
  {
    id: 'job-frontend',
    title: '前端开发工程师',
    city: '深圳',
    salary: '13K-22K',
    industry: '软件研发',
    companyName: '极光软件',
    education: '本科及以上',
    experience: '应届',
    requirementTags: ['Vue', 'TypeScript', '工程化', '交互实现', '接口联调'],
    summary: '参与中后台与数据产品前端研发，关注体验与性能。'
  },
  {
    id: 'job-uiux',
    title: 'UI/UX 设计师',
    city: '北京',
    salary: '11K-18K',
    industry: '数字产品设计',
    companyName: '环界设计',
    education: '本科及以上',
    experience: '应届 / 1年以内',
    requirementTags: ['Figma', '交互设计', '视觉规范', '用户研究', '作品集'],
    summary: '为企业级产品输出视觉方案和用户体验设计。'
  },
  {
    id: 'job-operation',
    title: '增长运营',
    city: '广州',
    salary: '10K-16K',
    industry: '互联网平台',
    companyName: '浪潮互动',
    education: '本科及以上',
    experience: '应届',
    requirementTags: ['数据分析', '活动策划', '内容运营', '用户洞察', '执行力'],
    summary: '负责拉新、留存、转化等增长项目执行与复盘。'
  },
  {
    id: 'job-test',
    title: '测试开发工程师',
    city: '成都',
    salary: '12K-19K',
    industry: '软件质量',
    companyName: '衡准信息',
    education: '本科及以上',
    experience: '应届 / 1年以内',
    requirementTags: ['自动化测试', 'Python', '接口测试', '质量体系', '问题定位'],
    summary: '负责自动化脚本建设和质量保障流程优化。'
  }
];

export const seedRoadmaps: Record<string, JobRoadmap> = {
  'job-data-analyst': {
    jobId: 'job-data-analyst',
    title: '数据分析师',
    overview: '适合逻辑分析能力强、对业务指标有敏感度、愿意持续学习数据工具的学生。',
    requirementTags: ['SQL', 'Python', '统计思维', '业务沟通', '可视化'],
    verticalPath: [
      { stage: '阶段 1', title: '数据分析师', years: '0-2 年', focus: '完成报表分析、专题分析、指标拆解。' },
      { stage: '阶段 2', title: '高级数据分析师', years: '2-4 年', focus: '负责增长策略分析和跨团队协同。' },
      { stage: '阶段 3', title: '数据科学家', years: '4-6 年', focus: '主导预测模型、实验评估与业务决策支持。' }
    ],
    switchPaths: [
      { title: '商业分析师', reason: '业务理解增强后，可转向经营分析与战略支持。' },
      { title: '增长运营', reason: '具备数据分析与策略拆解能力，可进入增长团队。' },
      { title: 'AI 产品经理', reason: '数据洞察和用户问题定义能力可以迁移到 AI 产品设计。' }
    ]
  },
  'job-ai-product': {
    jobId: 'job-ai-product',
    title: 'AI 产品经理',
    overview: '适合沟通能力强、对 AI 能力边界有理解、擅长需求抽象与落地协同的学生。',
    requirementTags: ['需求抽象', '场景设计', 'Prompt 工程', '竞品分析', '跨团队沟通'],
    verticalPath: [
      { stage: '阶段 1', title: 'AI 产品经理', years: '0-2 年', focus: '完成功能规划、流程设计和模型能力接入。' },
      { stage: '阶段 2', title: '高级产品经理', years: '2-4 年', focus: '负责多场景产品方案与团队协同。' },
      { stage: '阶段 3', title: '产品负责人', years: '4-6 年', focus: '定义产品战略和增长路径。' }
    ],
    switchPaths: [
      { title: '数据分析师', reason: '对问题定义和指标分析敏感，可转向数据驱动岗位。' },
      { title: '解决方案顾问', reason: '行业理解与产品表达能力可迁移到售前咨询。' }
    ]
  },
  'job-frontend': {
    jobId: 'job-frontend',
    title: '前端开发工程师',
    overview: '适合工程实践能力强、对 UI 还原和交互细节敏感、愿意关注性能与协作的学生。',
    requirementTags: ['Vue', 'TypeScript', '状态管理', '组件化', '接口联调'],
    verticalPath: [
      { stage: '阶段 1', title: '前端开发工程师', years: '0-2 年', focus: '完成业务页面和组件开发。' },
      { stage: '阶段 2', title: '高级前端工程师', years: '2-4 年', focus: '负责前端架构和复杂交互实现。' },
      { stage: '阶段 3', title: '前端技术负责人', years: '4-6 年', focus: '主导技术选型和交付质量。' }
    ],
    switchPaths: [
      { title: '全栈工程师', reason: '前端工程经验向后端能力延展。' },
      { title: 'UI/UX 设计师', reason: '如果视觉和交互能力突出，可转向体验设计。' }
    ]
  }
};

export function buildGeneratedProfile(): StudentProfile {
  return {
    fullName: '李明',
    school: '华东理工大学',
    major: '信息管理与信息系统',
    graduationYear: '2026',
    targetDirection: '数据分析 / AI 产品',
    completeness: 88,
    competitiveness: 79,
    skills: ['Python', 'SQL', 'Power BI', 'Axure', 'Excel', 'Prompt Design'],
    certificates: ['英语六级', '全国计算机二级'],
    projectExperiences: [
      '校园消费行为分析项目：完成数据清洗、可视化看板与分析报告。',
      'AI 学习助手产品原型：负责需求梳理、流程设计和原型输出。'
    ],
    internshipExperiences: [
      '互联网公司数据运营实习 3 个月，跟进留存分析和活动复盘。',
      '学院科研助理 4 个月，协助问卷设计与数据整理。'
    ],
    strengths: ['逻辑拆解能力较强', '表达清晰，擅长跨角色协作', '学习新工具速度快'],
    abilityScores: {
      learning: 86,
      communication: 82,
      resilience: 77,
      innovation: 79,
      execution: 84
    }
  };
}

export function buildMatchResult(jobId: string, profile: StudentProfile): MatchResult {
  const job = seedJobs.find((item) => item.id === jobId) ?? seedJobs[0];
  const commonScore = profile.skills.some((skill) => job.requirementTags.includes(skill)) ? 84 : 71;

  return {
    jobId: job.id,
    jobTitle: job.title,
    overallScore: commonScore,
    dimensions: [
      { name: '基础要求', score: 86, weight: 0.2 },
      { name: '职业技能', score: commonScore, weight: 0.4 },
      { name: '职业素养', score: 81, weight: 0.2 },
      { name: '发展潜力', score: 85, weight: 0.2 }
    ],
    gaps: [
      { category: '核心工具熟练度', current: 72, target: 90 },
      { category: '行业案例积累', current: 68, target: 88 },
      { category: '岗位实践深度', current: 63, target: 85 }
    ],
    strengths: [
      '专业基础与目标岗位方向高度相关',
      '具备项目经历和数据分析实践基础',
      '学习能力与跨团队沟通能力较为突出'
    ],
    suggestions: [
      `补齐 ${job.requirementTags.slice(0, 2).join(' / ')} 的系统化项目实践`,
      '围绕目标行业建立 2-3 个高质量作品或案例',
      '以实习或校园项目验证长期职业方向'
    ]
  };
}

export function buildReport(match: MatchResult, profile: StudentProfile): CareerReport {
  return {
    title: `${profile.fullName} 职业规划成长报告`,
    targetJob: match.jobTitle,
    summary: `基于当前能力画像，你与 ${match.jobTitle} 岗位具备较好的匹配基础，适合以“能力补齐 + 项目验证 + 实习转化”的路径推进求职。`,
    industryTrend: '智能化岗位需求持续增长，企业更加看重复合型能力、实际项目成果和业务理解能力。',
    matchConclusion: `当前综合匹配度 ${match.overallScore} 分，建议优先强化职业技能深度和案例沉淀，形成可展示的竞争力。`,
    growthPath: [
      `${match.jobTitle}`,
      `高级${match.jobTitle}`,
      match.jobTitle.includes('分析') ? '数据科学家 / 业务负责人' : '方向负责人 / 团队骨干'
    ],
    milestones: [
      {
        phase: '短期',
        timeline: '1-2 个月',
        focus: '补齐岗位要求中的关键技能缺口',
        deliverable: '完成 1 个岗位对标作品和技能学习清单'
      },
      {
        phase: '中期',
        timeline: '3-4 个月',
        focus: '通过实习、课程项目或个人项目验证职业方向',
        deliverable: '沉淀 2 个可展示项目，并完成一次模拟面试复盘'
      },
      {
        phase: '冲刺期',
        timeline: '5-6 个月',
        focus: '围绕目标岗位集中投递和面试迭代',
        deliverable: '形成完整求职材料包与岗位投递节奏'
      }
    ],
    evaluationMetrics: ['每月新增 1 个作品或项目成果', '每两周复盘一次岗位匹配差距', '至少完成 5 次岗位 JD 深度拆解']
  };
}
