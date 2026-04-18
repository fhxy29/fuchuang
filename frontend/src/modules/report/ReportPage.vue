<template>
  <div class="fade-slide">
    <div class="page-header">
      <div>
        <h1 class="page-title">职业规划报告中心</h1>
        <p class="page-subtitle">报告编辑、导出、AI 润色。</p>
      </div>
      <div class="page-header__actions">
        <div class="status-pill">{{ pageDirty ? '报告待保存' : '报告已同步' }}</div>
        <div v-if="activeReportId" class="status-pill">报告编号 {{ activeReportId }}</div>
      </div>
    </div>

    <div class="report-layout">
      <aside class="section-card history-panel">
        <div class="history-panel__head">
          <div>
            <h2 class="section-title">历史报告</h2>
          </div>
          <el-button type="primary" plain @click="router.push('/match')">新建报告</el-button>
        </div>

        <el-alert
          v-if="reportStore.historyErrorMessage"
          class="history-panel__alert"
          :title="reportStore.historyErrorMessage"
          type="error"
          :closable="false"
          show-icon
        />

        <el-skeleton v-if="reportStore.historyState === 'loading' && !reportStore.history.length" :rows="6" animated />

        <el-empty
          v-else-if="!reportStore.history.length"
          description="暂无报告"
        >
          <el-button type="primary" @click="router.push('/match')">前往人岗匹配</el-button>
        </el-empty>

        <div v-else class="history-list">
          <button
            v-for="item in reportStore.history"
            :key="item.reportId"
            type="button"
            class="history-item"
            :class="{ 'history-item--active': item.reportId === activeReportId }"
            @click="openReport(item.reportId)"
          >
            <div class="history-item__head">
              <strong>{{ item.reportName }}</strong>
              <span class="history-item__score">{{ item.overallScore }} 分</span>
            </div>
            <div class="history-item__meta">{{ item.targetCategoryName }}</div>
            <div class="history-item__time">{{ item.createdAt }}</div>
          </button>
        </div>

        <div v-if="reportStore.historyTotal > reportStore.historyLimit" class="history-pagination">
          <el-pagination
            layout="prev, pager, next"
            :current-page="reportStore.historyPage"
            :page-size="reportStore.historyLimit"
            :total="reportStore.historyTotal"
            background
            small
            @current-change="handleHistoryPageChange"
          />
        </div>
      </aside>

      <section class="report-main">
        <el-empty v-if="!activeReportId && !editableReport" description="暂无报告">
          <el-button type="primary" @click="router.push('/match')">前往人岗匹配</el-button>
        </el-empty>

        <el-skeleton v-else-if="reportStore.reportState === 'loading' && !editableReport" :rows="10" animated />

        <template v-else-if="editableReport">
          <el-alert
            v-if="reportStore.reportErrorMessage"
            class="page-alert"
            :title="reportStore.reportErrorMessage"
            type="error"
            :closable="false"
            show-icon
          />

          <div class="actions">
            <el-button type="primary" :loading="reportStore.reportState === 'loading'" @click="saveReport">保存当前报告</el-button>
            <el-button :loading="exportingFormat === 'pdf'" @click="handleExport('pdf')">导出 PDF</el-button>
            <el-button :loading="exportingFormat === 'docx'" @click="handleExport('docx')">导出 DOCX</el-button>
            <el-button :loading="reportStore.reportState === 'loading'" @click="reloadReport">重新拉取详情</el-button>
            <el-button @click="router.push('/match')">返回匹配分析</el-button>
          </div>

          <div class="metric-grid report-metrics">
            <div class="metric-card">
              <div class="metric-card__label">综合匹配度</div>
              <div class="metric-card__value">{{ editableReport.matchAnalysis.overallScore }}</div>
            </div>
            <div class="metric-card">
              <div class="metric-card__label">目标岗位编号</div>
              <div class="metric-card__value report-metrics__value">{{ editableReport.targetCategoryId }}</div>
            </div>
          </div>

          <div class="two-column">
            <section class="section-card">
              <h2 class="section-title">四维匹配分析</h2>
              <div class="dimension-grid">
                <article v-for="item in dimensionCards" :key="item.key" class="dimension-card">
                  <div class="dimension-card__head">
                    <strong>{{ item.label }}</strong>
                    <el-input-number v-model="item.model.score" :min="0" :max="100" />
                  </div>
                  <el-input v-model="item.model.analysis" type="textarea" :rows="4" placeholder="填写该维度的优势与契合分析" />
                  <el-input v-model="item.model.gap" type="textarea" :rows="4" placeholder="填写该维度的差距与不足" />
                </article>
              </div>
            </section>

            <section class="section-card">
              <div class="section-head">
                <h2 class="section-title">职业路径</h2>
                <el-button text @click="appendCareerPath">新增阶段</el-button>
              </div>
              <div class="path-list">
                <article v-for="(item, index) in editableReport.careerPath" :key="`${item.stageEnum}-${index}`" class="path-card">
                  <div class="path-card__head">
                    <strong>阶段 {{ index + 1 }}</strong>
                    <el-button text type="danger" @click="editableReport.careerPath.splice(index, 1)">删除</el-button>
                  </div>
                  <div class="path-grid">
                    <el-select v-model="item.stageEnum" placeholder="阶段枚举">
                      <el-option v-for="option in stageOptions" :key="option" :label="option" :value="option" />
                    </el-select>
                    <el-input v-model="item.stageName" placeholder="阶段名称" />
                    <el-input v-model="item.timeline" placeholder="时间范围" />
                  </div>
                  <el-input v-model="item.coreObjective" type="textarea" :rows="4" placeholder="核心目标" />
                </article>
              </div>
            </section>
          </div>

          <div class="two-column">
            <section class="section-card">
              <div class="section-head">
                <h2 class="section-title">行动计划</h2>
                <el-button
                  type="primary"
                  plain
                  :loading="reportStore.reportState === 'loading'"
                  @click="polishActionPlan"
                >
                  AI 润色行动计划
                </el-button>
              </div>

              <el-alert
                v-if="polishAlert"
                class="page-alert"
                :title="polishAlert.title"
                :description="polishAlert.description"
                :type="polishAlert.type"
                :closable="false"
                show-icon
              />

              <h2 class="section-title">短期行动计划</h2>
              <EditableTagList
                :items="editableReport.actionPlan.shortTerm"
                placeholder="补充短期行动项"
                @add="editableReport.actionPlan.shortTerm.push($event)"
                @remove="editableReport.actionPlan.shortTerm.splice($event, 1)"
              />

              <h2 class="section-title">中期行动计划</h2>
              <EditableTagList
                :items="editableReport.actionPlan.midTerm"
                placeholder="补充中期行动项"
                @add="editableReport.actionPlan.midTerm.push($event)"
                @remove="editableReport.actionPlan.midTerm.splice($event, 1)"
              />
            </section>

            <section class="section-card">
              <h2 class="section-title">评估指标</h2>
              <EditableTagList
                :items="editableReport.actionPlan.evaluationMetrics"
                placeholder="补充评估指标"
                @add="editableReport.actionPlan.evaluationMetrics.push($event)"
                @remove="editableReport.actionPlan.evaluationMetrics.splice($event, 1)"
              />
            </section>
          </div>
        </template>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { useRoute, useRouter } from 'vue-router';
