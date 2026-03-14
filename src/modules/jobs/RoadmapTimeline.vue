<template>
  <div class="timeline">
    <div v-for="item in items" :key="item.stage" class="timeline__item">
      <div class="timeline__stage">{{ item.stage }}</div>
      <div class="timeline__content">
        <div class="timeline__title">{{ item.title }}</div>
        <div class="soft-text">{{ item.years }}</div>
        <p>{{ item.focus }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { JobRoadmapNode } from '@/types/domain';

defineProps<{
  items: JobRoadmapNode[];
}>();
</script>

<style scoped lang="scss">
.timeline {
  display: grid;
  gap: 18px;
}

.timeline__item {
  display: grid;
  grid-template-columns: 96px 1fr;
  gap: 16px;
}

.timeline__stage {
  color: var(--primary);
  font-weight: 700;
  padding-top: 4px;
}

.timeline__content {
  padding: 18px;
  border-radius: 18px;
  background: color-mix(in srgb, var(--bg-elevated) 80%, transparent 20%);
  border: 1px solid var(--line);
  transition: transform var(--transition-base), border-color var(--transition-base), box-shadow var(--transition-base);
}

.timeline__content:hover {
  transform: translateY(-2px);
  border-color: var(--line-strong);
  box-shadow: var(--shadow-soft);
}

.timeline__title {
  font-size: 18px;
  font-weight: 700;
}

.timeline__content p {
  margin: 12px 0 0;
  line-height: 1.7;
}

@media (max-width: 640px) {
  .timeline__item {
    grid-template-columns: 1fr;
  }
}
</style>
