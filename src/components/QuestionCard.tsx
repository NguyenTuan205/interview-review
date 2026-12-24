import { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, MessageSquarePlus, Sparkles } from 'lucide-react';
import type { DifficultyTier, InterviewQuestion } from '../domain/types';
import { CodeBlock } from './CodeBlock';
import { InlineFormattedText } from './InlineFormattedText';

const DIFFICULTY_STYLES: Record<DifficultyTier, string> = {
  'Cơ bản':
    'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  'Hay hỏi':
    'bg-amber-500/10 text-amber-700 dark:text-amber-300',
  'Đào sâu':
    'bg-rose-500/10 text-rose-700 dark:text-rose-300',
};

interface QuestionCardProps {
  question: InterviewQuestion;
  topicTitle?: string;
  index: number;
}

export function QuestionCard({ question, topicTitle, index }: QuestionCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <article className="rounded-xl border border-slate-200/90 bg-white transition hover:border-slate-300 dark:border-slate-800/80 dark:bg-slate-900/50 dark:hover:border-slate-700">
      <div className="p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono font-medium text-slate-400 dark:text-slate-500">
            #{String(index + 1).padStart(2, '0')}
          </span>
          {topicTitle && (
            <span className="rounded-md bg-indigo-500/10 px-2 py-0.5 font-medium text-indigo-700 dark:text-indigo-300">
              {topicTitle}
            </span>
          )}
          <span
            className={`rounded-md px-2 py-0.5 font-medium ${DIFFICULTY_STYLES[question.difficulty]}`}
          >
            {question.difficulty}
          </span>
        </div>

        <h3 className="mt-3 text-base font-semibold leading-snug text-slate-900 dark:text-slate-100">
          {question.question}
        </h3>

        <div className="mt-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-indigo-500/10 hover:text-indigo-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300"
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
        <div className="space-y-4 border-t border-slate-200/80 bg-slate-50/60 p-5 dark:border-slate-800/80 dark:bg-slate-950/35">
          <div className="rounded-lg border border-indigo-500/20 bg-indigo-500/5 p-4 dark:bg-indigo-500/10">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              Trả lời nhanh (30s)
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              <InlineFormattedText text={question.quickAnswer} />
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Giải thích chi tiết
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              <InlineFormattedText text={question.deepDive} />
            </p>
          </div>

          {question.codeSnippet && <CodeBlock snippet={question.codeSnippet} />}

          {question.followUps.length > 0 && (
            <div className="rounded-lg border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70">
              <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                <MessageSquarePlus className="h-3.5 w-3.5" />
                Interviewer có thể hỏi đào sâu (Follow-up)
              </h4>
              <ul className="mt-2 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                {question.followUps.map((followUp) => (
                  <li key={followUp} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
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
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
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
