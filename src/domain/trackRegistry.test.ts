import { describe, expect, it } from 'vitest';
import {
  getTrackById,
  getTrackSummaries,
  loadAllTracks,
  loadTrackById,
  validateTracks,
} from './trackRegistry';
import type { Track } from './types';

const EXPECTED_CURATED_TRACKS = [
  { id: 'java-core', title: 'Java Core' },
  { id: 'spring-boot', title: 'Spring Boot' },
  { id: 'python-core', title: 'Python Core' },
  { id: 'django', title: 'Django' },
  { id: 'frontend-web', title: 'HTML, CSS & JS' },
  { id: 'react', title: 'React' },
  { id: 'backend-fundamentals', title: 'Backend Fundamentals' },
  { id: 'database-sql', title: 'Database & SQL' },
];

const MIN_TOPICS_PER_TRACK = 4;
const MIN_NOTES_PER_TRACK = 10;
const MIN_QUESTIONS_PER_TRACK = 30;

describe('Track Registry & Content Dataset Integrity', () => {
  it('exposes lightweight Track summaries matching lazy-loaded JSON datasets ordered by metadata order', async () => {
    const summaries = getTrackSummaries();
    const tracks = await loadAllTracks();

    expect(summaries.length).toBe(tracks.length);
    expect(tracks.length).toBeGreaterThanOrEqual(EXPECTED_CURATED_TRACKS.length);

    for (let i = 1; i < tracks.length; i++) {
      expect(tracks[i].order).toBeGreaterThanOrEqual(tracks[i - 1].order);
    }

    for (const expected of EXPECTED_CURATED_TRACKS) {
      const track = getTrackById(expected.id, tracks);
      const summary = summaries.find((s) => s.id === expected.id);
      expect(track).toBeDefined();
      expect(summary).toBeDefined();
      expect(track?.title).toBe(expected.title);
      expect(summary?.noteCount).toBe(track?.studyNotes.length);
      expect(summary?.questionIds).toEqual(track?.questions.map((q) => q.id));
      expect(track?.topics.length).toBeGreaterThanOrEqual(MIN_TOPICS_PER_TRACK);
      expect(track?.studyNotes.length).toBeGreaterThanOrEqual(MIN_NOTES_PER_TRACK);
      expect(track?.questions.length).toBeGreaterThanOrEqual(MIN_QUESTIONS_PER_TRACK);
    }

    // Verify per-Track lazy loader returns cached instance on subsequent calls
    const firstLoad = await loadTrackById('java-core');
    const cachedLoad = await loadTrackById('java-core');
    expect(firstLoad).toBeDefined();
    expect(cachedLoad).toBe(firstLoad);
  });

  it('validates all loaded Track datasets with zero schema or invariant errors', async () => {
    const tracks = await loadAllTracks();
    const errors = validateTracks(tracks);
    expect(errors).toEqual([]);

    for (const track of tracks) {
      for (const note of track.studyNotes) {
        if (note.codeSnippet?.title) {
          expect(note.codeSnippet.title).not.toContain('`');
        }
        for (const section of note.sections ?? []) {
          if (section.codeSnippet?.title) {
            expect(section.codeSnippet.title).not.toContain('`');
          }
        }
      }
      for (const q of track.questions) {
        if (q.codeSnippet?.title) {
          expect(q.codeSnippet.title).not.toContain('`');
        }
      }
    }
  });

  it('detects duplicate question IDs, invalid difficulty tiers, invalid topicId, and invalid source URLs', () => {
    const brokenTrack = {
      id: 'broken-track',
      order: 99,
      title: 'Broken',
      shortTitle: 'Broken',
      subtitle: 'Test invalid track',
      accent: 'indigo',
      topics: [{ id: 'topic-a', title: 'Topic A' }],
      studyNotes: [
        {
          id: 'note-bad-topic',
          topicId: 'missing-topic',
          title: 'Bad Note',
          summary: 'Summary',
          keyPoints: ['Point'],
          pitfalls: [],
        },
      ],
      questions: [
        {
          id: 'dup-1',
          topicId: 'topic-a',
          question: 'Question 1',
          difficulty: 'Cơ bản',
          tags: ['test'],
          quickAnswer: 'Short answer',
          deepDive: 'Detailed answer',
          followUps: ['Follow up 1'],
          source: { label: 'Docs', url: 'https://example.com' },
        },
        {
          id: 'dup-1',
          topicId: 'non-existent-topic',
          question: 'Question 2',
          difficulty: 'InvalidTier' as unknown as 'Cơ bản',
          tags: [],
          quickAnswer: '',
          deepDive: 'Detailed answer',
          followUps: [],
          source: { label: 'Bad', url: 'not-a-url' },
        },
      ],
    } as unknown as Track;

    const errors = validateTracks([brokenTrack]);
    expect(errors.some((e) => e.includes('Duplicate question id'))).toBe(true);
    expect(errors.some((e) => e.includes('Invalid difficulty tier'))).toBe(true);
    expect(errors.some((e) => e.includes('Missing quickAnswer'))).toBe(true);
    expect(errors.some((e) => e.includes('Invalid source URL'))).toBe(true);
    expect(errors.some((e) => e.includes('unknown topicId "missing-topic"'))).toBe(true);
    expect(errors.some((e) => e.includes('unknown topicId "non-existent-topic"'))).toBe(true);
  });

  it('reports errors without crashing when a Track JSON omits required arrays or has invalid metadata', () => {
    const malformed = {
      id: 'malformed-track',
      order: 'not-a-number',
      title: 'Malformed',
      shortTitle: 'Bad',
      subtitle: 'Missing arrays',
      accent: 'neon',
    } as unknown as Track;

    const errors = validateTracks([malformed]);
    expect(errors.some((e) => e.includes('missing valid numeric order'))).toBe(true);
    expect(errors.some((e) => e.includes('invalid accent'))).toBe(true);
    expect(errors.some((e) => e.includes('missing topics array'))).toBe(true);
    expect(errors.some((e) => e.includes('missing studyNotes array'))).toBe(true);
    expect(errors.some((e) => e.includes('missing questions array'))).toBe(true);
  });

  it('rejects duplicate topic IDs, missing topic titles, and reserved "all" topic ID', () => {
    const badTopicsTrack = {
      id: 'bad-topics',
      order: 50,
      title: 'Bad Topics',
      shortTitle: 'Bad',
      subtitle: 'Test',
      accent: 'sky',
      topics: [
        { id: 'all', title: 'Reserved' },
        { id: 'dup-t', title: 'First' },
        { id: 'dup-t', title: '' },
      ],
      studyNotes: [],
      questions: [],
    } as unknown as Track;

    const errors = validateTracks([badTopicsTrack]);
    expect(errors.some((e) => e.includes('reserved id "all"'))).toBe(true);
    expect(errors.some((e) => e.includes('Duplicate topic id: dup-t'))).toBe(true);
    expect(errors.some((e) => e.includes('missing title'))).toBe(true);
  });

  it('validates optional StudyNote sections and rejects malformed or empty section entries', () => {
    const validWithSections = {
      id: 'valid-sections',
      order: 60,
      title: 'Valid Sections',
      shortTitle: 'Valid',
      subtitle: 'Test valid sections',
      accent: 'emerald',
      topics: [{ id: 'oop', title: 'OOP' }],
      studyNotes: [
        {
          id: 'note-with-sections',
          topicId: 'oop',
          title: '4 tính chất OOP',
          summary: 'Tổng quan về OOP.',
          sections: [
            {
              heading: '1. Encapsulation (Đóng gói)',
              content: 'Ẩn dữ liệu bên trong class bằng `private` và truy cập qua getter/setter.',
              codeSnippet: {
                language: 'java',
                title: 'Encapsulation example',
                code: 'private int balance;',
              },
            },
          ],
          keyPoints: ['Đóng gói bảo vệ invariant'],
          pitfalls: ['Không expose mutable list trực tiếp'],
        },
      ],
      questions: [],
    } as Track;

    expect(validateTracks([validWithSections])).toEqual([]);

    const invalidSections = {
      ...validWithSections,
      id: 'invalid-sections',
      studyNotes: [
        {
          id: 'note-bad-sections-type',
          topicId: 'oop',
          title: 'Bad type',
          summary: 'Summary',
          sections: 'not-an-array',
          keyPoints: [],
          pitfalls: [],
        },
        {
          id: 'note-empty-section',
          topicId: 'oop',
          title: 'Empty fields',
          summary: 'Summary',
          sections: [{ heading: '   ', content: 'Missing heading' }, { heading: 'OK', content: '' }],
          keyPoints: [],
          pitfalls: [],
        },
      ],
    } as unknown as Track;

    const errors = validateTracks([invalidSections]);
    expect(errors.some((e) => e.includes('invalid sections (expected array)'))).toBe(true);
    expect(errors.some((e) => e.includes('section[0]') && e.includes('missing heading or content'))).toBe(true);
    expect(errors.some((e) => e.includes('section[1]') && e.includes('missing heading or content'))).toBe(true);
  });
});