import EditableTagList from '@/components/EditableTagList.vue';
import { useReportStore } from '@/stores/report';
import type { ReportDetail, ReportDimensionAnalysis, ReportExportFormat, ReportPolishResult, ReportStageEnum } from '@/types/domain';

const router = useRouter();
const route = useRoute();
const reportStore = useReportStore();
const syncing = ref(true);
const pageDirty = ref(false);
const editableReport = ref<ReportDetail | null>(null);
const exportingFormat = ref<ReportExportFormat | ''>('');
const stageOptions: ReportStageEnum[] = ['ENTRY', 'SENIOR', 'EXPERT'];

const activeReportId = computed(() => {
  const routeReportId = route.query.reportId;
  if (typeof routeReportId === 'string' && routeReportId) {
    return routeReportId;
  }
  return reportStore.currentReportId || '';
});

const dimensionCards = computed(() => {
  if (!editableReport.value) {
    return [];
  }

  return [
    {
      key: 'basicRequirements',
      label: '基础要求',
      model: editableReport.value.matchAnalysis.dimensions.basicRequirements
    },
    {
      key: 'professionalSkills',
      label: '职业技能',
      model: editableReport.value.matchAnalysis.dimensions.professionalSkills
    },
    {
      key: 'professionalQuality',
      label: '职业素养',
      model: editableReport.value.matchAnalysis.dimensions.professionalQuality
    },
    {
      key: 'developmentPotential',
      label: '发展潜力',
      model: editableReport.value.matchAnalysis.dimensions.developmentPotential
    }
  ] as Array<{
    key: string;
    label: string;
    model: ReportDimensionAnalysis;
  }>;
});

