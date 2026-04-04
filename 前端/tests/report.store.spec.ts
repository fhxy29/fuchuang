import { createPinia, setActivePinia } from 'pinia';

vi.mock('@/services', () => ({
  buildFallbackReport: vi.fn(() => ({
    title: 'fallback',
    targetJob: '数据分析师',
    summary: 'summary',
    industryTrend: 'trend',
    matchConclusion: 'conclusion',
    growthPath: ['岗位', '高级岗位'],
    milestones: [],
    evaluationMetrics: []
  })),
  careerService: {
    polishReport: vi.fn(async (draft) => ({ ...draft, summary: `${draft.summary} polished` })),
    checkReport: vi.fn(async () => ['缺少阶段行动计划']),
    exportReport: vi.fn(async () => ({
      filename: 'career-report.txt',
      content: new Blob(['ok'], { type: 'text/plain' })
    }))
  }
}));

import { useReportStore } from '@/stores/report';

describe('report store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    window.localStorage.clear();
  });

  it('tracks dirty and persisted states', () => {
    const store = useReportStore();
    store.ensureDraft();

    expect(store.dirty).toBe(false);

    store.replaceDraft({
      ...store.draft!,
      summary: 'changed'
    });

    expect(store.dirty).toBe(true);

    store.markPersisted();
    expect(store.dirty).toBe(false);
    expect(window.localStorage.getItem('career-report-draft')).toContain('changed');
  });
});
