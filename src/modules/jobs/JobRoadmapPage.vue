<template>
  <div class="fade-slide">
    <div class="page-header">
      <div>
        <h1 class="page-title">{{ roadmap?.title ?? '职业发展路径' }}</h1>
        <p class="page-subtitle">{{ roadmap?.overview ?? '正在加载岗位发展路径和能力要求...' }}</p>
      </div>
      <el-button @click="router.push('/jobs')">返回岗位列表</el-button>
    </div>

    <template v-if="roadmap">
      <div class="two-column">
        <section class="section-card">
          <h2 class="section-title">垂直岗位图谱</h2>
          <RoadmapTimeline :items="roadmap.verticalPath" />
        </section>
        <section class="section-card">
          <h2 class="section-title">岗位要求画像</h2>
          <div class="tag-list">
            <span v-for="tag in roadmap.requirementTags" :key="tag" class="tag">{{ tag }}</span>
          </div>

          <h2 class="section-title switch-title">换岗路径建议</h2>
          <div class="switch-grid">
            <article v-for="item in roadmap.switchPaths" :key="item.title" class="switch-card">
              <strong>{{ item.title }}</strong>
              <p>{{ item.reason }}</p>
            </article>
          </div>
        </section>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import RoadmapTimeline from './RoadmapTimeline.vue';
import { useJobsStore } from '@/stores/jobs';

const route = useRoute();
const router = useRouter();
const jobsStore = useJobsStore();

const roadmap = computed(() => jobsStore.roadmap);

onMounted(async () => {
  await jobsStore.fetchRoadmap(String(route.params.jobId));
});
</script>

<style scoped lang="scss">
.switch-title {
  margin-top: 24px;
}

.switch-grid {
  display: grid;
  gap: 14px;
}

.switch-card {
  padding: 18px;
  border-radius: 18px;
  background: color-mix(in srgb, var(--bg-elevated) 78%, transparent 22%);
  border: 1px solid var(--line);
  transition: transform var(--transition-base), border-color var(--transition-base), box-shadow var(--transition-base);
}

.switch-card:hover {
  transform: translateY(-3px);
  border-color: var(--line-strong);
  box-shadow: var(--shadow-soft);
}

.switch-card p {
  margin: 10px 0 0;
  color: var(--muted);
  line-height: 1.8;
}
</style>
