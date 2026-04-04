<template>
  <div class="fade-slide">
    <div class="page-header">
      <div>
        <h1 class="page-title">个人档案工作台</h1>
        <p class="page-subtitle">查看历史画像记录，选择上传 PDF 或手动录入履历，快速生成新的 AI 能力画像。</p>
      </div>
      <div class="status-pill">历史画像 {{ profileStore.historyTotal }}</div>
    </div>

    <div class="profile-workbench">
      <aside class="section-card history-panel">
        <div class="history-panel__head">
          <div>
            <h2 class="section-title">历史记录区</h2>
            <p class="soft-text">按生成时间管理每一份画像，点击后进入能力大屏。</p>
          </div>
          <el-button text @click="refreshHistory">刷新</el-button>
        </div>

        <div v-if="profileStore.history.length" class="history-list">
          <button
            v-for="item in profileStore.history"
            :key="item.profileId"
            type="button"
            class="history-card"
            @click="openDetail(item.profileId)"
          >
            <div class="history-card__head">
              <span class="history-card__type" :class="`history-card__type--${item.inputType.toLowerCase()}`">
                {{ item.inputType === 'FILE' ? 'PDF' : '表单' }}
              </span>
              <span class="soft-text">{{ item.createdAt }}</span>
            </div>
            <strong>{{ item.title }}</strong>
            <div class="history-card__scores">
              <span>完整度 {{ item.completeness }}</span>
              <span>竞争力 {{ item.competitiveness }}</span>
            </div>
          </button>
        </div>
        <el-empty v-else description="暂无历史记录" />

        <div class="pagination">
          <el-pagination
            v-model:current-page="profileStore.historyPage"
            background
            layout="prev, pager, next"
            :page-size="profileStore.historyLimit"
            :total="profileStore.historyTotal"
            @current-change="refreshHistory"
          />
        </div>
      </aside>

      <section class="create-panel">
        <div class="section-card create-panel__hero">
          <span class="status-pill">创建新画像</span>
          <h2>选择一种输入方式，交给系统生成新的能力画像。</h2>
          <p>无论是已有简历，还是暂时只想手动梳理经历，都可以在这里快速建立一份新的画像记录。</p>
        </div>

        <div class="create-grid">
          <button type="button" class="create-card" @click="uploadDialogVisible = true">
            <span class="create-card__icon">PDF</span>
            <strong>上传简历 PDF 智能解析</strong>
            <p>上传简历后直接调用 AI 解析接口，自动生成画像记录与能力评分。</p>
          </button>

          <button type="button" class="create-card create-card--manual" @click="router.push('/profile/manual-entry')">
            <span class="create-card__icon">表单</span>
            <strong>暂无简历？手动录入履历</strong>
            <p>通过结构化动态表单录入教育、技能、项目与自我评价，再由 AI 生成画像。</p>
          </button>
        </div>
      </section>
    </div>

    <el-dialog v-model="uploadDialogVisible" width="min(820px, calc(100vw - 32px))" class="upload-dialog">
      <template #header>
        <div class="dialog-title">上传简历 PDF 智能解析</div>
      </template>
      <FileUploadCard :file="selectedFile" @select="handleFileSelect" />
      <el-alert
        v-if="profileStore.generationErrorMessage"
        class="dialog-error"
        :title="profileStore.generationErrorMessage"
        type="error"
        :closable="false"
        show-icon
      />
      <div class="dialog-actions">
        <el-button @click="uploadDialogVisible = false">取消</el-button>
        <el-button type="primary" :disabled="!selectedFile" :loading="profileStore.generationState === 'loading'" @click="submitResume">
          上传并生成画像
        </el-button>
      </div>
    </el-dialog>

    <AiLoadingOverlay
      :visible="profileStore.generationState === 'loading'"
      title="AI 正在解析你的履历"
      message="正在抽取教育背景、技能标签、项目与实习经历，并生成 7 大维度画像数据。"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { useRouter } from 'vue-router';
import AiLoadingOverlay from './AiLoadingOverlay.vue';
import FileUploadCard from '@/modules/resume/FileUploadCard.vue';
import { useProfileStore } from '@/stores/profile';

const router = useRouter();
const profileStore = useProfileStore();
const selectedFile = ref<File | null>(null);
const uploadDialogVisible = ref(false);

async function refreshHistory() {
  await profileStore.fetchHistory(profileStore.historyPage, profileStore.historyLimit);
}

function openDetail(profileId: string) {
  router.push(`/profile/${profileId}`);
}

