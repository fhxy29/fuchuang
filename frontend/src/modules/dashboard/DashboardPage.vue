<template>
  <div class="fade-slide">
    <div class="page-header">
      <div>
        <h1 class="page-title">职业规划总览</h1>
        <p class="page-subtitle">从能力解析到岗位匹配，再到报告生成和 AI 咨询，将分散的职业信息整合成可持续使用的规划工作流。</p>
      </div>
      <div class="status-pill">{{ profileStore.historyTotal ? '已生成能力画像' : '等待创建画像' }}</div>
    </div>

    <div class="metric-grid">
      <div class="metric-card">
        <div class="metric-card__label">画像完整度</div>
        <div class="metric-card__value">{{ latestCompleteness }}%</div>
      </div>
      <div class="metric-card">
        <div class="metric-card__label">竞争力评分</div>
        <div class="metric-card__value">{{ latestCompetitiveness }}</div>
      </div>
      <div class="metric-card">
        <div class="metric-card__label">历史画像数</div>
        <div class="metric-card__value">{{ profileStore.historyTotal }}</div>
      </div>
      <div class="metric-card">
        <div class="metric-card__label">岗位样本数</div>
        <div class="metric-card__value">{{ jobsStore.total }}</div>
      </div>
    </div>

    <section class="section-card hero-panel">
      <div>
        <span class="status-pill">职业洞察引擎</span>
        <h2 class="hero-panel__title">让岗位需求、个人能力和成长行动在同一张界面里形成闭环。</h2>
        <p class="hero-panel__text">系统聚合岗位画像、学生能力画像、人岗匹配结论和动态行动计划，让职业选择不再停留在碎片化信息上。</p>
      </div>
      <div class="hero-panel__orbs">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </section>

    <div class="two-column dashboard-grid">
      <section class="section-card">
        <h2 class="section-title">快捷入口</h2>
        <div class="quick-grid">
          <button v-for="item in quickActions" :key="item.path" class="quick-card" type="button" @click="router.push(item.path)">
            <strong>{{ item.title }}</strong>
            <span>{{ item.desc }}</span>
          </button>
        </div>
      </section>

      <section class="section-card">
        <h2 class="section-title">当前准备度</h2>
        <div v-if="latestProfileDetail" class="tag-list">
          <span v-for="item in readinessTags" :key="item.label" class="tag">{{ item.label }} {{ item.score }}</span>
        </div>
        <el-empty v-else description="还没有生成能力画像，请先上传简历或手动录入履历" />
      </section>
    </div>

    <div class="two-column">
      <section class="section-card">
        <h2 class="section-title">核心流程</h2>
        <el-steps direction="vertical" :active="activeStep">
          <el-step title="创建画像" description="上传 PDF 简历或手动录入履历，生成新的画像记录" />
          <el-step title="学生能力画像" description="查看完整度、竞争力、7 维雷达图与 AI 评语" />
          <el-step title="岗位探索与路径" description="查看岗位要求、晋升路径和换岗路径" />
          <el-step title="人岗匹配分析" description="输出四维评分、能力差距和提升建议" />
          <el-step title="成长报告与 AI 咨询" description="生成报告并通过智能体继续追问" />
        </el-steps>
      </section>

      <section class="section-card">
        <h2 class="section-title">最近画像</h2>
        <div v-if="latestHistoryItem" class="recent-task">
          <div class="soft-text">记录编号</div>
          <strong>{{ latestHistoryItem.profileId }}</strong>
          <div class="soft-text">生成方式</div>
          <strong>{{ latestHistoryItem.inputType === 'FILE' ? 'PDF 解析' : '手动录入' }}</strong>
          <div class="soft-text">生成时间</div>
          <strong>{{ latestHistoryItem.createdAt }}</strong>
          <div class="soft-text">综合概览</div>
          <strong>完整度 {{ latestHistoryItem.completeness }} / 竞争力 {{ latestHistoryItem.competitiveness }}</strong>
          <el-button type="primary" plain @click="router.push(`/profile/${latestHistoryItem.profileId}`)">查看能力大屏</el-button>
        </div>
        <el-empty v-else description="还没有生成画像记录" />
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useJobsStore } from '@/stores/jobs';
import { useMatchStore } from '@/stores/match';
import { useProfileStore } from '@/stores/profile';

const router = useRouter();
const profileStore = useProfileStore();
const jobsStore = useJobsStore();
const matchStore = useMatchStore();

const quickActions = [
  { path: '/resume/upload', title: '上传简历', desc: '快速生成新的能力画像' },
  { path: '/profile', title: '画像工作台', desc: '查看历史画像并创建新记录' },
  { path: '/jobs', title: '岗位探索', desc: '浏览岗位列表和职业路径' },
  { path: '/report', title: '查看报告', desc: '编辑、检查并导出报告' }
];

