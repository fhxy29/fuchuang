import { adaptJobSummary, adaptMatchResult, adaptProfile, adaptReport, adaptResumeTask, adaptRoadmap } from './adapters';
import { realService } from './http';
import { buildFallbackReport, mockService } from './mock';
import type { CareerService, ChatPayload, JobQuery, LoginPayload, RegisterPayload } from '@/types/api';
import type { CareerReport, StudentProfile } from '@/types/domain';

const service = (import.meta.env.VITE_API_MODE ?? 'mock') === 'real' ? realService : mockService;

export const careerService: CareerService = {
  async register(payload: RegisterPayload) {
    await service.register(payload);
  },
  async login(payload: LoginPayload) {
    return service.login(payload);
  },
  async logout() {
    await service.logout();
  },
  async createSession() {
    return service.createSession();
  },
  async getSessions() {
    return service.getSessions();
  },
  async getSessionMessages(sessionId: string) {
    return service.getSessionMessages(sessionId);
  },
  async deleteSession(sessionId: string) {
    return service.deleteSession(sessionId);
  },
  async uploadResume(file: File) {
    return adaptResumeTask(await service.uploadResume(file));
  },
  async getTaskStatus(taskId: string) {
    return adaptResumeTask(await service.getTaskStatus(taskId));
  },
  async getStudentProfile() {
    const profile = await service.getStudentProfile();
    return profile ? adaptProfile(profile) : null;
  },
  async updateStudentProfile(profile: StudentProfile) {
    return adaptProfile(await service.updateStudentProfile(profile));
  },
  async getJobs(query: JobQuery) {
    const response = await service.getJobs(query);
    return {
      ...response,
      list: response.list.map(adaptJobSummary)
    };
  },
  async getJobRoadmap(jobId: string) {
    return adaptRoadmap(await service.getJobRoadmap(jobId));
  },
  async analyzeMatch(jobId: string) {
    return adaptMatchResult(await service.analyzeMatch(jobId));
  },
  async polishReport(report: CareerReport) {
    return adaptReport(await service.polishReport(report));
  },
  async checkReport(report: CareerReport) {
    return service.checkReport(report);
  },
  async exportReport(report: CareerReport) {
    return service.exportReport(report);
  },
  async chatWithAgent(payload: ChatPayload) {
    return service.chatWithAgent(payload);
  }
};

export { buildFallbackReport };
