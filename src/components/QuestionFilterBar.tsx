import { Globe, Layers, RotateCcw, Search, X } from 'lucide-react';
import {
  hasActiveFilters,
  type MasteryFilterValue,
  type QuestionFilterCriteria,
} from '../domain/questionFilter';
import { VALID_DIFFICULTY_TIERS, type DifficultyTier } from '../domain/types';

const MASTERY_FILTER_OPTIONS: { value: MasteryFilterValue; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'unmastered', label: 'Chưa thuộc' },
  { value: 'Chưa biết', label: 'Chưa biết' },
  { value: 'Đang ôn', label: 'Đang ôn' },
  { value: 'Đã nắm', label: 'Đã nắm' },
];

interface QuestionFilterBarProps {
  criteria: QuestionFilterCriteria;
  onChange: (next: QuestionFilterCriteria) => void;
  onReset: () => void;
}

export function QuestionFilterBar({
  criteria,
  onChange,
  onReset,
}: QuestionFilterBarProps) {
  const active = hasActiveFilters(criteria);

  return (
    <div className="space-y-3 rounded-xl border border-neutral-200/90 bg-white p-3.5 dark:border-[#2a2f36] dark:bg-[#1a1d21]">
      {/* Row 1: Search input + Track/Global scope */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400 dark:text-[#76808d]" />
          <input
            type="search"
            role="searchbox"
            aria-label="Tìm kiếm câu hỏi"
            value={criteria.query}
            onChange={(e) => onChange({ ...criteria, query: e.target.value })}
            placeholder="Tìm từ khóa (VD: HashMap, GIL, N+1, phan biet)..."
            className="w-full rounded-lg border border-neutral-200 bg-neutral-50/70 py-2 pr-8 pl-9 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-[#2a2f36] dark:bg-[#14171a] dark:text-[#edf0f3] dark:placeholder:text-[#66707d] dark:focus:border-emerald-500"
          />
          {criteria.query && (
            <button
              type="button"
              aria-label="Xóa từ khóa tìm kiếm"
              onClick={() => onChange({ ...criteria, query: '' })}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-[#edf0f3]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Phạm vi tìm kiếm"
          className="inline-flex shrink-0 rounded-lg border border-neutral-200 bg-neutral-100/90 p-0.5 dark:border-[#2a2f36] dark:bg-[#14171a]"
        >
          <button
            type="button"
            aria-pressed={criteria.scope === 'track'}
            onClick={() => onChange({ ...criteria, scope: 'track' })}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
              criteria.scope === 'track'
                ? 'bg-white text-emerald-700 shadow-2xs dark:bg-[#242931] dark:text-emerald-300'
                : 'text-neutral-600 hover:text-neutral-900 dark:text-[#8b949e] dark:hover:text-[#edf0f3]'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Track hiện tại</span>
          </button>
          <button
            type="button"
            aria-pressed={criteria.scope === 'all'}
            onClick={() => onChange({ ...criteria, scope: 'all' })}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
              criteria.scope === 'all'
                ? 'bg-white text-emerald-700 shadow-2xs dark:bg-[#242931] dark:text-emerald-300'
                : 'text-neutral-600 hover:text-neutral-900 dark:text-[#8b949e] dark:hover:text-[#edf0f3]'
            }`}
          >
            <Globe className="h-3.5 w-3.5" />
            <span>Tất cả Tracks</span>
          </button>
        </div>
      </div>

      {/* Row 2: Difficulty select + Mastery pills + Reset */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-neutral-100 pt-3 dark:border-[#262b32]">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Lọc theo độ khó"
            value={criteria.difficulty}
            onChange={(e) =>
              onChange({
                ...criteria,
                difficulty: e.target.value as DifficultyTier | 'all',
              })
            }
            className="rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-700 focus:border-emerald-500 focus:outline-none dark:border-[#2a2f36] dark:bg-[#14171a] dark:text-[#d0d7de]"
          >
            <option value="all">Tất cả độ khó</option>
            {VALID_DIFFICULTY_TIERS.map((tier) => (
              <option key={tier} value={tier}>
                {tier}
              </option>
            ))}
          </select>

          <div
            role="group"
            aria-label="Lọc theo trạng thái ôn tập"
            className="flex flex-wrap items-center gap-1"
          >
            {MASTERY_FILTER_OPTIONS.map((opt) => {
              const isSelected = criteria.mastery === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onChange({ ...criteria, mastery: opt.value })}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    isSelected
                      ? 'bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                      : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-[#8b949e] dark:hover:bg-[#22272e] dark:hover:text-[#edf0f3]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {active && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 dark:text-[#8b949e] dark:hover:bg-[#22272e] dark:hover:text-[#edf0f3]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Xóa bộ lọc</span>
          </button>
        )}
      </div>
    </div>
  );
}
