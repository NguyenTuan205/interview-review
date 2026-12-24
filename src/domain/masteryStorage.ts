import {
  VALID_MASTERY_STATUSES,
  type InterviewQuestion,
  type MasteryMap,
  type MasteryStatus,
} from './types';

export const MASTERY_STORAGE_KEY = 'interview-review-mastery-v1';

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
  return map[questionId] ?? 'Chưa biết';
}

export function loadMasteryMap(): MasteryMap {
  try {
    const raw = window.localStorage.getItem(MASTERY_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    const clean: MasteryMap = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (isValidMasteryStatus(value)) {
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

export function calculateProgress(
  questions: InterviewQuestion[],
  map: MasteryMap
): ProgressStats {
  let mastered = 0;
  let reviewing = 0;
  let unknown = 0;

  for (const q of questions) {
    const status = getQuestionMastery(map, q.id);
    if (status === 'Đã nắm') {
      mastered += 1;
    } else if (status === 'Đang ôn') {
      reviewing += 1;
    } else {
      unknown += 1;
    }
  }

  const total = questions.length;
  const percent = total > 0 ? Math.round((mastered / total) * 100) : 0;

  return { mastered, reviewing, unknown, total, percent };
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

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Cấu trúc file backup không hợp lệ.' };
  }

  const record = parsed as Record<string, unknown>;
  if (
    !record.mastery ||
    typeof record.mastery !== 'object' ||
    Array.isArray(record.mastery)
  ) {
    return { ok: false, error: 'Thiếu trường "mastery" hợp lệ trong file backup.' };
  }

  const clean: MasteryMap = {};
  for (const [id, status] of Object.entries(record.mastery as Record<string, unknown>)) {
    if (!id.trim() || !isValidMasteryStatus(status)) {
      return {
        ok: false,
        error: `Trạng thái không hợp lệ tại câu "${id || 'unknown'}".`,
      };
    }
    if (status !== 'Chưa biết') {
      clean[id] = status;
    }
  }

  return { ok: true, mastery: clean };
}
