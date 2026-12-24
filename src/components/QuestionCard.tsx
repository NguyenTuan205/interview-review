import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { InterviewQuestion, MasteryStatus } from '../domain/types';
import { DIFFICULTY_STYLES, QuestionAnswerPanel } from './QuestionAnswerPanel';
import { InlineFormattedText } from './InlineFormattedText';
import { MasterySelector } from './MasterySelector';

interface QuestionCardProps {
  question: InterviewQuestion;
  topicTitle?: string;
  index: number;
  masteryStatus: MasteryStatus;
  onUpdateMastery: (questionId: string, status: MasteryStatus) => void;
}

export function QuestionCard({
  question,
  topicTitle,
  index,
  masteryStatus,
  onUpdateMastery,
}: QuestionCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <article className="overflow-hidden rounded-xl border border-neutral-200/90 bg-white transition hover:border-neutral-300 dark:border-[#2a2f36] dark:bg-[#1a1d21] dark:hover:border-[#363d47]">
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
          <InlineFormattedText text={question.question} />
        </h3>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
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

          <MasterySelector
            status={masteryStatus}
            onChange={(next) => onUpdateMastery(question.id, next)}
            compact
          />
        </div>
      </div>

      {isExpanded && <QuestionAnswerPanel question={question} />}
    </article>
  );
}