function handleFileSelect(file: File | null) {
  if (!file) {
    selectedFile.value = null;
    return;
  }
  if (!/\.pdf$/i.test(file.name)) {
    ElMessage.error('仅支持 PDF 简历');
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    ElMessage.error('文件大小请控制在 5MB 以内');
    return;
  }
  selectedFile.value = file;
}

async function submitResume() {
  if (!selectedFile.value) {
    return;
  }
  try {
    const result = await profileStore.createProfileFromResume(selectedFile.value);
    uploadDialogVisible.value = false;
    selectedFile.value = null;
    ElMessage.success('简历解析完成，正在进入能力大屏');
    router.push(`/profile/${result.profileId}`);
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : 'AI 简历解析失败，请稍后重试');
  }
}

onMounted(refreshHistory);
</script>

<style scoped lang="scss">
.profile-workbench {
  display: grid;
  grid-template-columns: minmax(300px, 0.92fr) minmax(0, 1.28fr);
  gap: 20px;
}

.history-panel {
  display: grid;
  grid-template-rows: auto 1fr auto;
  min-height: 620px;
}

.history-panel__head {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: flex-start;
  margin-bottom: 18px;
}

.history-list {
  display: grid;
  gap: 12px;
}

.history-card {
  padding: 18px;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: color-mix(in srgb, var(--bg-elevated) 82%, transparent 18%);
  cursor: pointer;
  text-align: left;
  color: inherit;
  display: grid;
  gap: 12px;
  transition: transform var(--transition-base), border-color var(--transition-base), box-shadow var(--transition-base);
}

.history-card:hover {
  transform: translateY(-3px);
  border-color: var(--line-strong);
  box-shadow: var(--shadow-soft);
}

.history-card__head,
.history-card__scores {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.history-card__type {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
}

.history-card__type--file {
  color: var(--primary);
  background: color-mix(in srgb, var(--primary) 16%, transparent 84%);
}

.history-card__type--manual {
  color: var(--accent);
  background: color-mix(in srgb, var(--accent) 16%, transparent 84%);
}

.history-card strong {
  color: var(--text-strong);
  font-size: 16px;
}

.history-card__scores {
  color: var(--muted);
  font-size: 13px;
}

.create-panel {
  display: grid;
  gap: 20px;
}

.create-panel__hero {
  min-height: 220px;
  align-content: start;
}

.create-panel__hero h2,
.create-panel__hero p {
  margin: 0;
}

.create-panel__hero h2 {
  margin-top: 18px;
  color: var(--text-strong);
  font-size: clamp(28px, 3vw, 36px);
  line-height: 1.18;
  letter-spacing: -0.03em;
}

.create-panel__hero p {
  margin-top: 14px;
  max-width: 720px;
  color: var(--muted);
  line-height: 1.9;
}

.create-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.create-card {
  padding: 28px;
  min-height: 260px;
  border: 1px solid var(--line);
  border-radius: 28px;
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--bg-panel-strong) 84%, transparent 16%), color-mix(in srgb, var(--bg-elevated) 94%, transparent 6%)),
    radial-gradient(circle at top right, color-mix(in srgb, var(--primary) 18%, transparent 82%), transparent 34%);
  text-align: left;
  color: inherit;
  cursor: pointer;
  display: grid;
  align-content: start;
  gap: 16px;
  transition: transform var(--transition-base), border-color var(--transition-base), box-shadow var(--transition-base);
}

.create-card--manual {
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--bg-panel-strong) 84%, transparent 16%), color-mix(in srgb, var(--bg-elevated) 94%, transparent 6%)),
    radial-gradient(circle at top right, color-mix(in srgb, var(--secondary) 18%, transparent 82%), transparent 34%);
}

.create-card:hover {
  transform: translateY(-4px);
  border-color: var(--line-strong);
  box-shadow: var(--shadow-glow);
}

.create-card__icon {
  width: 72px;
  height: 72px;
  border-radius: 22px;
  display: inline-grid;
  place-items: center;
  color: var(--text-strong);
  font-weight: 800;
  letter-spacing: 0.08em;
  background: color-mix(in srgb, var(--primary) 18%, transparent 82%);
  border: 1px solid color-mix(in srgb, var(--primary) 24%, transparent 76%);
}

.create-card strong {
  color: var(--text-strong);
  font-size: 22px;
  line-height: 1.35;
}

.create-card p {
  margin: 0;
  color: var(--muted);
  line-height: 1.8;
}

.dialog-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-strong);
}

.dialog-error {
  margin-top: 16px;
}

.dialog-actions,
.pagination {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 18px;
}

@media (max-width: 1100px) {
  .profile-workbench,
  .create-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .dialog-actions,
  .pagination {
    justify-content: center;
    flex-direction: column;
  }
}
</style>
