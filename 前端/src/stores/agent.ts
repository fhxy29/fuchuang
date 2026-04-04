import { ref, shallowRef } from 'vue';
import { defineStore } from 'pinia';
import { careerService } from '@/services';
import type { AgentMessage, AsyncState } from '@/types/domain';
import type { SessionInfo } from '@/types/api';

function messageId() {
  return Math.random().toString(36).slice(2, 8);
}

export const useAgentStore = defineStore('agent', () => {
  const sessions = ref<SessionInfo[]>([]);
  const sessionId = ref<string>('');
  const messages = ref<AgentMessage[]>([]);
  const state = ref<AsyncState>('idle');
  const errorMessage = ref('');

  async function loadSessions() {
    errorMessage.value = '';
    try {
      sessions.value = await careerService.getSessions();
    } catch (e) {
      console.error('无法加载对话列表，请检查后端服务是否启动:', e);
      errorMessage.value = '无法连接服务器，请确保后端服务已启动';
    }
  }

  async function createSession() {
    try {
      const response = await careerService.createSession();
      sessionId.value = response.sessionId;
      messages.value = [];
      await loadSessions();
    } catch (e) {
      errorMessage.value = '无法创建新对话，请检查后端服务是否启动';
      console.error('创建会话失败:', e);
    }
  }

  async function switchSession(id: string) {
    sessionId.value = id;
    state.value = 'loading';
    errorMessage.value = '';

    try {
      const dbMessages = await careerService.getSessionMessages(id);
      messages.value = dbMessages.map((m, idx) => ({
        id: `${m.id}-${idx}`,
        role: m.role as 'user' | 'assistant',
        content: m.content,
        timestamp: m.created_at,
        streamState: 'complete' as const
      }));
    } catch (e) {
      messages.value = [];
      errorMessage.value = '无法加载聊天记录，请检查后端服务';
    }
    state.value = 'idle';
  }

  async function deleteSession(id: string) {
    try {
      await careerService.deleteSession(id);
      if (sessionId.value === id) {
        sessionId.value = '';
        messages.value = [];
      }
      await loadSessions();
    } catch (e) {
      errorMessage.value = '删除会话失败';
    }
  }

  async function sendMessage(content: string) {
    if (!sessionId.value) {
      await createSession();
    }

    const userMessage: AgentMessage = {
      id: messageId(),
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
      streamState: 'complete'
    };

    const assistantMessageRef = shallowRef<AgentMessage>({
      id: messageId(),
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
      streamState: 'streaming'
    });

    messages.value = [...messages.value, userMessage, assistantMessageRef.value];
    state.value = 'loading';
    errorMessage.value = '';

    try {
      const stream = await careerService.chatWithAgent({
        sessionId: sessionId.value,
        message: content
      });

      let fullContent = '';
      for await (const chunk of stream) {
        fullContent += chunk;
        const updatedMessage: AgentMessage = {
          ...assistantMessageRef.value,
          content: fullContent
        };
        const idx = messages.value.findIndex(m => m.id === assistantMessageRef.value.id);
        if (idx !== -1) {
          const newMessages = [...messages.value];
          newMessages[idx] = updatedMessage;
          messages.value = newMessages;
        }
      }

      // Mark as complete
      const completeMessage: AgentMessage = {
        ...assistantMessageRef.value,
        content: fullContent,
        streamState: 'complete'
      };
      const idx = messages.value.findIndex(m => m.id === assistantMessageRef.value.id);
      if (idx !== -1) {
        const newMessages = [...messages.value];
        newMessages[idx] = completeMessage;
        messages.value = newMessages;
      }
      state.value = 'success';

      // Reload sessions to get updated title
      await loadSessions();
    } catch (error) {
      const errorMsg: AgentMessage = {
        ...assistantMessageRef.value,
        content: '连接中断，请重试刚才的问题。',
        streamState: 'error'
      };
      const idx = messages.value.findIndex(m => m.id === assistantMessageRef.value.id);
      if (idx !== -1) {
        const newMessages = [...messages.value];
        newMessages[idx] = errorMsg;
        messages.value = newMessages;
      }
      state.value = 'error';
      errorMessage.value = error instanceof Error ? error.message : '无法连接服务器，请检查后端服务是否启动';
      throw error;
    }
  }

  return {
    sessions,
    sessionId,
    messages,
    state,
    errorMessage,
    loadSessions,
    createSession,
    switchSession,
    deleteSession,
    sendMessage
  };
});
