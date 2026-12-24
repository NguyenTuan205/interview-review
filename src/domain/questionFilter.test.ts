import { describe, expect, it } from 'vitest';
import {
  DEFAULT_FILTER_CRITERIA,
  filterQuestions,
  hasActiveFilters,
  normalizeSearchText,
} from './questionFilter';
import type { MasteryMap, Track } from './types';

const sampleTracks: Track[] = [
  {
    id: 'java-core',
    order: 1,
    title: 'Java Core',
    shortTitle: 'Java',
    subtitle: 'Java',
    accent: 'amber',
    topics: [
      { id: 'oop', title: 'OOP & Object' },
      { id: 'collections', title: 'Collections & HashMap' },
    ],
    studyNotes: [],
    questions: [
      {
        id: 'j-1',
        topicId: 'oop',
        question: 'Phân biệt == và .equals()?',
        difficulty: 'Hay hỏi',
        tags: ['OOP', 'Object'],
        quickAnswer: 'So sánh địa chỉ tham chiếu và nội dung',
        deepDive: 'Override equals cần đi kèm hashCode',
        followUps: [],
        source: { label: 'Baeldung', url: 'https://example.com/1' },
      },
      {
        id: 'j-2',
        topicId: 'collections',
        question: 'HashMap hoạt động thế nào?',
        difficulty: 'Đào sâu',
        tags: ['HashMap'],
        quickAnswer: 'Mảng bucket và Red-Black Tree',
        deepDive: 'Độ phức tạp trung bình O(1)',
        followUps: [],
        source: { label: 'Baeldung', url: 'https://example.com/2' },
      },
    ],
  },
  {
    id: 'python-core',
    order: 2,
    title: 'Python Core',
    shortTitle: 'Python',
    subtitle: 'Python',
    accent: 'sky',
    topics: [{ id: 'gil', title: 'Đa luồng & GIL' }],
    studyNotes: [],
    questions: [
      {
        id: 'p-1',
        topicId: 'gil',
        question: 'GIL ảnh hưởng đa luồng ra sao?',
        difficulty: 'Cơ bản',
        tags: ['Concurrency', 'GIL'],
        quickAnswer: 'Chỉ một thread chạy Python bytecode cùng lúc',
        deepDive: 'CPython dùng reference counting',
        followUps: [],
        source: { label: 'Real Python', url: 'https://example.com/3' },
      },
    ],
  },
];

describe('Question Search & Multi-Filter Engine', () => {
  it('normalizes Vietnamese diacritics, đ/Đ, and extra whitespace cleanly for search', () => {
    expect(normalizeSearchText('  Phân   biệt   Đa luồng & Địa chỉ  ')).toBe(
      'phan biet da luong & dia chi'
    );
  });

  it('searches within active Track by default and across all Tracks when scope is "all"', () => {
    const trackScoped = filterQuestions(sampleTracks, 'java-core', 'all', {}, {
      ...DEFAULT_FILTER_CRITERIA,
      query: 'da luong',
      scope: 'track',
    });
    expect(trackScoped).toHaveLength(0);

    const globalScoped = filterQuestions(sampleTracks, 'java-core', 'all', {}, {
      ...DEFAULT_FILTER_CRITERIA,
      query: 'da luong',
      scope: 'all',
    });
    expect(globalScoped).toHaveLength(1);
    expect(globalScoped[0].question.id).toBe('p-1');
    expect(globalScoped[0].trackTitle).toBe('Python Core');
    expect(globalScoped[0].topicTitle).toBe('Đa luồng & GIL');
  });

  it('combines keyword, Difficulty Tier, and unmastered/exact Mastery Status filters', () => {
    const mastery: MasteryMap = {
      'j-1': 'Đã nắm',
      'j-2': 'Đang ôn',
    };

    const unmastered = filterQuestions(sampleTracks, 'java-core', 'all', mastery, {
      ...DEFAULT_FILTER_CRITERIA,
      scope: 'all',
      mastery: 'unmastered',
    });
    // Includes both Đang ôn (j-2) and Chưa biết (p-1), excludes Đã nắm (j-1)
    expect(unmastered.map((e) => e.question.id)).toEqual(['j-2', 'p-1']);

    const combined = filterQuestions(sampleTracks, 'java-core', 'all', mastery, {
      query: 'bucket',
      scope: 'all',
      difficulty: 'Đào sâu',
      mastery: 'Đang ôn',
    });
    expect(combined.map((e) => e.question.id)).toEqual(['j-2']);
    expect(hasActiveFilters({ ...DEFAULT_FILTER_CRITERIA })).toBe(false);
    expect(hasActiveFilters({ ...DEFAULT_FILTER_CRITERIA, mastery: 'unmastered' })).toBe(true);
  });
});
