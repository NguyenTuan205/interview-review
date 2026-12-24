import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Eye,
  EyeOff,
  MessageSquarePlus,
  RotateCcw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import type { InterviewQuestion } from '../domain/types';
import { CodeBlock } from './CodeBlock';
import { InlineFormattedText } from './InlineFormattedText';
import { DIFFICULTY_STYLES } from './QuestionCard';

function shuffleList<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface FlashcardDeckProps {
  questions: InterviewQuestion[];
  deckKey: string;
  topicTitleMap: Map<string, string>;
}

export function FlashcardDeck({
  questions,
  deckKey,
  topicTitleMap,
}: FlashcardDeckProps) {
  const [deck, setDeck] = useState<InterviewQuestion[]>(questions);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);

  // Reset deck cleanly whenever Track or Topic changes
  useEffect(() => {
    setDeck(questions);
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsShuffled(false);
  }, [deckKey, questions]);

  const total = deck.length;
  const currentQuestion = deck[currentIndex];

  useEffect(() => {
    if (total === 0) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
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
        // Avoid double-toggling when user presses Space directly on a focused button
        if (target?.tagName === 'BUTTON') return;
        event.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (event.key === 'ArrowRight') {
        setCurrentIndex((prev) => {
          if (prev < total - 1) {
            setIsFlipped(false);
            return prev + 1;
          }
          return prev;
        });
      } else if (event.key === 'ArrowLeft') {
        setCurrentIndex((prev) => {
          if (prev > 0) {
            setIsFlipped(false);
            return prev - 1;
          }
          return prev;
        });
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [total]);

  if (!currentQuestion) {
    return (
      <p className="rounded-xl border border-dashed border-neutral-300 p-8 text-center text-sm text-neutral-500 dark:border-[#2a2f36] dark:text-[#8b949e]">
        Chủ đề này chưa có câu hỏi phỏng vấn nào.
      </p>
    );
  }

  const topicTitle = topicTitleMap.get(currentQuestion.topicId);
  const progressPercent = ((currentIndex + 1) / total) * 100;

  function goPrev() {
    if (currentIndex <= 0) return;
    setCurrentIndex((prev) => prev - 1);
    setIsFlipped(false);
  }

  function goNext() {
    if (currentIndex >= total - 1) return;
    setCurrentIndex((prev) => prev + 1);
    setIsFlipped(false);
  }

  function handleShuffle() {
    setDeck(shuffleList(questions));
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsShuffled(true);
  }

  function handleResetOrder() {
    setDeck(questions);
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsShuffled(false);
  }

  return (
    <div className="space-y-4">
      {/* Subtle progress bar + Shuffle bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-semibold text-neutral-600 dark:text-[#b4bcc8]">
            {currentIndex + 1} / {total}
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-600 transition hover:bg-neutral-100 dark:border-[#2a2f36] dark:bg-[#181b1f] dark:text-[#9aa4b2] dark:hover:bg-[#22272e]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Thứ tự gốc</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleShuffle}
            disabled={total <= 1}
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition hover:border-emerald-500/40 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#2a2f36] dark:bg-[#181b1f] dark:text-[#d0d7de] dark:hover:border-emerald-500/40 dark:hover:text-emerald-300"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>Xáo bài</span>
          </button>
        </div>
      </div>

      {/* Main Flashcard Surface */}
      <article className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xs transition dark:border-[#2a2f36] dark:bg-[#181b1f]">
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {topicTitle && (
                <span className="rounded-md bg-emerald-500/10 px-2.5 py-1 font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  {topicTitle}
                </span>
              )}
              <span
                className={`rounded-md px-2.5 py-1 font-medium ${DIFFICULTY_STYLES[currentQuestion.difficulty]}`}
              >
                {currentQuestion.difficulty}
              </span>
            </div>

            {isFlipped && (
              <button
                type="button"
                onClick={() => setIsFlipped(false)}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-800 dark:text-[#8b949e] dark:hover:bg-[#22272e] dark:hover:text-[#edf0f3]"
              >
                <EyeOff className="h-3.5 w-3.5" />
                <span>Ẩn đáp án</span>
              </button>
            )}
          </div>

          <h3 className="mt-6 text-xl font-semibold leading-snug tracking-tight text-neutral-900 sm:text-2xl dark:text-[#f3f5f7]">
            {currentQuestion.question}
          </h3>

          {!isFlipped && (
            <div className="mt-10 flex flex-col items-start gap-3 border-t border-neutral-100 pt-6 sm:flex-row sm:items-center sm:justify-between dark:border-[#262b32]">
              <button
                type="button"
                onClick={() => setIsFlipped(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-2xs transition hover:bg-emerald-500 active:scale-[0.99] dark:bg-emerald-500 dark:text-[#0d1210] dark:hover:bg-emerald-400"
              >
                <Eye className="h-4 w-4" />
                <span>Lật xem đáp án</span>
              </button>

              <p className="text-xs text-neutral-400 dark:text-[#76808d]">
                Phím tắt: <kbd className="rounded border border-neutral-300 px-1.5 py-0.5 font-mono text-[11px] dark:border-[#343b46]">Space</kbd> lật thẻ •{' '}
                <kbd className="rounded border border-neutral-300 px-1.5 py-0.5 font-mono text-[11px] dark:border-[#343b46]">←</kbd>{' '}
                <kbd className="rounded border border-neutral-300 px-1.5 py-0.5 font-mono text-[11px] dark:border-[#343b46]">→</kbd> chuyển câu
              </p>
            </div>
          )}
        </div>

        {/* Flipped Answer Panel */}
        {isFlipped && (
          <div className="space-y-5 border-t border-neutral-200/80 bg-neutral-50/70 p-6 sm:p-8 dark:border-[#262b32] dark:bg-[#14171a]">
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/7 p-4 dark:bg-emerald-500/10">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                Trả lời nhanh (30s)
              </div>
              <p className="mt-2 text-[15px] leading-relaxed text-neutral-800 dark:text-[#edf0f3]">
                <InlineFormattedText text={currentQuestion.quickAnswer} />
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-[#8b949e]">
                Giải thích chi tiết
              </h4>
              <p className="mt-2 text-sm leading-7 text-neutral-700 dark:text-[#b4bcc8]">
                <InlineFormattedText text={currentQuestion.deepDive} />
              </p>
            </div>

            {currentQuestion.codeSnippet && (
              <CodeBlock snippet={currentQuestion.codeSnippet} />
            )}

            {currentQuestion.followUps.length > 0 && (
              <div className="rounded-xl border border-neutral-200/80 bg-white p-4 dark:border-[#2a2f36] dark:bg-[#181b1f]">
                <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-600 dark:text-[#8b949e]">
                  <MessageSquarePlus className="h-3.5 w-3.5 text-emerald-500" />
                  Interviewer có thể hỏi đào sâu (Follow-up)
                </h4>
                <ul className="mt-2.5 space-y-2 text-sm text-neutral-700 dark:text-[#d0d7de]">
                  {currentQuestion.followUps.map((followUp) => (
                    <li key={followUp} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                      <span>
                        <InlineFormattedText text={followUp} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex items-center justify-end pt-1">
              <a
                href={currentQuestion.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 transition hover:text-emerald-600 dark:text-[#8b949e] dark:hover:text-emerald-400"
              >
                <span>Nguồn: {currentQuestion.source.label}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        )}
      </article>

      {/* Deck Prev / Next Navigation Footer */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={goPrev}
          disabled={currentIndex === 0}
          className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 transition hover:border-emerald-500/40 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#2a2f36] dark:bg-[#181b1f] dark:text-[#d0d7de] dark:hover:border-emerald-500/40 dark:hover:text-emerald-300"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Câu trước</span>
        </button>

        <button
          type="button"
          onClick={goNext}
          disabled={currentIndex >= total - 1}
          className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 transition hover:border-emerald-500/40 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#2a2f36] dark:bg-[#181b1f] dark:text-[#d0d7de] dark:hover:border-emerald-500/40 dark:hover:text-emerald-300"
        >
          <span>Câu tiếp</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
