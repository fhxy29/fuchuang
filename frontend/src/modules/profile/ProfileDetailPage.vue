<template>
  <div class="fade-slide">
    <div class="page-header">
      <div>
        <h1 class="page-title">AI 能力大屏</h1>
        <p class="page-subtitle">围绕完整度、竞争力、7 维雷达评分和 AI 评语，快速把这一份画像看透。</p>
      </div>
      <div class="page-header__actions">
        <div class="status-pill">画像编号 {{ route.params.profileId }}</div>
        <el-button @click="router.push('/profile')">返回工作台</el-button>
      </div>
    </div>

    <template v-if="profileStore.detail">
      <div class="detail-grid">
        <div class="detail-grid__left">
          <section class="section-card">
            <h2 class="section-title">评分仪表盘</h2>
            <div class="gauge-grid">
              <div class="gauge-card">
                <span class="soft-text">完整度评分</span>
                <el-progress type="circle" :percentage="profileStore.detail.completeness" :stroke-width="10" :width="164" />
              </div>
              <div class="gauge-card">
                <span class="soft-text">竞争力评分</span>
                <el-progress type="circle" :percentage="profileStore.detail.competitiveness" :stroke-width="10" :width="164" status="success" />
              </div>
            </div>
            <div class="detail-meta">
              <span class="tag">{{ profileStore.detail.inputType === 'FILE' ? '简历解析' : '手动录入' }}</span>
              <span class="soft-text">生成时间 {{ profileStore.detail.createdAt }}</span>
            </div>
          </section>

          <section class="section-card">
            <h2 class="section-title">七维雷达图</h2>
            <ProfileRadarChart :scores="profileStore.detail.radarScores" />
          </section>
        </div>

        <section class="section-card evaluation-card">
          <div class="evaluation-card__avatar">AI</div>
          <div>
            <h2 class="section-title">AI 导师评语</h2>
            <p class="soft-text">系统会结合教育背景、经历密度与能力维度，对当前画像给出综合判断。</p>
          </div>
          <div class="evaluation-card__typing">{{ typedEvaluation }}</div>
        </section>
      </div>
    </template>

    <el-skeleton v-else :rows="10" animated />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import ProfileRadarChart from './ProfileRadarChart.vue';
import { useProfileStore } from '@/stores/profile';

const route = useRoute();
const router = useRouter();
const profileStore = useProfileStore();
const typedEvaluation = ref('');
let typeTimer: number | null = null;

async function loadDetail(profileId: string) {
  await profileStore.fetchProfileDetail(profileId);
  startTyping(profileStore.detail?.aiEvaluation ?? '');
}

function startTyping(content: string) {
  stopTyping();
  typedEvaluation.value = '';
  if (!content) {
    return;
  }
  let index = 0;
  typeTimer = window.setInterval(() => {
    index += 1;
    typedEvaluation.value = content.slice(0, index);
    if (index >= content.length) {
      stopTyping();
    }
  }, 22);
}

function stopTyping() {
  if (typeTimer) {
    window.clearInterval(typeTimer);
    typeTimer = null;
  }
}

onMounted(async () => {
  await loadDetail(String(route.params.profileId));
});

watch(
  () => route.params.profileId,
  async (profileId, previous) => {
    if (typeof profileId === 'string' && profileId !== previous) {
      await loadDetail(profileId);
    }
  }
);

onBeforeUnmount(() => {
  stopTyping();
  profileStore.clearDetail();
});
</script>

<style scoped lang="scss">
.page-header__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.detail-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(320px, 0.85fr);
  gap: 20px;
}

.detail-grid__left {
  display: grid;
  gap: 20px;
}

.gauge-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.gauge-card {
  padding: 20px;
  border-radius: 22px;
  border: 1px solid var(--line);
  background: color-mix(in srgb, var(--bg-elevated) 82%, transparent 18%);
  display: grid;
  justify-items: center;
  gap: 14px;
}

.detail-meta {
  margin-top: 16px;
  display: flex;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
}

.evaluation-card {
  display: grid;
  align-content: start;
  gap: 18px;
}

.evaluation-card__avatar {
  width: 74px;
  height: 74px;
  border-radius: 24px;
  display: grid;
  place-items: center;
  color: var(--text-strong);
  font-size: 24px;
  font-weight: 800;
  background: linear-gradient(135deg, color-mix(in srgb, var(--primary) 28%, transparent 72%), color-mix(in srgb, var(--secondary) 30%, transparent 70%));
  border: 1px solid color-mix(in srgb, var(--line-strong) 70%, transparent 30%);
}

.evaluation-card__typing {
  min-height: 320px;
  padding: 20px 22px;
  border-radius: 24px;
  border: 1px solid var(--line);
  background: linear-gradient(180deg, color-mix(in srgb, var(--bg-elevated) 80%, transparent 20%), color-mix(in srgb, var(--bg-panel-strong) 90%, transparent 10%));
  color: var(--muted-strong);
  line-height: 1.95;
  white-space: pre-wrap;
}

@media (max-width: 1100px) {
  .detail-grid,
  .gauge-grid {
    grid-template-columns: 1fr;
  }
}
</style>
