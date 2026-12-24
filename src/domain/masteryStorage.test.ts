import { describe, expect, it } from 'vitest';
import {
  calculateProgress,
  loadMasteryMap,
  parseMasteryBackup,
  saveMasteryMap,
  serializeMasteryBackup,
} from './masteryStorage';
import type { InterviewQuestion, MasteryMap } from './types';

const sampleQuestions: InterviewQuestion[] = [
  {
    id: 'q-1',
    topicId: 't-1',
    question: 'Q1',
    difficulty: 'Cơ bản',
    tags: [],
    quickAnswer: 'A1',
    deepDive: 'D1',
    followUps: [],
    source: { label: 'Docs', url: 'https://example.com' },
  },
  {
    id: 'q-2',
    topicId: 't-1',
    question: 'Q2',
    difficulty: 'Hay hỏi',
    tags: [],
    quickAnswer: 'A2',
    deepDive: 'D2',
    followUps: [],
    source: { label: 'Docs', url: 'https://example.com' },
  },
  {
    id: 'q-3',
    topicId: 't-2',
    question: 'Q3',
    difficulty: 'Đào sâu',
    tags: [],
    quickAnswer: 'A3',
    deepDive: 'D3',
    followUps: [],
    source: { label: 'Docs', url: 'https://example.com' },
  },
];

describe('Mastery Storage & Progress Backup', () => {
  it('persists and loads MasteryMap from localStorage cleanly', () => {
    const map: MasteryMap = { 'q-1': 'Đã nắm', 'q-2': 'Đang ôn' };
    saveMasteryMap(map);
    expect(loadMasteryMap()).toEqual(map);
  });

  it('calculates mastered, reviewing, unknown counts and percentage accurately', () => {
    const map: MasteryMap = { 'q-1': 'Đã nắm', 'q-2': 'Đang ôn' };
    const progress = calculateProgress(sampleQuestions, map);
    expect(progress).toEqual({
      mastered: 1,
      reviewing: 1,
      unknown: 1,
      total: 3,
      percent: 33,
    });
  });

  it('round-trips valid JSON backup and rejects malformed or invalid-status JSON', () => {
    const map: MasteryMap = { 'q-1': 'Đã nắm', 'q-3': 'Đang ôn' };
    const json = serializeMasteryBackup(map);
    const parsed = parseMasteryBackup(json);

    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.mastery).toEqual(map);
    }

    expect(parseMasteryBackup('{not valid json').ok).toBe(false);
    expect(parseMasteryBackup(JSON.stringify({ wrong: true })).ok).toBe(false);
    expect(
      parseMasteryBackup(JSON.stringify({ version: 99, mastery: {} })).ok
    ).toBe(false);
    expect(
      parseMasteryBackup(
        JSON.stringify({ version: 1, mastery: { constructor: 'Đã nắm' } })
      ).ok
    ).toBe(false);
    expect(
      parseMasteryBackup(JSON.stringify({ version: 1, mastery: { 'q-1': 'InvalidStatus' } })).ok
    ).toBe(false);
  });
});