const polishAlert = computed(() => {
  const result = reportStore.modulePolishResult;
  if (!result) {
    return null;
  }

  if (result.isComplete) {
    return {
      title: 'AI 已完成行动计划润色',
      description: '润色结果已应用到当前编辑区，可继续校对后保存到服务端。',
      type: 'success' as const
    };
  }

  return {
    title: 'AI 已完成润色并给出补充建议',
    description: result.missingFeedback.length ? result.missingFeedback.join('；') : '当前内容仍可继续补充细节。',
    type: 'warning' as const
  };
});

watch(
  () => reportStore.reportDetail,
  (detail) => {
    syncing.value = true;
    editableReport.value = detail ? cloneReport(detail) : null;
    pageDirty.value = false;
    queueMicrotask(() => {
      syncing.value = false;
    });
  },
  { immediate: true, deep: true }
);

watch(
  editableReport,
  () => {
    if (syncing.value || !editableReport.value) {
      return;
    }
    pageDirty.value = true;
  },
  { deep: true }
);

watch(
  () => route.query.reportId,
  async (reportId, previous) => {
    if (typeof reportId === 'string' && reportId && reportId !== previous) {
      await loadReport(reportId);
    }
  }
);

onMounted(async () => {
  await loadHistory();

  if (activeReportId.value) {
    await loadReport(activeReportId.value);
    return;
  }

  const latestReportId = reportStore.history[0]?.reportId;
  if (latestReportId) {
    await router.replace({
      path: '/report',
      query: {
        reportId: latestReportId
      }
    });
  }
});

function cloneReport(report: ReportDetail) {
  return JSON.parse(JSON.stringify(report)) as ReportDetail;
}

function normalizeStringArray(value: unknown) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === 'string' && value.trim()) {
    return [value.trim()];
  }
  return [];
}

function applyPolishedActionPlan(result: ReportPolishResult) {
  if (!editableReport.value) {
    return false;
  }

  const polished = result.polishedContent;
  const shortTerm = normalizeStringArray(polished.short_term ?? polished.shortTerm);
  const midTerm = normalizeStringArray(polished.mid_term ?? polished.midTerm);
  const evaluationMetrics = normalizeStringArray(polished.evaluation_metrics ?? polished.evaluationMetrics);

  const hasAnyUpdate = shortTerm.length || midTerm.length || evaluationMetrics.length;
  if (!hasAnyUpdate) {
    return false;
  }

  editableReport.value.actionPlan = {
    shortTerm: shortTerm.length ? shortTerm : editableReport.value.actionPlan.shortTerm,
    midTerm: midTerm.length ? midTerm : editableReport.value.actionPlan.midTerm,
    evaluationMetrics: evaluationMetrics.length ? evaluationMetrics : editableReport.value.actionPlan.evaluationMetrics
  };
  return true;
}

async function loadHistory(page = reportStore.historyPage) {
  try {
    await reportStore.fetchReportHistory(page, reportStore.historyLimit);
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '获取报告历史失败');
  }
}

async function loadReport(reportId: string) {
  try {
    await reportStore.fetchReport(reportId);
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '获取报告详情失败');
  }
}

async function openReport(reportId: string) {
  if (reportId === activeReportId.value) {
    return;
  }

  await router.push({
    path: '/report',
    query: {
      reportId
    }
  });
}

async function handleHistoryPageChange(page: number) {
  await loadHistory(page);
}

async function reloadReport() {
  if (!activeReportId.value) {
    return;
  }
  await loadReport(activeReportId.value);
  await loadHistory(reportStore.historyPage);
  ElMessage.success('报告详情已刷新');
}

async function saveReport() {
  if (!editableReport.value) {
    return;
  }
  try {
    await reportStore.updateReportDetail(editableReport.value);
    pageDirty.value = false;
    ElMessage.success('报告已保存到服务端');
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '保存报告失败');
  }
}

async function handleExport(format: ReportExportFormat) {
  exportingFormat.value = format;
  try {
    const blob = await reportStore.exportReport(format);
    const fileName = `career-report-${activeReportId.value || 'latest'}.${format}`;
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
    window.URL.revokeObjectURL(url);
    ElMessage.success(`报告已导出为 ${format.toUpperCase()}`);
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '导出报告失败');
  } finally {
    exportingFormat.value = '';
  }
}

