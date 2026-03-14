<template>
  <div class="fade-slide">
    <div class="page-header">
      <div>
        <h1 class="page-title">岗位探索</h1>
        <p class="page-subtitle">浏览岗位要求、搜索目标方向，并进入职业发展路径页查看晋升路径和换岗路径。</p>
      </div>
      <div class="status-pill">岗位数据样本 {{ jobsStore.total }}</div>
    </div>

    <section class="section-card">
      <div class="toolbar">
        <el-input v-model="jobsStore.keyword" placeholder="搜索岗位、行业、企业或描述" @keyup.enter="jobsStore.page = 1; fetchJobs()" />
        <el-button type="primary" @click="jobsStore.page = 1; fetchJobs()">搜索</el-button>
      </div>
    </section>

    <div v-if="jobsStore.list.length" class="job-grid">
      <article v-for="job in jobsStore.list" :key="job.id" class="job-card fade-slide">
        <div class="job-card__head">
          <div>
            <h3>{{ job.title }}</h3>
            <div class="soft-text">{{ job.companyName }} · {{ job.city }}</div>
          </div>
          <strong>{{ job.salary }}</strong>
        </div>
        <p>{{ job.summary }}</p>
        <div class="tag-list">
          <span v-for="tag in job.requirementTags" :key="tag" class="tag">{{ tag }}</span>
        </div>
        <div class="job-card__meta">
          <span>{{ job.industry }}</span>
          <span>{{ job.education }}</span>
          <span>{{ job.experience }}</span>
        </div>
        <div class="job-card__actions">
          <el-button @click="router.push(`/jobs/${job.id}/roadmap`)">查看路径</el-button>
          <el-button type="primary" @click="router.push({ path: '/match', query: { jobId: job.id } })">进行匹配</el-button>
        </div>
      </article>
    </div>
    <el-empty v-else description="没有找到符合条件的岗位" />

    <div class="pagination">
      <el-pagination v-model:current-page="jobsStore.page" v-model:page-size="jobsStore.pageSize" background layout="prev, pager, next" :total="jobsStore.total" @current-change="fetchJobs" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useJobsStore } from '@/stores/jobs';

const router = useRouter();
const jobsStore = useJobsStore();

async function fetchJobs() {
  await jobsStore.fetchJobs();
}

onMounted(fetchJobs);
</script>

<style scoped lang="scss">
.toolbar {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 12px;
}

.job-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 18px;
  margin-top: 20px;
}

.job-card {
  position: relative;
  overflow: hidden;
  padding: 24px;
  border-radius: 24px;
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--bg-elevated) 76%, transparent 24%), color-mix(in srgb, var(--bg-panel-strong) 88%, transparent 12%)),
    radial-gradient(circle at top right, color-mix(in srgb, var(--secondary) 12%, transparent 88%), transparent 40%);
  border: 1px solid var(--line);
  display: grid;
  gap: 16px;
  transition: transform var(--transition-base), border-color var(--transition-base), box-shadow var(--transition-base);
}

.job-card::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(140deg, color-mix(in srgb, white 5%, transparent 95%), transparent 34%, transparent 74%, color-mix(in srgb, var(--primary) 7%, transparent 93%));
  pointer-events: none;
}

.job-card:hover {
  transform: translateY(-4px);
  border-color: var(--line-strong);
  box-shadow: var(--shadow-glow);
}

.job-card__head,
.job-card__actions,
.job-card__meta {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.job-card h3,
.job-card p {
  margin: 0;
}

.job-card h3 {
  color: var(--text-strong);
  font-size: 22px;
  letter-spacing: -0.02em;
}

.job-card p {
  color: var(--muted);
  line-height: 1.8;
}

.job-card__meta {
  color: var(--muted);
  font-size: 13px;
}

.pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

@media (max-width: 640px) {
  .toolbar {
    grid-template-columns: 1fr;
  }
}
</style>
