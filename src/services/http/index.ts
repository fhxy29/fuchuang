import client from './client';
import type {
  CareerService,
  ChatPayload,
  JobQuery,
  LoginPayload,
  RegisterPayload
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
  async chatWithAgent(payload: ChatPayload) {
    const { data } = await client.post('/agent/chat', payload);
    return data;
  }
};
