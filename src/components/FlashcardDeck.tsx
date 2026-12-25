import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import {
  formatEntryContextLabel,
  type FilteredQuestionEntry,
} from '../domain/questionFilter';
import type { MasteryMap, MasteryStatus } from '../domain/types';
import { getQuestionMastery } from '../domain/masteryStorage';
import { DIFFICULTY_STYLES, QuestionAnswerPanel } from './QuestionAnswerPanel';
import { InlineFormattedText } from './InlineFormattedText';
import { MASTERY_BADGE_STYLES, MasterySelector } from './MasterySelector';

function shuffleList<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface FlashcardDeckProps {
  entries: FilteredQuestionEntry[];
  showTrackLabel: boolean;
  masteryMap: MasteryMap;
  onUpdateMastery: (questionId: string, status: MasteryStatus) => void;
}

export function FlashcardDeck({
  entries,
  showTrackLabel,
  masteryMap,
  onUpdateMastery,
}: FlashcardDeckProps) {
  const [deck, setDeck] = useState<FilteredQuestionEntry[]>(entries);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);

  // Reconcile deck when entries shrink/change in-place (e.g., marking a card Đã nắm in unmastered mode)
  // without losing shuffle order or jumping back to card 1.
  const entryById = new Map(entries.map((entry) => [entry.question.id, entry]));
  const activeDeck = deck
    .map((item) => entryById.get(item.question.id))
    .filter((item): item is FilteredQuestionEntry => Boolean(item));
  const activeDeckIds = new Set(activeDeck.map((item) => item.question.id));
  for (const entry of entries) {
    if (!activeDeckIds.has(entry.question.id)) {
      activeDeck.push(entry);
    }
  }

  const total = activeDeck.length;
  const safeIndex = total > 0 ? Math.min(currentIndex, total - 1) : 0;
  const currentEntry = activeDeck[safeIndex];

  const goPrev = useCallback(() => {
    if (safeIndex <= 0) return;
    setCurrentIndex(safeIndex - 1);
    setIsFlipped(false);
  }, [safeIndex]);

  const goNext = useCallback(() => {
    if (safeIndex >= total - 1) return;
    setCurrentIndex(safeIndex + 1);
    setIsFlipped(false);
  }, [safeIndex, total]);

  useEffect(() => {
    if (total === 0) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.code === 'Space' || event.key === ' ') {
        if (target?.tagName === 'BUTTON' || target?.tagName === 'A') return;
        event.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (event.key === 'ArrowRight') {
        goNext();
      } else if (event.key === 'ArrowLeft') {
        goPrev();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [total, goNext, goPrev]);

  if (!currentEntry) {
    return null;
  }

  const currentQuestion = currentEntry.question;
  const contextLabel = formatEntryContextLabel(currentEntry, showTrackLabel);
  const currentMastery = getQuestionMastery(masteryMap, currentQuestion.id);
  const progressPercent = ((safeIndex + 1) / total) * 100;

  function handleShuffle(event: React.MouseEvent<HTMLButtonElement>) {
    event.currentTarget.blur();
    setDeck(shuffleList(entries));
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsShuffled(true);
  }

  function handleResetOrder(event: React.MouseEvent<HTMLButtonElement>) {
    event.currentTarget.blur();
    setDeck(entries);
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsShuffled(false);
  }

  function handleFrontClick(event: React.MouseEvent<HTMLDivElement>) {
    if (isFlipped) return;
    const target = event.target as HTMLElement;
    if (target.closest('button, a')) return;
    const selection = window.getSelection?.()?.toString();
    if (selection) return;
    setIsFlipped(true);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-semibold text-neutral-600 dark:text-[#b4bcc8]">
            {safeIndex + 1} / {total}
          </span>
          <div className="h-1.5 w-32 overflow-hidden rounded-full bg-neutral-200 dark:bg-[#22272e]">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isShuffled && (
            <button
              type="button"
              onClick={handleResetOrder}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-600 transition hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 sm:min-h-0 dark:border-[#2a2f36] dark:bg-[#1a1d21] dark:text-[#9aa4b2] dark:hover:bg-[#22272e]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Thứ tự gốc</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleShuffle}
            disabled={total <= 1}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition hover:border-emerald-500/40 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 disabled:cursor-not-allowed disabled:opacity-45 sm:min-h-0 dark:border-[#2a2f36] dark:bg-[#1a1d21] dark:text-[#d0d7de] dark:hover:border-emerald-500/40 dark:hover:text-emerald-300"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>Xáo bài</span>
          </button>
        </div>
      </div>

      <article className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xs transition dark:border-[#2a2f36] dark:bg-[#1a1d21]">
        <div
          onClick={handleFrontClick}
          className={`p-5 sm:p-6 ${!isFlipped ? 'cursor-pointer' : ''}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {contextLabel && (
                <span className="rounded-md bg-emerald-500/10 px-2.5 py-1 font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  {contextLabel}
                </span>
              )}
              <span
                className={`rounded-md px-2.5 py-1 font-medium ${DIFFICULTY_STYLES[currentQuestion.difficulty]}`}
              >
                {currentQuestion.difficulty}
              </span>
              <span
                className={`rounded-md px-2.5 py-1 font-medium ${MASTERY_BADGE_STYLES[currentMastery]}`}
              >
                {currentMastery}
              </span>
            </div>

            {isFlipped && (
              <button
                type="button"
                onClick={() => setIsFlipped(false)}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 sm:min-h-0 dark:text-[#8b949e] dark:hover:bg-[#22272e] dark:hover:text-[#edf0f3]"
              >
                <EyeOff className="h-3.5 w-3.5" />
                <span>Ẩn đáp án</span>
              </button>
            )}
          </div>

          <h3 className="mt-4 text-xl font-semibold leading-snug tracking-tight text-neutral-900 sm:text-2xl dark:text-[#f3f5f7]">
            <InlineFormattedText text={currentQuestion.question} />
          </h3>

          {!isFlipped && (
            <div className="mt-6 flex flex-col items-start gap-3 border-t border-neutral-100 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#262b32]">
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setIsFlipped(true);
                }}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-2xs transition hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 active:scale-[0.99] sm:min-h-0 dark:bg-emerald-500 dark:text-[#0d1210] dark:hover:bg-emerald-400"
              >
                <Eye className="h-4 w-4" />
                <span>Lật xem đáp án</span>
              </button>

              <p className="text-xs text-neutral-400 dark:text-[#76808d]">
                Bấm vào thẻ hoặc <kbd className="rounded border border-neutral-300 px-1.5 py-0.5 font-mono text-[11px] dark:border-[#343b46]">Space</kbd> để lật •{' '}
                <kbd className="rounded border border-neutral-300 px-1.5 py-0.5 font-mono text-[11px] dark:border-[#343b46]">←</kbd>{' '}
                <kbd className="rounded border border-neutral-300 px-1.5 py-0.5 font-mono text-[11px] dark:border-[#343b46]">→</kbd> chuyển câu
              </p>
            </div>
          )}
        </div>

        {isFlipped && (
          <>
            <QuestionAnswerPanel question={currentQuestion} padded />
            <div className="flex flex-col gap-2.5 border-t border-neutral-200/80 bg-white px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8 dark:border-[#262b32] dark:bg-[#1a1d21]">
              <span className="text-xs font-medium text-neutral-500 dark:text-[#8b949e]">
                Mức độ nắm vững câu này:
              </span>
              <MasterySelector
                status={currentMastery}
                onChange={(next) => onUpdateMastery(currentQuestion.id, next)}
              />
            </div>
          </>
        )}
      </article>

      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={(e) => {
            e.currentTarget.blur();
            goPrev();
          }}
          disabled={safeIndex === 0}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 transition hover:border-emerald-500/40 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-0 dark:border-[#2a2f36] dark:bg-[#1a1d21] dark:text-[#d0d7de] dark:hover:border-emerald-500/40 dark:hover:text-emerald-300"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Câu trước</span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.currentTarget.blur();
            goNext();
          }}
          disabled={safeIndex >= total - 1}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 transition hover:border-emerald-500/40 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-0 dark:border-[#2a2f36] dark:bg-[#1a1d21] dark:text-[#d0d7de] dark:hover:border-emerald-500/40 dark:hover:text-emerald-300"
        >
          <span>Câu tiếp</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
