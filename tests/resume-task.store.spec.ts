import { createPinia, setActivePinia } from 'pinia';

const { getTaskStatus, uploadResume } = vi.hoisted(() => ({
  uploadResume: vi.fn(async () => ({ taskId: 'task-1', status: 'pending', progress: 10 })),
  getTaskStatus: vi
    .fn()
    .mockResolvedValueOnce({ taskId: 'task-1', status: 'pending', progress: 15 })
    .mockResolvedValueOnce({ taskId: 'task-1', status: 'processing', progress: 70 })
    .mockResolvedValueOnce({ taskId: 'task-1', status: 'completed', progress: 100 })
}));

vi.mock('@/services', () => ({
  careerService: {
    uploadResume,
    getTaskStatus
  }
}));

import { useResumeTaskStore } from '@/stores/resumeTask';

describe('resumeTask store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    getTaskStatus.mockClear();
  });

  it('walks through polling statuses', async () => {
    const store = useResumeTaskStore();
    const file = new File(['resume'], 'resume.pdf', { type: 'application/pdf' });

    await store.uploadResume(file);
    expect(store.currentTask?.status).toBe('pending');

    await store.refreshTaskStatus();
    expect(store.currentTask?.status).toBe('pending');

    await store.refreshTaskStatus();
    expect(store.currentTask?.status).toBe('processing');

    await store.refreshTaskStatus();
    expect(store.currentTask?.status).toBe('completed');
  });
});
