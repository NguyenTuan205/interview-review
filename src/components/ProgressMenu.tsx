import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  RotateCcw,
  TrendingUp,
  Upload,
} from 'lucide-react';
import {
  parseMasteryBackup,
  serializeMasteryBackup,
  type ProgressStats,
} from '../domain/masteryStorage';
import type { MasteryMap } from '../domain/types';

interface ProgressMenuProps {
  overallStats: ProgressStats;
  masteryMap: MasteryMap;
  onImportMastery: (nextMap: MasteryMap) => void;
  onResetMastery: () => void;
}

function readFileText(file: File): Promise<string> {
  if (typeof file.text === 'function') {
    return file.text();
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(reader.error ?? new Error('Read failed'));
    reader.readAsText(file);
  });
}

export function ProgressMenu({
  overallStats,
  masteryMap,
  onImportMastery,
  onResetMastery,
}: ProgressMenuProps) {
  const [open, setOpen] = useState(false);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerButtonRef = useRef<HTMLButtonElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        setConfirmingReset(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        setConfirmingReset(false);
        triggerButtonRef.current?.focus();
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  function handleExport() {
    const json = serializeMasteryBackup(masteryMap);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `interview-review-progress-${dateStamp}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setFeedback({ type: 'success', message: 'Đã tải file backup JSON.' });
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const content = await readFileText(file);
      const result = parseMasteryBackup(content);
      if (!result.ok) {
        setFeedback({ type: 'error', message: result.error });
        return;
      }
      onImportMastery(result.mastery);
      setConfirmingReset(false);
      setFeedback({ type: 'success', message: 'Đã khôi phục tiến độ thành công.' });
    } catch {
      setFeedback({ type: 'error', message: 'Không thể đọc file backup.' });
    }
  }

  function handleConfirmReset() {
    onResetMastery();
    setConfirmingReset(false);
    setFeedback({ type: 'success', message: 'Đã đặt lại toàn bộ tiến độ.' });
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerButtonRef}
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          setFeedback(null);
          setConfirmingReset(false);
        }}
        aria-expanded={open}
        aria-label={`Tiến độ ${overallStats.mastered}/${overallStats.total}`}
        className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition hover:border-emerald-500/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 sm:min-h-0 sm:gap-2 sm:px-3 dark:border-[#2a2f36] dark:bg-[#1b1f24] dark:text-[#d0d7de] dark:hover:border-emerald-500/40"
      >
        <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
        <span className="font-mono">
          {overallStats.mastered}/{overallStats.total}
        </span>
        <span className="hidden rounded bg-emerald-500/12 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 sm:inline dark:bg-emerald-500/15 dark:text-emerald-300">
          {overallStats.percent}%
        </span>
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-72 rounded-xl border border-neutral-200 bg-white p-4 shadow-lg dark:border-[#2a2f36] dark:bg-[#1a1d21]">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-[#8b949e]">
              Tiến độ tổng thể
            </h3>
            <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
              {overallStats.percent}%
            </span>
          </div>

          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-[#242931]">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${overallStats.percent}%` }}
            />
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-emerald-500/10 p-2">
              <div className="font-mono font-bold text-emerald-700 dark:text-emerald-300">
                {overallStats.mastered}
              </div>
              <div className="text-[11px] text-neutral-600 dark:text-[#9aa4b2]">
                Đã nắm
              </div>
            </div>
            <div className="rounded-lg bg-amber-500/10 p-2">
              <div className="font-mono font-bold text-amber-700 dark:text-amber-300">
                {overallStats.reviewing}
              </div>
              <div className="text-[11px] text-neutral-600 dark:text-[#9aa4b2]">
                Đang ôn
              </div>
            </div>
            <div className="rounded-lg bg-neutral-100 p-2 dark:bg-[#22272e]">
              <div className="font-mono font-bold text-neutral-700 dark:text-[#d0d7de]">
                {overallStats.unknown}
              </div>
              <div className="text-[11px] text-neutral-600 dark:text-[#9aa4b2]">
                Chưa biết
              </div>
            </div>
          </div>

          {feedback && (
            <div
              role={feedback.type === 'error' ? 'alert' : 'status'}
              className={`mt-3 flex items-start gap-2 rounded-lg p-2.5 text-xs ${
                feedback.type === 'error'
                  ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300'
                  : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              }`}
            >
              {feedback.type === 'error' ? (
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          <div className="mt-4 space-y-2 border-t border-neutral-200/80 pt-3 dark:border-[#262b32]">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-2 text-xs font-medium text-neutral-700 transition hover:border-emerald-500/40 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 sm:min-h-0 dark:border-[#2a2f36] dark:bg-[#14171a] dark:text-[#d0d7de] dark:hover:border-emerald-500/40 dark:hover:text-emerald-300"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export JSON</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-2 text-xs font-medium text-neutral-700 transition hover:border-emerald-500/40 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 sm:min-h-0 dark:border-[#2a2f36] dark:bg-[#14171a] dark:text-[#d0d7de] dark:hover:border-emerald-500/40 dark:hover:text-emerald-300"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Import JSON</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                aria-label="Import tiến độ JSON"
                onChange={handleFileChange}
                className="sr-only"
              />
            </div>

            {!confirmingReset ? (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 sm:min-h-0 dark:text-rose-400"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset tiến độ</span>
              </button>
            ) : (
              <div className="rounded-lg border border-rose-500/30 bg-rose-500/5 p-2.5">
                <p className="text-xs text-rose-700 dark:text-rose-300">
                  Xóa toàn bộ tiến độ đã lưu trên trình duyệt này?
                </p>
                <div className="mt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(false)}
                    className="min-h-10 rounded-md px-2.5 py-1 text-xs font-medium text-neutral-600 hover:bg-neutral-200/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 sm:min-h-0 dark:text-[#9aa4b2] dark:hover:bg-[#22272e]"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmReset}
                    className="min-h-10 rounded-md bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 sm:min-h-0"
                  >
                    Xác nhận xóa
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
