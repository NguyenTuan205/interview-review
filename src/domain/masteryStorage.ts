import {
  VALID_MASTERY_STATUSES,
  type InterviewQuestion,
  type MasteryMap,
  type MasteryStatus,
} from './types';

export const MASTERY_STORAGE_KEY = 'interview-review-mastery-v1';
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export interface ProgressStats {
  mastered: number;
  reviewing: number;
  unknown: number;
  total: number;
  percent: number;
}

export interface MasteryBackupPayload {
  version: 1;
  exportedAt: string;
  mastery: MasteryMap;
}

export type ParseBackupResult =
  | { ok: true; mastery: MasteryMap }
  | { ok: false; error: string };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isValidMasteryStatus(value: unknown): value is MasteryStatus {
  return (
    typeof value === 'string' &&
    (VALID_MASTERY_STATUSES as readonly string[]).includes(value)
  );
}

export function getQuestionMastery(
  map: MasteryMap,
  questionId: string
): MasteryStatus {
  if (!Object.hasOwn(map, questionId)) {
    return 'Chưa biết';
  }
  return map[questionId] ?? 'Chưa biết';
}

export function setQuestionMastery(
  map: MasteryMap,
  questionId: string,
  status: MasteryStatus
): MasteryMap {
  if (FORBIDDEN_KEYS.has(questionId)) {
    return map;
  }
  if (status === 'Chưa biết') {
    if (!Object.hasOwn(map, questionId)) return map;
    const next = { ...map };
    delete next[questionId];
    return next;
  }
  return { ...map, [questionId]: status };
}

export function loadMasteryMap(): MasteryMap {
  try {
    const raw = window.localStorage.getItem(MASTERY_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainObject(parsed)) {
      return {};
    }
    const clean: MasteryMap = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (
        !FORBIDDEN_KEYS.has(key) &&
        isValidMasteryStatus(value) &&
        value !== 'Chưa biết'
      ) {
        clean[key] = value;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveMasteryMap(map: MasteryMap): void {
  try {
    window.localStorage.setItem(MASTERY_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota or restricted-mode errors
  }
}

export function calculateProgressFromIds(
  questionIds: readonly string[],
  map: MasteryMap
): ProgressStats {
  let mastered = 0;
  let reviewing = 0;
  let unknown = 0;

  for (const id of questionIds) {
    const status = getQuestionMastery(map, id);
    if (status === 'Đã nắm') {
      mastered += 1;
    } else if (status === 'Đang ôn') {
      reviewing += 1;
    } else {
      unknown += 1;
    }
  }

  const total = questionIds.length;
  const percent = total > 0 ? Math.round((mastered / total) * 100) : 0;

  return { mastered, reviewing, unknown, total, percent };
}

export function calculateProgress(
  questions: readonly InterviewQuestion[],
  map: MasteryMap
): ProgressStats {
  return calculateProgressFromIds(
    questions.map((q) => q.id),
    map
  );
}

export function serializeMasteryBackup(map: MasteryMap): string {
  const payload: MasteryBackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    mastery: map,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseMasteryBackup(rawJson: string): ParseBackupResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'File JSON không hợp lệ (lỗi cú pháp).' };
  }

  if (!isPlainObject(parsed)) {
    return { ok: false, error: 'Cấu trúc file backup không hợp lệ.' };
  }

  if (parsed.version !== 1) {
    return { ok: false, error: 'Phiên bản file backup không được hỗ trợ.' };
  }

  if (!isPlainObject(parsed.mastery)) {
    return { ok: false, error: 'Thiếu trường "mastery" hợp lệ trong file backup.' };
  }

  const clean: MasteryMap = {};
  for (const [id, status] of Object.entries(parsed.mastery)) {
    if (!id.trim() || FORBIDDEN_KEYS.has(id) || !isValidMasteryStatus(status)) {
      return {
        ok: false,
        error: `Dữ liệu không hợp lệ tại câu "${id || 'unknown'}".`,
      };
    }
    if (status !== 'Chưa biết') {
      clean[id] = status;
    }
  }

  return { ok: true, mastery: clean };
}
