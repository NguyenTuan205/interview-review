import { Globe, Layers, RotateCcw, Search, X } from 'lucide-react';
import {
  hasActiveFilters,
  type MasteryFilterValue,
  type QuestionFilterCriteria,
} from '../domain/questionFilter';
import {
  VALID_DIFFICULTY_TIERS,
  VALID_MASTERY_STATUSES,
  type DifficultyTier,
} from '../domain/types';

const MASTERY_FILTER_OPTIONS: { value: MasteryFilterValue; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'unmastered', label: 'Chưa thuộc' },
  ...VALID_MASTERY_STATUSES.map((status) => ({ value: status, label: status })),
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
    <div className="space-y-3 rounded-xl border border-border-default bg-surface p-3.5 sm:space-y-2.5 sm:p-3">
      {/* Row 1: Search input + Track/Global scope */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
          />
          <input
            type="search"
            role="searchbox"
            aria-label="Tìm kiếm câu hỏi"
            value={criteria.query}
            onChange={(e) => onChange({ ...criteria, query: e.target.value })}
            placeholder="Tìm câu hỏi (VD: HashMap, GIL, N+1)..."
            className="w-full rounded-lg border border-border-default bg-surface-subtle py-2 pr-10 pl-9 text-sm text-ink placeholder:text-ink-muted focus:border-emerald-500 focus:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 sm:pr-8"
          />
          {criteria.query && (
            <button
              type="button"
              aria-label="Xóa từ khóa tìm kiếm"
              onClick={() => onChange({ ...criteria, query: '' })}
              className="absolute top-1/2 right-1.5 flex min-h-8 min-w-8 -translate-y-1/2 items-center justify-center rounded p-0.5 text-ink-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
            >
              <X aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Phạm vi tìm kiếm"
          className="flex w-full rounded-lg border border-border-default bg-surface-subtle p-0.5 sm:inline-flex sm:w-auto sm:shrink-0"
        >
          <button
            type="button"
            aria-pressed={criteria.scope === 'track'}
            onClick={() => onChange({ ...criteria, scope: 'track' })}
            className={`inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 sm:min-h-0 sm:flex-initial ${
              criteria.scope === 'track'
                ? 'bg-surface text-emerald-700 shadow-2xs dark:bg-surface-elevated dark:text-emerald-300'
                : 'text-ink-secondary hover:text-ink'
            }`}
          >
            <Layers aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Track hiện tại</span>
          </button>
          <button
            type="button"
            aria-pressed={criteria.scope === 'all'}
            onClick={() => onChange({ ...criteria, scope: 'all' })}
            className={`inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 sm:min-h-0 sm:flex-initial ${
              criteria.scope === 'all'
                ? 'bg-surface text-emerald-700 shadow-2xs dark:bg-surface-elevated dark:text-emerald-300'
                : 'text-ink-secondary hover:text-ink'
            }`}
          >
            <Globe aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Tất cả Tracks</span>
          </button>
        </div>
      </div>

      {/* Row 2: Difficulty select + Mastery pills + Reset */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-border-subtle pt-3 sm:pt-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <select
            name="difficulty"
            aria-label="Lọc theo độ khó"
            value={criteria.difficulty}
            onChange={(e) =>
              onChange({
                ...criteria,
                difficulty: e.target.value as DifficultyTier | 'all',
              })
            }
            className="difficulty-select min-h-10 rounded-lg border border-border-default bg-surface-subtle px-2.5 py-1 text-xs font-medium text-ink focus:border-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 sm:min-h-0"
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
                  className={`min-h-10 rounded-lg px-2.5 py-1 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 sm:min-h-0 ${
                    isSelected
                      ? 'bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                      : 'text-ink-secondary hover:bg-surface-hover hover:text-ink'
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
            className="inline-flex min-h-10 items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-ink-muted transition hover:bg-surface-hover hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 sm:min-h-0"
          >
            <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Xóa bộ lọc</span>
          </button>
        )}
      </div>
    </div>
  );
}
