<template>
  <div class="section-card">
    <div class="task-status">
      <div>
        <div class="section-title">解析任务状态</div>
        <div class="soft-text">任务 ID：{{ task.taskId }}</div>
      </div>
      <span class="status-pill">{{ statusLabel }}</span>
    </div>
    <el-progress :percentage="task.progress" :status="progressStatus" />
    <div v-if="task.errorMessage" class="task-status__error">{{ task.errorMessage }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { ResumeTask } from '@/types/domain';

const props = defineProps<{
  task: ResumeTask;
}>();

const statusLabel = computed(() => {
  const map = {
    pending: '等待解析',
    processing: '解析中',
    completed: '解析完成',
    failed: '解析失败'
  };
  return map[props.task.status];
});

const progressStatus = computed(() => {
  if (props.task.status === 'completed') {
    return 'success';
  }
  if (props.task.status === 'failed') {
    return 'exception';
  }
  return undefined;
});
</script>

<style scoped lang="scss">
.task-status {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  margin-bottom: 16px;
}

.task-status__error {
  margin-top: 12px;
  color: var(--danger);
}
</style>
