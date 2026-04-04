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
      <!-- 左侧会话列表 -->
      <aside class="section-card session-sidebar">
        <div class="session-sidebar__header">
          <h3>历史会话</h3>
          <el-button size="small" @click="handleNewSession">新建</el-button>
        </div>
        <div class="session-list">
          <div
            v-for="session in agentStore.sessions"
            :key="session.id"
            class="session-item"
            :class="{ 'session-item--active': session.id === agentStore.sessionId }"
            @click="handleSwitchSession(session.id)"
          >
            <span class="session-item__title">{{ session.title || '新对话' }}</span>
            <span class="session-item__time">{{ formatTime(session.updated_at) }}</span>
            <el-icon class="session-item__delete" @click.stop="handleDeleteSession(session.id)"><Delete /></el-icon>
          </div>
          <el-empty v-if="!agentStore.sessions.length" description="暂无会话" />
        </div>
      </aside>

      <!-- 中间聊天区域 -->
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

      <!-- 右侧输入区域 -->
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
import { computed, ref, onMounted } from 'vue';
import { Delete } from '@element-plus/icons-vue';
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

function formatTime(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return '今天';
  if (days === 1) return '昨天';
  if (days < 7) return `${days}天前`;
  return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
}

async function handleNewSession() {
  await agentStore.createSession();
}

async function handleSwitchSession(id: string) {
  await agentStore.switchSession(id);
}

async function handleDeleteSession(id: string) {
  await agentStore.deleteSession(id);
}

async function handleSend() {
  if (!draft.value.trim()) {
    return;
  }
  const question = draft.value.trim();
  draft.value = '';
  await agentStore.sendMessage(question);
}

onMounted(async () => {
  await agentStore.loadSessions();
});
</script>

<style scoped lang="scss">
.agent-layout {
  display: grid;
  grid-template-columns: 200px minmax(0, 1.4fr) minmax(320px, 0.9fr);
  gap: 20px;
}

.session-sidebar {
  display: flex;
  flex-direction: column;
  max-height: 68vh;
  overflow: hidden;
}

.session-sidebar__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;

  h3 {
    font-size: 14px;
    margin: 0;
  }
}

.session-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.session-item {
  display: flex;
  flex-direction: column;
  padding: 10px 12px;
  border-radius: 8px;
  cursor: pointer;
  position: relative;
  transition: background 0.2s;
  border: 1px solid transparent;

  &:hover {
    background: var(--bg-elevated);

    .session-item__delete {
      opacity: 1;
    }
  }

  &--active {
    background: var(--bg-elevated);
    border-color: var(--primary);
  }

  &__title {
    font-size: 13px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    margin-bottom: 4px;
  }

  &__time {
    font-size: 11px;
    color: var(--muted);
  }

  &__delete {
    position: absolute;
    right: 8px;
    top: 50%;
    transform: translateY(-50%);
    opacity: 0;
    transition: opacity 0.2s;
    font-size: 14px;
    color: var(--muted);

    &:hover {
      color: var(--danger);
    }
  }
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

  .session-sidebar {
    display: none;
  }
}
</style>
