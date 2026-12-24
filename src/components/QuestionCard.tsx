import { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, MessageSquarePlus, Sparkles } from 'lucide-react';
import type { DifficultyTier, InterviewQuestion } from '../domain/types';
import { CodeBlock } from './CodeBlock';
import { InlineFormattedText } from './InlineFormattedText';

export const DIFFICULTY_STYLES: Record<DifficultyTier, string> = {
  'Cơ bản':
    'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  'Hay hỏi':
    'bg-amber-500/12 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  'Đào sâu':
    'bg-rose-500/12 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
};

interface QuestionCardProps {
  question: InterviewQuestion;
  topicTitle?: string;
  index: number;
}

export function QuestionCard({ question, topicTitle, index }: QuestionCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <article className="rounded-xl border border-neutral-200/90 bg-white transition hover:border-neutral-300 dark:border-[#2a2f36] dark:bg-[#181b1f] dark:hover:border-[#363d47]">
      <div className="p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono font-medium text-neutral-400 dark:text-[#76808d]">
            #{String(index + 1).padStart(2, '0')}
          </span>
          {topicTitle && (
            <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
              {topicTitle}
            </span>
          )}
          <span
            className={`rounded-md px-2 py-0.5 font-medium ${DIFFICULTY_STYLES[question.difficulty]}`}
          >
            {question.difficulty}
          </span>
        </div>

        <h3 className="mt-3 text-base font-semibold leading-snug text-neutral-900 dark:text-[#f3f5f7]">
          {question.question}
        </h3>

        <div className="mt-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-100 px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-emerald-500/12 hover:text-emerald-700 dark:bg-[#22272e] dark:text-[#d0d7de] dark:hover:bg-emerald-500/15 dark:hover:text-emerald-300"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="h-4 w-4" />
                Ẩn đáp án
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4" />
                Xem đáp án
              </>
            )}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="space-y-4 border-t border-neutral-200/80 bg-neutral-50/70 p-5 dark:border-[#262b32] dark:bg-[#14171a]">
          <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/6 p-4 dark:bg-emerald-500/10">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              Trả lời nhanh (30s)
            </div>
            <p className="mt-2 text-sm leading-relaxed text-neutral-800 dark:text-[#e6edf3]">
              <InlineFormattedText text={question.quickAnswer} />
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-[#8b949e]">
              Giải thích chi tiết
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-neutral-700 dark:text-[#b4bcc8]">
              <InlineFormattedText text={question.deepDive} />
            </p>
          </div>

          {question.codeSnippet && <CodeBlock snippet={question.codeSnippet} />}

          {question.followUps.length > 0 && (
            <div className="rounded-lg border border-neutral-200/80 bg-white p-4 dark:border-[#2a2f36] dark:bg-[#181b1f]">
              <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-600 dark:text-[#8b949e]">
                <MessageSquarePlus className="h-3.5 w-3.5" />
                Interviewer có thể hỏi đào sâu (Follow-up)
              </h4>
              <ul className="mt-2 space-y-1.5 text-sm text-neutral-700 dark:text-[#d0d7de]">
                {question.followUps.map((followUp) => (
                  <li key={followUp} className="flex items-start gap-2">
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
              href={question.source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 transition hover:text-emerald-600 dark:text-[#8b949e] dark:hover:text-emerald-400"
            >
              <span>Nguồn: {question.source.label}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      )}
    </article>
  );
}
