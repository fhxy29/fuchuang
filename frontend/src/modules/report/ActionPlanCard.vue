<template>
  <div class="plan-card">
    <div class="plan-card__header">
      <strong>{{ milestone.phase }}</strong>
      <span class="status-pill">{{ milestone.timeline }}</span>
    </div>
    <div class="soft-text">重点方向</div>
    <p>{{ milestone.focus }}</p>
    <div class="soft-text">阶段产出</div>
    <p>{{ milestone.deliverable }}</p>
  </div>
</template>

<script setup lang="ts">
import type { ReportMilestone } from '@/types/domain';

defineProps<{
  milestone: ReportMilestone;
}>();
</script>

<style scoped lang="scss">
.plan-card {
  position: relative;
  overflow: hidden;
  padding: 20px;
  border-radius: 20px;
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--bg-elevated) 78%, transparent 22%), color-mix(in srgb, var(--bg-panel-strong) 88%, transparent 12%));
  border: 1px solid var(--line);
  transition: transform var(--transition-base), border-color var(--transition-base), box-shadow var(--transition-base);
}

.plan-card::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(135deg, color-mix(in srgb, var(--accent) 8%, transparent 92%), transparent 40%, transparent 78%, color-mix(in srgb, white 6%, transparent 94%));
}

.plan-card:hover {
  transform: translateY(-3px);
  border-color: var(--line-strong);
  box-shadow: var(--shadow-soft);
}

.plan-card__header {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  margin-bottom: 12px;
}

.plan-card p {
  margin: 8px 0 14px;
  line-height: 1.7;
}
</style>
