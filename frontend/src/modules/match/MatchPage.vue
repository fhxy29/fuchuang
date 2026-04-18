<template>
  <div class="fade-slide">
    <div class="page-header">
      <div>
        <h1 class="page-title">人岗匹配分析</h1>
        <p class="page-subtitle">目标岗位与能力画像对接。</p>
      </div>
      <div class="status-pill">{{ hasProfileContext ? '可发起分析' : '请先生成能力画像' }}</div>
    </div>

    <div class="two-column">
      <section class="section-card">
        <h2 class="section-title">选择目标岗位</h2>
        <el-select v-model="selectedJobId" placeholder="请选择目标岗位" class="match-select">
          <el-option v-for="job in jobsStore.list" :key="job.id" :label="job.title" :value="job.id" />
        </el-select>
        <div class="tag-list">
          <span v-for="job in jobsStore.list" :key="job.id" class="tag selectable" :class="{ 'tag--active': selectedJobId === job.id }" @click="selectedJobId = job.id">
            {{ job.title }}
          </span>
        </div>
        <div class="actions">
          <el-button type="primary" :disabled="!hasProfileContext || !selectedJobId" :loading="matchStore.state === 'loading'" @click="runAnalyze">开始分析</el-button>
          <el-button @click="router.push('/jobs')">查看岗位详情</el-button>
          <el-button @click="router.push('/profile')">前往画像工作台</el-button>
        </div>
        <el-alert v-if="matchStore.errorMessage" :title="matchStore.errorMessage" type="error" :closable="false" />
      </section>

      <section class="section-card">
        <h2 class="section-title">前置条件检查</h2>
        <ul class="check-list">
          <li :class="{ ready: hasProfileContext }">已生成学生能力画像</li>
          <li :class="{ ready: Boolean(selectedJobId) }">已选择目标岗位</li>
          <li :class="{ ready: jobsStore.list.length > 0 }">岗位数据已加载</li>
        </ul>
      </section>
    </div>

    <template v-if="matchStore.result">
      <div class="metric-grid match-metrics">
        <div class="metric-card">
          <div class="metric-card__label">目标岗位</div>
          <div class="metric-card__value profile-card__value">{{ matchStore.result.jobTitle }}</div>
        </div>
        <div class="metric-card">
          <div class="metric-card__label">综合匹配度</div>
          <div class="metric-card__value">{{ matchStore.result.overallScore }}</div>
        </div>
      </div>

      <div class="two-column">
        <section class="section-card">
          <h2 class="section-title">四维评分雷达图</h2>
          <MatchRadarChart :dimensions="matchStore.result.dimensions" />
        </section>
        <section class="section-card">
          <h2 class="section-title">能力差距对比</h2>
          <GapBarChart :gaps="matchStore.result.gaps" />
        </section>
      </div>

      <div class="two-column">
        <section class="section-card">
          <h2 class="section-title">已有优势</h2>
          <ul class="insight-list">
            <li v-for="item in matchStore.result.strengths" :key="item">{{ item }}</li>
          </ul>
        </section>
        <section class="section-card">
          <h2 class="section-title">提升建议</h2>
          <ul class="insight-list">
            <li v-for="item in matchStore.result.suggestions" :key="item">{{ item }}</li>
          </ul>
          <el-button type="primary" :loading="reportStore.reportState === 'loading'" @click="generateAndOpenReport">生成并查看报告</el-button>
        </section>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { useRoute, useRouter } from 'vue-router';
import GapBarChart from './GapBarChart.vue';
import MatchRadarChart from './MatchRadarChart.vue';
import { useJobsStore } from '@/stores/jobs';
import { useMatchStore } from '@/stores/match';
import { useProfileStore } from '@/stores/profile';
import { useReportStore } from '@/stores/report';

const route = useRoute();
const router = useRouter();
const jobsStore = useJobsStore();
const matchStore = useMatchStore();
const profileStore = useProfileStore();
const reportStore = useReportStore();

const selectedJobId = ref('');
const latestHistoryItem = computed(() => profileStore.history[0] ?? null);
const currentProfileId = computed(() => profileStore.selectedProfileId || latestHistoryItem.value?.profileId || '');
const hasProfileContext = computed(() => Boolean(profileStore.detail || profileStore.historyTotal));

onMounted(async () => {
  await Promise.allSettled([
    jobsStore.list.length ? Promise.resolve(jobsStore.list) : jobsStore.fetchJobs(),
    profileStore.history.length ? Promise.resolve(profileStore.history) : profileStore.fetchHistory()
  ]);

  const routeProfileId = route.query.profileId;
  if (typeof routeProfileId === 'string' && routeProfileId) {
    await profileStore.fetchProfileDetail(routeProfileId).catch(() => null);
  } else if (currentProfileId.value && profileStore.selectedProfileId !== currentProfileId.value) {
    await profileStore.fetchProfileDetail(currentProfileId.value).catch(() => null);
  }

  const routeJobId = route.query.jobId;
  if (typeof routeJobId === 'string') {
    selectedJobId.value = routeJobId;
  }
});

async function runAnalyze() {
  if (!selectedJobId.value) {
    return;
  }
  if (!profileStore.detail && currentProfileId.value) {
    await profileStore.fetchProfileDetail(currentProfileId.value).catch(() => null);
  }
  const result = await matchStore.analyze(selectedJobId.value);
  ElMessage.success('匹配分析已更新');
}

async function generateAndOpenReport() {
  if (!selectedJobId.value) {
    ElMessage.warning('请先选择目标岗位');
    return;
  }

  if (!currentProfileId.value) {
    ElMessage.warning('请先生成学生能力画像');
    return;
  }

  try {
    const result = await reportStore.generateReport(currentProfileId.value, selectedJobId.value);
    await reportStore.fetchReport(result.reportId);
    ElMessage.success('报告已生成，正在进入详情页');
    router.push({
      path: '/report',
      query: {
        reportId: result.reportId
      }
    });
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '生成报告失败');
  }
}
</script>

<style scoped lang="scss">
.match-select {
  width: 100%;
  margin-bottom: 14px;
}

.selectable {
  cursor: pointer;
}

.tag--active {
  border-color: color-mix(in srgb, var(--accent) 48%, transparent 52%);
  background: color-mix(in srgb, var(--accent) 18%, transparent 82%);
}

.actions {
  display: flex;
  gap: 12px;
  margin: 20px 0 14px;
  flex-wrap: wrap;
}

.check-list,
.insight-list {
  margin: 0;
  padding: 0;
  display: grid;
  gap: 1px;
  line-height: 1.8;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: var(--line);
  overflow: hidden;
  list-style: none;
}

.check-list li {
  color: var(--muted);
  padding: 12px 14px 12px 34px;
  background: color-mix(in srgb, var(--bg-elevated) 76%, transparent 24%);
  position: relative;
}

.check-list li::before,
.insight-list li::before {
  content: "";
  position: absolute;
  left: 14px;
  top: 20px;
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: var(--line-strong);
}

.check-list li.ready {
  color: var(--primary);
}

.check-list li.ready::before {
  background: var(--accent);
  box-shadow: 0 0 12px color-mix(in srgb, var(--accent) 46%, transparent 54%);
}

.insight-list li {
  position: relative;
  padding: 12px 14px 12px 34px;
  color: var(--muted-strong);
  background: color-mix(in srgb, var(--bg-elevated) 76%, transparent 24%);
}

.match-metrics {
  margin: 24px 0;
}

.profile-card__value {
  font-size: 22px;
}

@media (max-width: 640px) {
  .actions {
    flex-direction: column;
  }
}
</style>
