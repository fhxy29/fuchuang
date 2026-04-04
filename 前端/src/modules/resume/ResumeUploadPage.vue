<template>
  <div class="fade-slide">
    <div class="page-header">
      <div>
        <h1 class="page-title">简历上传与解析</h1>
        <p class="page-subtitle">上传简历后系统会自动启动任务轮询，完成后跳转到能力画像页；解析失败时保留重试入口。</p>
      </div>
      <div class="status-pill">支持 PDF / DOC / DOCX</div>
    </div>

    <FileUploadCard :file="selectedFile" @select="handleFileSelect" />

    <div class="actions">
      <el-button type="primary" :disabled="!selectedFile" :loading="resumeTaskStore.state === 'loading'" @click="startUpload">上传并开始解析</el-button>
      <el-button @click="selectedFile = null">清空文件</el-button>
      <el-button text @click="skipUpload">暂不上传，去 AI 咨询</el-button>
    </div>

    <TaskStatusBar v-if="resumeTaskStore.currentTask" :task="resumeTaskStore.currentTask" />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { useRouter } from 'vue-router';
import FileUploadCard from './FileUploadCard.vue';
import TaskStatusBar from './TaskStatusBar.vue';
import { useProfileStore } from '@/stores/profile';
import { useResumeTaskStore } from '@/stores/resumeTask';

const router = useRouter();
const resumeTaskStore = useResumeTaskStore();
const profileStore = useProfileStore();

const selectedFile = ref<File | null>(null);
let timer: number | null = null;

function handleFileSelect(file: File | null) {
  if (!file) {
    selectedFile.value = null;
    return;
  }
  if (!/\.(pdf|doc|docx)$/i.test(file.name)) {
    ElMessage.error('仅支持 PDF / DOC / DOCX 文件');
    return;
  }
  selectedFile.value = file;
}

async function startUpload() {
  if (!selectedFile.value) {
    return;
  }
  await resumeTaskStore.uploadResume(selectedFile.value);
  startPolling();
}

function startPolling() {
  stopPolling();
  timer = window.setInterval(async () => {
    const task = await resumeTaskStore.refreshTaskStatus();
    if (!task) {
      return;
    }
    if (task.status === 'completed') {
      stopPolling();
      await profileStore.fetchProfile();
      ElMessage.success('解析完成，已进入能力画像');
      router.push('/profile');
    }
    if (task.status === 'failed') {
      stopPolling();
      ElMessage.error(task.errorMessage || '简历解析失败');
    }
  }, 1400);
}

function stopPolling() {
  if (timer) {
    window.clearInterval(timer);
    timer = null;
  }
}

function skipUpload() {
  router.push('/agent');
}

watch(
  () => resumeTaskStore.currentTask?.status,
  (status) => {
    if (status === 'completed' || status === 'failed') {
      stopPolling();
    }
  }
);

onBeforeUnmount(stopPolling);
</script>

<style scoped lang="scss">
.actions {
  display: flex;
  gap: 12px;
  margin: 20px 0;
}

@media (max-width: 640px) {
  .actions {
    flex-direction: column;
  }
}
</style>
