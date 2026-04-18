<template>
  <div class="bubble" :class="`bubble--${message.role}`">
    <div class="bubble__meta">
      <span>{{ message.role === 'user' ? '你' : 'AI 职业顾问' }}</span>
      <span>{{ time }}</span>
    </div>
    <div class="bubble__content">
      {{ message.content || (message.streamState === 'streaming' ? '正在生成回复...' : '') }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { AgentMessage } from '@/types/domain';

const props = defineProps<{
  message: AgentMessage;
}>();

const time = computed(() => new Date(props.message.timestamp).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }));
</script>

<style scoped lang="scss">
.bubble {
  position: relative;
  max-width: 82%;
  padding: 18px;
  border-radius: var(--radius-md);
  display: grid;
  gap: 10px;
  border: 1px solid transparent;
  transition: transform var(--transition-base), border-color var(--transition-base), box-shadow var(--transition-base);
}

.bubble--user {
  justify-self: end;
  background: linear-gradient(135deg, color-mix(in srgb, var(--primary-strong) 80%, white 20%), color-mix(in srgb, var(--secondary) 70%, transparent 30%));
  color: white;
  box-shadow: 0 20px 40px color-mix(in srgb, var(--primary-strong) 18%, transparent 82%);
}

.bubble--assistant {
  background: color-mix(in srgb, var(--bg-elevated) 84%, transparent 16%);
  border-color: var(--line);
  box-shadow: var(--shadow-soft);
}

.bubble:hover {
  transform: translateY(-2px);
}

.bubble--assistant:hover {
  border-color: var(--line-strong);
}

.bubble__meta {
  display: flex;
  justify-content: space-between;
  gap: 14px;
  font-size: 12px;
  opacity: 0.86;
}

.bubble__content {
  white-space: pre-wrap;
  line-height: 1.8;
}
</style>
