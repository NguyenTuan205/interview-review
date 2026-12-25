import { CheckCircle2, Circle, Clock } from 'lucide-react';
import { VALID_MASTERY_STATUSES, type MasteryStatus } from '../domain/types';

export const MASTERY_BADGE_STYLES: Record<MasteryStatus, string> = {
  'Chưa biết':
    'bg-surface-elevated text-ink-muted',
  'Đang ôn':
    'bg-amber-500/12 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  'Đã nắm':
    'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
};

const ACTIVE_BUTTON_STYLES: Record<MasteryStatus, string> = {
  'Chưa biết':
    'border-neutral-400/60 bg-neutral-200/80 text-ink dark:border-[#4b5563] dark:bg-[#2a3038]',
  'Đang ôn':
    'border-amber-500/50 bg-amber-500/15 text-amber-700 dark:border-amber-400/40 dark:bg-amber-500/20 dark:text-amber-300',
  'Đã nắm':
    'border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:border-emerald-400/40 dark:bg-emerald-500/20 dark:text-emerald-300',
};

function StatusIcon({ status }: { status: MasteryStatus }) {
  if (status === 'Đã nắm') return <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />;
  if (status === 'Đang ôn') return <Clock aria-hidden="true" className="h-3.5 w-3.5" />;
  return <Circle aria-hidden="true" className="h-3.5 w-3.5" />;
}

interface MasterySelectorProps {
  status: MasteryStatus;
  onChange: (next: MasteryStatus) => void;
  compact?: boolean;
}

export function MasterySelector({
  status,
  onChange,
  compact = false,
}: MasterySelectorProps) {
  return (
    <div
      role="group"
      aria-label="Đánh dấu mức độ nắm vững"
      className="inline-flex flex-wrap items-center gap-1.5"
    >
      {VALID_MASTERY_STATUSES.map((option) => {
        const isActive = status === option;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={isActive}
            onClick={(e) => {
              e.stopPropagation();
              e.currentTarget.blur();
              onChange(option);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border font-medium transition ${
              compact ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-xs'
            } ${
              isActive
                ? ACTIVE_BUTTON_STYLES[option]
                : 'border-border-default bg-surface text-ink-muted hover:border-neutral-300 hover:text-ink dark:hover:border-[#3a424d]'
            }`}
          >
            <StatusIcon status={option} />
            <span>{option}</span>
          </button>
        );
      })}
    </div>
  );
}
