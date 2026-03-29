import { ref } from 'vue';
import { defineStore } from 'pinia';
import { careerService } from '@/services';
import type { AsyncState, MatchResult } from '@/types/domain';

export const useMatchStore = defineStore('match', () => {
  const selectedJobId = ref('');
  const result = ref<MatchResult | null>(null);
  const state = ref<AsyncState>('idle');
  const errorMessage = ref('');

  async function analyze(jobId: string) {
    selectedJobId.value = jobId;
    state.value = 'loading';
    errorMessage.value = '';
    try {
      result.value = await careerService.analyzeMatch(jobId);
      state.value = 'success';
      return result.value;
    } catch (error) {
      state.value = 'error';
      errorMessage.value = error instanceof Error ? error.message : '匹配分析失败';
      throw error;
    }
  }

  return {
    selectedJobId,
    result,
    state,
    errorMessage,
    analyze
  };
});
