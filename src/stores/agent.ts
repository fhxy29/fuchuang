import { ref } from 'vue';
import { defineStore } from 'pinia';
import { careerService } from '@/services';
import type { AgentMessage, AsyncState } from '@/types/domain';

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

function messageId() {
  return Math.random().toString(36).slice(2, 8);
}

export const useAgentStore = defineStore('agent', () => {
  const sessionId = ref(`session-${messageId()}`);
  const messages = ref<AgentMessage[]>([]);
  const state = ref<AsyncState>('idle');
  const errorMessage = ref('');

  async function sendMessage(content: string) {
    const userMessage: AgentMessage = {
      id: messageId(),
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
      streamState: 'complete'
    };
    const assistantMessage: AgentMessage = {
      id: messageId(),
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
      streamState: 'streaming'
    };
    messages.value.push(userMessage, assistantMessage);
    state.value = 'loading';
    errorMessage.value = '';

    try {
      const reply = await careerService.chatWithAgent({
        sessionId: sessionId.value,
        message: content
      });
      for (const chunk of reply.content.split(/(?<=。|，|；|\s)/)) {
        assistantMessage.content += chunk;
        await wait(60);
      }
      assistantMessage.streamState = 'complete';
      state.value = 'success';
    } catch (error) {
      assistantMessage.content = '连接中断，请重试刚才的问题。';
      assistantMessage.streamState = 'error';
      state.value = 'error';
      errorMessage.value = error instanceof Error ? error.message : 'AI 回复失败';
      throw error;
    }
  }

  return {
    sessionId,
    messages,
    state,
    errorMessage,
    sendMessage
  };
});
