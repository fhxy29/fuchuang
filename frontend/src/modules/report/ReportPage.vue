<template>
  <div class="fade-slide">
    <div class="page-header">
      <div>
        <h1 class="page-title">职业规划成长报告</h1>
        <p class="page-subtitle">将匹配结果转化为可编辑报告，支持 AI 润色、结构检查和导出下载，方便持续复盘与求职准备。</p>
      </div>
      <div class="status-pill">{{ reportStore.dirty ? '草稿已修改' : '草稿已保存' }}</div>
    </div>

    <el-empty v-if="!editableDraft" description="当前没有可展示的报告草稿，请先完成一次人岗匹配。">
      <el-button type="primary" @click="router.push('/match')">前往人岗匹配</el-button>
    </el-empty>

    <template v-else>
      <div class="actions">
        <el-button type="primary" :loading="reportStore.state === 'loading'" @click="handlePolish">AI 润色</el-button>
        <el-button @click="handleCheck">完整性检查</el-button>
        <el-button @click="saveDraft">保存当前草稿</el-button>
        <el-button @click="handleExport">导出报告</el-button>
      </div>

      <div class="two-column">
        <section class="section-card">
          <h2 class="section-title">基础结论</h2>
          <div class="form-stack">
            <el-input v-model="editableDraft.title" placeholder="报告标题" />
            <el-input v-model="editableDraft.targetJob" placeholder="目标岗位" />
            <el-input v-model="editableDraft.summary" type="textarea" :rows="4" placeholder="职业规划摘要" />
            <el-input v-model="editableDraft.industryTrend" type="textarea" :rows="4" placeholder="行业趋势分析" />
            <el-input v-model="editableDraft.matchConclusion" type="textarea" :rows="4" placeholder="匹配结论" />
          </div>

          <h2 class="section-title">成长路径</h2>
          <EditableTagList :items="editableDraft.growthPath" placeholder="补充成长阶段" @add="editableDraft.growthPath.push($event)" @remove="editableDraft.growthPath.splice($event, 1)" />

          <h2 class="section-title">评估指标</h2>
          <EditableTagList :items="editableDraft.evaluationMetrics" placeholder="补充评估指标" @add="editableDraft.evaluationMetrics.push($event)" @remove="editableDraft.evaluationMetrics.splice($event, 1)" />
        </section>

        <section class="section-card">
          <h2 class="section-title">行动计划</h2>
          <div class="plan-grid">
            <ActionPlanCard v-for="item in editableDraft.milestones" :key="`${item.phase}-${item.timeline}`" :milestone="item" />
          </div>

          <div class="milestone-form">
            <el-input v-model="milestoneDraft.phase" placeholder="阶段，例如 短期" />
            <el-input v-model="milestoneDraft.timeline" placeholder="时间周期" />
            <el-input v-model="milestoneDraft.focus" type="textarea" :rows="3" placeholder="阶段重点" />
            <el-input v-model="milestoneDraft.deliverable" type="textarea" :rows="3" placeholder="阶段产出" />
            <el-button @click="appendMilestone">添加行动计划</el-button>
          </div>

          <h2 class="section-title">检查结果</h2>
          <div v-if="reportStore.missingItems.length" class="check-panel">
            <div v-for="item in reportStore.missingItems" :key="item" class="check-item">{{ item }}</div>
          </div>
          <el-empty v-else description="暂未发现缺失项，报告结构完整。" />
        </section>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { useRouter } from 'vue-router';
import EditableTagList from '@/components/EditableTagList.vue';
import ActionPlanCard from './ActionPlanCard.vue';
import { useMatchStore } from '@/stores/match';
import { useProfileStore } from '@/stores/profile';
import { useReportStore } from '@/stores/report';
import type { CareerReport } from '@/types/domain';

const router = useRouter();
const profileStore = useProfileStore();
const matchStore = useMatchStore();
const reportStore = useReportStore();
const syncing = ref(true);
const latestHistoryItem = computed(() => profileStore.history[0] ?? null);

onMounted(async () => {
  if (!profileStore.history.length) {
    await profileStore.fetchHistory().catch(() => null);
  }

  const targetProfileId = profileStore.selectedProfileId || latestHistoryItem.value?.profileId;
  if (!profileStore.detail && targetProfileId) {
    await profileStore.fetchProfileDetail(targetProfileId).catch(() => null);
  }

  if (!reportStore.draft) {
    reportStore.ensureDraft(profileStore.detail, matchStore.result, latestHistoryItem.value?.title);
  }
});

const editableDraft = ref<CareerReport | null>(null);

const milestoneDraft = reactive({
  phase: '',
  timeline: '',
  focus: '',
  deliverable: ''
});

watch(
  () => reportStore.draft,
  (draft) => {
    syncEditableDraft(draft ? cloneDraft(draft) : null);
  },
  { immediate: true, deep: true }
);

watch(
  editableDraft,
  (value) => {
    if (!value || syncing.value) {
      return;
    }
    reportStore.replaceDraft(value);
  },
  { deep: true }
);

function cloneDraft(report: CareerReport) {
  return JSON.parse(JSON.stringify(report)) as CareerReport;
}

function syncEditableDraft(report: CareerReport | null) {
  syncing.value = true;
  editableDraft.value = report;
  queueMicrotask(() => {
    syncing.value = false;
  });
}

async function handlePolish() {
  await saveDraft();
  await reportStore.polish();
  ElMessage.success('报告已完成 AI 润色');
}

async function handleCheck() {
  await saveDraft();
  const missing = await reportStore.check();
  if (missing.length) {
    ElMessage.warning('检测到待补充项');
  } else {
    ElMessage.success('报告结构完整');
  }
}

async function handleExport() {
  await saveDraft();
  const file = await reportStore.exportCurrent();
  const url = URL.createObjectURL(file.content);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.filename;
  link.click();
  URL.revokeObjectURL(url);
  ElMessage.success('报告导出已开始');
}

async function saveDraft() {
  if (!editableDraft.value) {
    return;
  }
  reportStore.replaceDraft(editableDraft.value);
  reportStore.markPersisted();
  ElMessage.success('报告草稿已保存');
}

function appendMilestone() {
  if (!editableDraft.value || !milestoneDraft.phase || !milestoneDraft.timeline) {
    return;
  }
  editableDraft.value.milestones.push({ ...milestoneDraft });
  milestoneDraft.phase = '';
  milestoneDraft.timeline = '';
  milestoneDraft.focus = '';
  milestoneDraft.deliverable = '';
}
</script>

<style scoped lang="scss">
.actions {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.form-stack,
.milestone-form {
  display: grid;
  gap: 12px;
}

.plan-grid {
  display: grid;
  gap: 12px;
  margin-bottom: 18px;
}

.check-panel {
  display: grid;
  gap: 10px;
}

.check-item {
  padding: 14px 16px;
  border-radius: 16px;
  background: color-mix(in srgb, var(--warning) 10%, transparent 90%);
  border: 1px solid color-mix(in srgb, var(--warning) 20%, transparent 80%);
  color: color-mix(in srgb, var(--warning) 48%, white 52%);
}
</style>
