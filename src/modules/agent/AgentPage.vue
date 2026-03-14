<template>
  <div class="fade-slide">
    <div class="page-header">
      <div>
        <h1 class="page-title">AI 职业咨询</h1>
        <p class="page-subtitle">模拟 SSE 流式问答体验，支持连续追问职业方向、技能提升、求职材料优化等问题。</p>
      </div>
      <div class="status-pill">{{ agentStore.state === 'loading' ? '正在流式回复' : '会话在线' }}</div>
    </div>

    <div class="agent-layout">
      <section class="section-card chat-panel">
        <div class="chat-panel__status">
          <span class="chat-panel__pulse"></span>
          <span>{{ agentStore.state === 'loading' ? 'AI 正在整理回复' : '会话保持在线' }}</span>
        </div>
        <div v-if="agentStore.messages.length" class="chat-list">
          <ChatBubble v-for="message in agentStore.messages" :key="message.id" :message="message" />
        </div>
        <el-empty v-else description="还没有会话消息，先向 AI 职业顾问提一个问题。" />
      </section>

      <section class="section-card">
        <h2 class="section-title">发起咨询</h2>
        <el-input v-model="draft" type="textarea" :rows="6" placeholder="例如：我适合做数据分析师还是 AI 产品经理？接下来三个月应该如何准备？" />
        <div class="actions">
          <el-button type="primary" :loading="agentStore.state === 'loading'" @click="handleSend">发送问题</el-button>
          <el-button v-if="lastUserMessage" @click="draft = lastUserMessage">重发上一条问题</el-button>
        </div>
        <el-alert v-if="agentStore.errorMessage" :title="agentStore.errorMessage" type="error" :closable="false" />
        <div class="section-title tips-title">推荐问题</div>
        <div class="tag-list">
          <span v-for="item in tips" :key="item" class="tag selectable" @click="draft = item">{{ item }}</span>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import ChatBubble from './ChatBubble.vue';
import { useAgentStore } from '@/stores/agent';

const agentStore = useAgentStore();
const draft = ref('');

const tips = [
  '我适合做数据分析师还是 AI 产品经理？',
  '如果目标是前端开发工程师，三个月准备计划怎么排？',
  '职业规划报告里最该补充哪些内容？'
];

const lastUserMessage = computed(() => [...agentStore.messages].reverse().find((item) => item.role === 'user')?.content ?? '');

async function handleSend() {
  if (!draft.value.trim()) {
    return;
  }
  const question = draft.value.trim();
  draft.value = '';
  await agentStore.sendMessage(question);
}
</script>

<style scoped lang="scss">
.agent-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(320px, 0.9fr);
  gap: 20px;
}

.chat-panel {
  min-height: 68vh;
}

.chat-panel__status {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
  padding: 8px 12px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--bg-elevated) 72%, transparent 28%);
  border: 1px solid var(--line-soft);
  color: var(--muted-strong);
  font-size: 13px;
}

.chat-panel__pulse {
  width: 10px;
  height: 10px;
  border-radius: 999px;
  background: linear-gradient(135deg, var(--accent), var(--primary));
  box-shadow: 0 0 0 0 color-mix(in srgb, var(--accent) 30%, transparent 70%);
  animation: pulse-ring 2.4s infinite;
}

.chat-list {
  display: grid;
  gap: 14px;
}

.actions {
  display: flex;
  gap: 12px;
  margin: 16px 0;
  flex-wrap: wrap;
}

.tips-title {
  margin-top: 18px;
}

.selectable {
  cursor: pointer;
}

@keyframes pulse-ring {
  0% {
    box-shadow: 0 0 0 0 color-mix(in srgb, var(--accent) 32%, transparent 68%);
  }

  70% {
    box-shadow: 0 0 0 12px color-mix(in srgb, var(--accent) 0%, transparent 100%);
  }

  100% {
    box-shadow: 0 0 0 0 color-mix(in srgb, var(--accent) 0%, transparent 100%);
  }
}

@media (max-width: 1024px) {
  .agent-layout {
    grid-template-columns: 1fr;
  }
}
</style>
