import { ref } from 'vue';
import { defineStore } from 'pinia';
import { careerService } from '@/services';
import type { AsyncState, ResumeTask } from '@/types/domain';

export const useResumeTaskStore = defineStore('resumeTask', () => {
  const currentTask = ref<ResumeTask | null>(null);
  const state = ref<AsyncState>('idle');
  const errorMessage = ref('');

  async function uploadResume(file: File) {
    state.value = 'loading';
    errorMessage.value = '';
    try {
      currentTask.value = await careerService.uploadResume(file);
      state.value = 'success';
      return currentTask.value;
    } catch (error) {
      state.value = 'error';
      errorMessage.value = error instanceof Error ? error.message : '上传失败';
      throw error;
    }
  }

  async function refreshTaskStatus(taskId?: string) {
    if (!taskId && !currentTask.value?.taskId) {
      return null;
    }
    state.value = 'loading';
    try {
      currentTask.value = await careerService.getTaskStatus(taskId ?? currentTask.value!.taskId);
      state.value = 'success';
      return currentTask.value;
    } catch (error) {
      state.value = 'error';
      errorMessage.value = error instanceof Error ? error.message : '查询任务失败';
      throw error;
    }
  }

  function clearTask() {
    currentTask.value = null;
    state.value = 'idle';
    errorMessage.value = '';
  }

  return {
    currentTask,
    state,
    errorMessage,
    uploadResume,
    refreshTaskStatus,
    clearTask
  };
});
