import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { careerService } from '@/services';
import type { AsyncState, ReportDetail, ReportExportFormat, ReportHistoryItem, ReportPolishResult } from '@/types/domain';

export const useReportStore = defineStore('report', () => {
  const currentReportId = ref('');
  const reportDetail = ref<ReportDetail | null>(null);
  const reportState = ref<AsyncState>('idle');
  const reportErrorMessage = ref('');
  const history = ref<ReportHistoryItem[]>([]);
  const historyState = ref<AsyncState>('idle');
  const historyErrorMessage = ref('');
  const historyPage = ref(1);
  const historyLimit = ref(10);
  const historyTotal = ref(0);
  const modulePolishResult = ref<ReportPolishResult | null>(null);

  const hasReportDetail = computed(() => Boolean(reportDetail.value));

  async function generateReport(profileId: string, targetCategoryId: string) {
    reportState.value = 'loading';
    reportErrorMessage.value = '';
    try {
      const result = await careerService.generateReport({ profileId, targetCategoryId });
      currentReportId.value = result.reportId;
      try {
        await fetchReportHistory(1, historyLimit.value);
      } catch {
        // Keep report generation successful even if the history refresh fails.
      }
      reportState.value = 'success';
      return result;
    } catch (error) {
      reportState.value = 'error';
      reportErrorMessage.value = error instanceof Error ? error.message : '生成报告失败';
      throw error;
    }
  }

  async function fetchReport(reportId: string) {
    reportState.value = 'loading';
    reportErrorMessage.value = '';
    modulePolishResult.value = null;
    try {
      reportDetail.value = await careerService.getReport(reportId);
      currentReportId.value = reportDetail.value.reportId;
      reportState.value = 'success';
      return reportDetail.value;
    } catch (error) {
      reportState.value = 'error';
      reportErrorMessage.value = error instanceof Error ? error.message : '获取报告详情失败';
      throw error;
    }
  }

  async function fetchReportHistory(page = historyPage.value, limit = historyLimit.value) {
    historyState.value = 'loading';
    historyErrorMessage.value = '';
    try {
      const result = await careerService.getReportHistory({ page, limit });
      history.value = result.list.map((item) => ({ ...item }));
      historyPage.value = result.page;
      historyLimit.value = result.limit;
      historyTotal.value = result.total;
      historyState.value = 'success';
      return history.value;
    } catch (error) {
      historyState.value = 'error';
      historyErrorMessage.value = error instanceof Error ? error.message : '获取报告历史失败';
      throw error;
    }
  }

  async function updateReportDetail(next: ReportDetail) {
    reportState.value = 'loading';
    reportErrorMessage.value = '';
    try {
      await careerService.updateReport(next.reportId, {
        targetCategoryId: next.targetCategoryId,
        matchAnalysis: next.matchAnalysis,
        careerPath: next.careerPath,
        actionPlan: next.actionPlan
      });
      reportDetail.value = cloneReportDetail(next);
      currentReportId.value = next.reportId;
      try {
        await fetchReportHistory(historyPage.value, historyLimit.value);
      } catch {
        // Preserve the saved report even if refreshing the history sidebar fails.
      }
      reportState.value = 'success';
      return reportDetail.value;
    } catch (error) {
      reportState.value = 'error';
      reportErrorMessage.value = error instanceof Error ? error.message : '保存报告失败';
      throw error;
    }
  }

  async function polishModule(reportId: string, moduleName: string, draftContent: Record<string, unknown>) {
    reportState.value = 'loading';
    reportErrorMessage.value = '';
    modulePolishResult.value = null;
    try {
      modulePolishResult.value = await careerService.polishReportModule(reportId, {
        moduleName,
        draftContent
      });
      reportState.value = 'success';
      return modulePolishResult.value;
    } catch (error) {
      reportState.value = 'error';
      reportErrorMessage.value = error instanceof Error ? error.message : 'AI 润色失败';
      throw error;
    }
  }

  async function exportReport(format: ReportExportFormat) {
    return careerService.exportReport(format);
  }

  return {
    currentReportId,
    reportDetail,
    reportState,
    reportErrorMessage,
    hasReportDetail,
    history,
    historyState,
    historyErrorMessage,
    historyPage,
    historyLimit,
    historyTotal,
    modulePolishResult,
    generateReport,
    fetchReport,
    fetchReportHistory,
    updateReportDetail,
    polishModule,
    exportReport
  };
});

function cloneReportDetail(detail: ReportDetail) {
  return JSON.parse(JSON.stringify(detail)) as ReportDetail;
}
