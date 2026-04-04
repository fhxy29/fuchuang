import { ref } from 'vue';
import { defineStore } from 'pinia';
import { careerService } from '@/services';
import type { AsyncState, JobRoadmap, JobSummary } from '@/types/domain';

export const useJobsStore = defineStore('jobs', () => {
  const list = ref<JobSummary[]>([]);
  const total = ref(0);
  const page = ref(1);
  const pageSize = ref(6);
  const keyword = ref('');
  const roadmap = ref<JobRoadmap | null>(null);
  const state = ref<AsyncState>('idle');
  const roadmapState = ref<AsyncState>('idle');

  async function fetchJobs() {
    state.value = 'loading';
    const result = await careerService.getJobs({
      keyword: keyword.value,
      page: page.value,
      pageSize: pageSize.value
    });
    list.value = result.list;
    total.value = result.total;
    state.value = 'success';
  }

  async function fetchRoadmap(jobId: string) {
    roadmapState.value = 'loading';
    roadmap.value = await careerService.getJobRoadmap(jobId);
    roadmapState.value = 'success';
    return roadmap.value;
  }

  return {
    list,
    total,
    page,
    pageSize,
    keyword,
    roadmap,
    state,
    roadmapState,
    fetchJobs,
    fetchRoadmap
  };
});
