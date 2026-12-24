import { ExternalLink, MessageSquarePlus, Sparkles } from 'lucide-react';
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

interface QuestionAnswerPanelProps {
  question: InterviewQuestion;
  padded?: boolean;
}

export function QuestionAnswerPanel({
  question,
  padded = false,
}: QuestionAnswerPanelProps) {
  return (
    <div
      className={`space-y-5 border-t border-neutral-200/80 bg-neutral-50/70 dark:border-[#262b32] dark:bg-[#14171a] ${
        padded ? 'p-6 sm:p-8' : 'p-5'
      }`}
    >
      <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/7 p-4 dark:bg-emerald-500/10">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
          <Sparkles className="h-3.5 w-3.5" />
          Trả lời nhanh (30s)
        </div>
        <p className="mt-2 text-[15px] leading-relaxed text-neutral-800 dark:text-[#edf0f3]">
          <InlineFormattedText text={question.quickAnswer} />
        </p>
      </div>

      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-[#8b949e]">
          Giải thích chi tiết
        </h4>
        <p className="mt-2 whitespace-pre-line text-sm leading-7 text-neutral-700 dark:text-[#b4bcc8]">
          <InlineFormattedText text={question.deepDive} />
        </p>
      </div>

      {question.codeSnippet && <CodeBlock snippet={question.codeSnippet} />}

      {question.followUps.length > 0 && (
        <div className="rounded-xl border border-neutral-200/80 bg-white p-4 dark:border-[#2a2f36] dark:bg-[#1a1d21]">
          <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-600 dark:text-[#8b949e]">
            <MessageSquarePlus className="h-3.5 w-3.5 text-emerald-500" />
            Interviewer có thể hỏi đào sâu (Follow-up)
          </h4>
          <ul className="mt-2.5 space-y-2 text-sm text-neutral-700 dark:text-[#d0d7de]">
            {question.followUps.map((followUp) => (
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
  );
}
