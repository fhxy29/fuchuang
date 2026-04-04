import { adaptJobGraph, adaptJobPosting, adaptJobProfile, adaptJobSummary, adaptManualProfileEntry, adaptMatchResult, adaptProfileDetail, adaptProfileHistoryItem, adaptReport } from './adapters';
import { realService } from './http';
import { buildFallbackReport, mockService } from './mock';
import type { CareerService, ChatPayload, JobPostingQuery, JobQuery, LoginPayload, ProfileHistoryQuery, RegisterPayload } from '@/types/api';
import type { CareerReport, ManualProfileEntry } from '@/types/domain';

const service = (import.meta.env.VITE_API_MODE ?? 'mock') === 'real' ? realService : mockService;

export const careerService: CareerService = {
  async register(payload: RegisterPayload) {
    return service.register(payload);
  },
  async login(payload: LoginPayload) {
    return service.login(payload);
  },
  async logout() {
    await service.logout();
  },
  async getProfileHistory(query: ProfileHistoryQuery) {
    const response = await service.getProfileHistory(query);
    return {
      ...response,
      list: response.list.map(adaptProfileHistoryItem)
    };
  },
  async createManualProfile(payload: ManualProfileEntry) {
    return service.createManualProfile(adaptManualProfileEntry(payload));
  },
  async createResumeProfile(file: File) {
    return service.createResumeProfile(file);
  },
  async getProfileDetail(profileId: string) {
    return adaptProfileDetail(await service.getProfileDetail(profileId));
  },
  async getJobs(query: JobQuery) {
    const response = await service.getJobs(query);
    return {
      ...response,
      list: response.list.map(adaptJobSummary)
    };
  },
  async getJobProfile(categoryId: string) {
    return adaptJobProfile(await service.getJobProfile(categoryId));
  },
  async getJobGraph(categoryId: string) {
    return adaptJobGraph(await service.getJobGraph(categoryId));
  },
  async getJobPostings(query: JobPostingQuery) {
    const response = await service.getJobPostings(query);
    return {
      ...response,
      list: response.list.map(adaptJobPosting)
    };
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
