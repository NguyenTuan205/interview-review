import { describe, expect, it } from 'vitest';
import { getTrackById, getTracks, validateTracks } from './trackRegistry';
import type { Track } from './types';

describe('Track Registry & Content Dataset Integrity', () => {
  it('loads registered Track JSON datasets ordered by metadata order', () => {
    const tracks = getTracks();
    expect(tracks.length).toBeGreaterThanOrEqual(1);

    for (let i = 1; i < tracks.length; i++) {
      expect(tracks[i].order).toBeGreaterThanOrEqual(tracks[i - 1].order);
    }

    const javaTrack = getTrackById('java-core');
    expect(javaTrack).toBeDefined();
    expect(javaTrack?.title).toBe('Java Core');
    expect(javaTrack?.topics.length).toBeGreaterThanOrEqual(4);
    expect(javaTrack?.studyNotes.length).toBeGreaterThanOrEqual(4);
    expect(javaTrack?.questions.length).toBeGreaterThanOrEqual(13);

    const springTrack = getTrackById('spring-boot');
    expect(springTrack).toBeDefined();
    expect(springTrack?.title).toBe('Spring Boot');
    expect(springTrack?.topics.length).toBeGreaterThanOrEqual(4);
    expect(springTrack?.studyNotes.length).toBeGreaterThanOrEqual(4);
    expect(springTrack?.questions.length).toBeGreaterThanOrEqual(13);
  });

  it('validates all loaded Track datasets with zero schema or invariant errors', () => {
    const tracks = getTracks();
    const errors = validateTracks(tracks);
    expect(errors).toEqual([]);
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
});