async function polishActionPlan() {
  if (!editableReport.value || !activeReportId.value) {
    return;
  }

  try {
    const result = await reportStore.polishModule(activeReportId.value, 'action_plan', {
      short_term: editableReport.value.actionPlan.shortTerm,
      mid_term: editableReport.value.actionPlan.midTerm,
      evaluation_metrics: editableReport.value.actionPlan.evaluationMetrics
    });
    const applied = applyPolishedActionPlan(result);
    ElMessage.success(applied ? 'AI 润色结果已应用到行动计划' : 'AI 已完成检查，请查看补充建议');
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : 'AI 润色失败');
  }
}

function appendCareerPath() {
  if (!editableReport.value) {
    return;
  }
  editableReport.value.careerPath.push({
    stageEnum: 'ENTRY',
    stageName: '',
    timeline: '',
    coreObjective: ''
  });
}
</script>

<style scoped lang="scss">
.page-header__actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.report-layout {
  display: grid;
  grid-template-columns: 320px minmax(0, 1fr);
  gap: 1px;
  align-items: start;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: var(--line);
  overflow: hidden;
}

.report-layout > .section-card,
.report-layout > .report-main {
  border: 0;
  border-radius: 0;
}

.history-panel {
  position: sticky;
  top: 20px;
  display: grid;
  gap: 16px;
}

.history-panel__head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.history-panel__subtitle {
  margin: 6px 0 0;
  color: var(--text-muted);
  line-height: 1.6;
}

.history-panel__alert,
.page-alert {
  margin-bottom: 18px;
}

.history-list {
  display: grid;
  gap: 1px;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: var(--line);
  overflow: hidden;
}

.history-item {
  width: 100%;
  border: 0;
  border-radius: 0;
  background: color-mix(in srgb, var(--bg-elevated) 86%, transparent 14%);
  padding: 16px;
  display: grid;
  gap: 8px;
  text-align: left;
  color: var(--text-primary);
  cursor: pointer;
  transition:
    transform var(--motion-base),
    border-color var(--motion-base),
    box-shadow var(--motion-base),
    background-color var(--motion-base);
}

.history-item:hover,
.history-item:focus-visible {
  border-color: color-mix(in srgb, var(--primary) 50%, var(--line));
  box-shadow: inset 2px 0 0 var(--primary);
  outline: none;
}

.history-item--active {
  border-color: color-mix(in srgb, var(--primary) 56%, var(--line));
  background:
    linear-gradient(135deg, color-mix(in srgb, var(--primary) 18%, transparent), transparent 58%),
    color-mix(in srgb, var(--bg-elevated) 90%, transparent 10%);
  box-shadow: inset 2px 0 0 var(--primary);
}

.history-item__head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.history-item__score {
  color: var(--primary);
  font-weight: 700;
  white-space: nowrap;
}

.history-item__meta,
.history-item__time {
  color: var(--text-muted);
  font-size: 14px;
}

.history-pagination {
  padding-top: 8px;
}

.report-main {
  display: grid;
  gap: 20px;
  min-width: 0;
  padding: 22px;
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--bg-panel-strong) 76%, transparent 24%), color-mix(in srgb, var(--bg-panel) 72%, transparent 28%)),
    linear-gradient(90deg, color-mix(in srgb, var(--primary) 6%, transparent 94%), transparent 42%);
}

.actions {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.report-metrics {
  margin-bottom: 24px;
}

.report-metrics__value {
  font-size: 18px;
}

.dimension-grid,
.path-list {
  display: grid;
  gap: 1px;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: var(--line);
  overflow: hidden;
}

.dimension-card,
.path-card {
  padding: 18px;
  border-radius: 0;
  border: 0;
  background: color-mix(in srgb, var(--bg-elevated) 82%, transparent 18%);
  display: grid;
  gap: 12px;
}

.dimension-card__head,
.path-card__head,
.section-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.path-grid {
  display: grid;
  grid-template-columns: 180px repeat(2, minmax(0, 1fr));
  gap: 12px;
}

@media (max-width: 1200px) {
  .report-layout {
    grid-template-columns: 1fr;
  }

  .history-panel {
    position: static;
  }
}

@media (max-width: 960px) {
  .path-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .actions,
  .history-panel__head,
  .history-item__head {
    flex-direction: column;
  }
}
</style>