const latestHistoryItem = computed(() => profileStore.history[0] ?? null);
const latestProfileDetail = computed(() => profileStore.detail);
const latestCompleteness = computed(() => latestProfileDetail.value?.completeness ?? latestHistoryItem.value?.completeness ?? 0);
const latestCompetitiveness = computed(() => latestProfileDetail.value?.competitiveness ?? latestHistoryItem.value?.competitiveness ?? 0);
const readinessTags = computed(() => {
  if (!latestProfileDetail.value) {
    return [];
  }

  const labels = [
    { label: '技术能力', score: latestProfileDetail.value.radarScores.technical },
    { label: '证书储备', score: latestProfileDetail.value.radarScores.certificate },
    { label: '创新表达', score: latestProfileDetail.value.radarScores.innovation },
    { label: '学习敏捷', score: latestProfileDetail.value.radarScores.learning },
    { label: '抗压韧性', score: latestProfileDetail.value.radarScores.stressTolerance },
    { label: '沟通协作', score: latestProfileDetail.value.radarScores.communication },
    { label: '实习经验', score: latestProfileDetail.value.radarScores.internship }
  ];

  return labels.sort((left, right) => right.score - left.score).slice(0, 4);
});

const activeStep = computed(() => {
  if (matchStore.result) return 4;
  if (profileStore.historyTotal) return 2;
  return 0;
});

onMounted(async () => {
  await Promise.allSettled([
    profileStore.history.length ? Promise.resolve(profileStore.history) : profileStore.fetchHistory(),
    jobsStore.list.length ? Promise.resolve(jobsStore.list) : jobsStore.fetchJobs()
  ]);

  if (latestHistoryItem.value && profileStore.selectedProfileId !== latestHistoryItem.value.profileId) {
    await profileStore.fetchProfileDetail(latestHistoryItem.value.profileId).catch(() => null);
  }
});
</script>

<style scoped lang="scss">
.dashboard-grid {
  margin-top: 24px;
}

.hero-panel {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) 220px;
  gap: 20px;
  align-items: center;
  margin-top: 24px;
}

.hero-panel__title {
  margin: 18px 0 12px;
  max-width: 720px;
  color: var(--text-strong);
  font-size: clamp(24px, 2.2vw, 34px);
  line-height: 1.2;
  letter-spacing: -0.03em;
}

.hero-panel__text {
  max-width: 700px;
  margin: 0;
  color: var(--muted);
  line-height: 1.85;
}

.hero-panel__orbs {
  position: relative;
  min-height: 180px;
}

.hero-panel__orbs span {
  position: absolute;
  border-radius: 999px;
  filter: blur(2px);
  animation: orb-float 8s ease-in-out infinite;
}

.hero-panel__orbs span:nth-child(1) {
  inset: 0 auto auto 18px;
  width: 132px;
  height: 132px;
  background: radial-gradient(circle, color-mix(in srgb, var(--primary) 46%, transparent 54%), transparent 66%);
}

.hero-panel__orbs span:nth-child(2) {
  inset: 62px 6px auto auto;
  width: 104px;
  height: 104px;
  background: radial-gradient(circle, color-mix(in srgb, var(--secondary) 38%, transparent 62%), transparent 68%);
  animation-delay: -1.8s;
}

.hero-panel__orbs span:nth-child(3) {
  inset: auto 48px 0 auto;
  width: 84px;
  height: 84px;
  background: radial-gradient(circle, color-mix(in srgb, var(--accent) 42%, transparent 58%), transparent 70%);
  animation-delay: -3.2s;
}

.quick-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 14px;
}

.quick-card {
  text-align: left;
  padding: 18px;
  border-radius: 20px;
  border: 1px solid var(--line);
  background: color-mix(in srgb, var(--bg-elevated) 80%, transparent 20%);
  color: inherit;
  cursor: pointer;
  display: grid;
  gap: 8px;
  transition: transform var(--transition-base), border-color var(--transition-base), box-shadow var(--transition-base), background var(--transition-base);
}

.quick-card:hover {
  transform: translateY(-4px);
  border-color: var(--line-strong);
  box-shadow: var(--shadow-glow);
}

.quick-card span {
  color: var(--muted);
  line-height: 1.7;
}

.recent-task {
  display: grid;
  gap: 10px;
}

@keyframes orb-float {
  0%,
  100% {
    transform: translateY(0) scale(1);
  }

  50% {
    transform: translateY(-10px) scale(1.04);
  }
}

@media (max-width: 920px) {
  .hero-panel {
    grid-template-columns: 1fr;
  }

  .hero-panel__orbs {
    min-height: 120px;
  }
}
</style>
