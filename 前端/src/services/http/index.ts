import client from './client';
import type {
  CareerService,
  ChatPayload,
  CreateSessionResponse,
  JobQuery,
  LoginPayload,
  RegisterPayload,
  SessionInfo,
  SessionMessage
} from '@/types/api';
import type { CareerReport } from '@/types/domain';

function buildExportBlob(report: CareerReport) {
  return new Blob([JSON.stringify(report, null, 2)], {
    type: 'application/json;charset=utf-8'
  });
}

export const realService: CareerService = {
  async register(payload: RegisterPayload) {
    await client.post('/auth/register', payload);
  },
  async login(payload: LoginPayload) {
    const { data } = await client.post('/auth/login', payload);
    return data;
  },
  async logout() {
    await client.post('/auth/logout');
  },
  async createSession(): Promise<CreateSessionResponse> {
    const { data } = await client.post('/agent/session');
    return data;
  },
  async getSessions(): Promise<SessionInfo[]> {
    const { data } = await client.get('/agent/sessions');
    return data.sessions;
  },
  async getSessionMessages(sessionId: string): Promise<SessionMessage[]> {
    const { data } = await client.get(`/agent/sessions/${sessionId}/messages`);
    return data.messages;
  },
  async deleteSession(sessionId: string): Promise<void> {
    await client.delete(`/agent/sessions/${sessionId}`);
  },
  async uploadResume(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await client.post('/resume/upload', formData);
    return data;
  },
  async getTaskStatus(taskId: string) {
    const { data } = await client.get(`/tasks/${taskId}`);
    return data;
  },
  async getStudentProfile() {
    const { data } = await client.get('/student/profile');
    return data;
  },
  async updateStudentProfile(profile) {
    const { data } = await client.put('/student/profile', profile);
    return data;
  },
  async getJobs(query: JobQuery) {
    const { data } = await client.get('/jobs', { params: query });
    return data;
  },
  async getJobRoadmap(jobId: string) {
    const { data } = await client.get(`/jobs/${jobId}/roadmap`);
    return data;
  },
  async analyzeMatch(jobId: string) {
    const { data } = await client.post('/match/analyze', { jobId });
    return data;
  },
  async polishReport(report) {
    const { data } = await client.post('/report/polish', report);
    return data;
  },
  async checkReport(report) {
    const { data } = await client.post('/report/check', report);
    return data.missingItems ?? data;
  },
  async exportReport(report) {
    const response = await client.get('/report/export', {
      params: { format: 'pdf' },
      responseType: 'blob'
    });
    return {
      filename: 'career-report.pdf',
      content: response.data ?? buildExportBlob(report)
    };
  },
  async chatWithAgent(payload: ChatPayload): Promise<AsyncIterable<string>> {
    const token = window.localStorage.getItem('career-token');
    const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

    const response = await fetch(`${baseURL}/agent/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: JSON.stringify({
        session_id: payload.sessionId,
        message: payload.message
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('No response body');
    }

    const decoder = new TextDecoder('utf-8');

    async function* readStream(): AsyncGenerator<string, void, unknown> {
      let result = await reader.read();
      let buffer = '';

      while (!result.done) {
        const chunk = decoder.decode(result.value, { stream: true });
        buffer += chunk;

        // Process complete lines
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith('data: ')) {
            const data = trimmed.slice(6).trim();
            if (data === '[DONE]') {
              return;
            }
            if (data) {
              yield data;
            }
          }
        }

        result = await reader.read();
      }

      // Process remaining buffer after stream ends
      if (buffer.trim()) {
        const trimmed = buffer.trim();
        if (trimmed.startsWith('data: ')) {
          const data = trimmed.slice(6).trim();
          if (data && data !== '[DONE]') {
            yield data;
          }
        }
      }
    }

    return { [Symbol.asyncIterator]: readStream };
  }
};
