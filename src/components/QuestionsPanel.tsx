import { useState } from 'react';
import { Layers2, List } from 'lucide-react';
import type { InterviewQuestion, MasteryMap, MasteryStatus } from '../domain/types';
import { getQuestionMastery } from '../domain/masteryStorage';
import { FlashcardDeck } from './FlashcardDeck';
import { QuestionCard } from './QuestionCard';

type QuestionDisplayMode = 'flashcard' | 'list';

interface QuestionsPanelProps {
  questions: InterviewQuestion[];
  deckKey: string;
  topicTitleMap: Map<string, string>;
  masteryMap: MasteryMap;
  onUpdateMastery: (questionId: string, status: MasteryStatus) => void;
}

export function QuestionsPanel({
  questions,
  deckKey,
  topicTitleMap,
  masteryMap,
  onUpdateMastery,
}: QuestionsPanelProps) {
  const [displayMode, setDisplayMode] = useState<QuestionDisplayMode>('flashcard');

  if (questions.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-neutral-300 p-8 text-center text-sm text-neutral-500 dark:border-[#2a2f36] dark:text-[#8b949e]">
        Chủ đề này chưa có câu hỏi phỏng vấn nào.
      </p>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium text-neutral-500 dark:text-[#8b949e]">
          {questions.length} câu hỏi phỏng vấn
        </p>

        <div
          aria-label="Kiểu hiển thị câu hỏi"
          className="inline-flex rounded-lg border border-neutral-200 bg-neutral-100/90 p-0.5 dark:border-[#2a2f36] dark:bg-[#1a1d21]"
        >
          <button
            type="button"
            onClick={() => setDisplayMode('flashcard')}
            aria-pressed={displayMode === 'flashcard'}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
              displayMode === 'flashcard'
                ? 'bg-white text-emerald-700 shadow-2xs dark:bg-[#242931] dark:text-emerald-300'
                : 'text-neutral-600 hover:text-neutral-900 dark:text-[#8b949e] dark:hover:text-[#edf0f3]'
            }`}
          >
            <Layers2 className="h-3.5 w-3.5" />
            <span>Flashcard</span>
          </button>
          <button
            type="button"
            onClick={() => setDisplayMode('list')}
            aria-pressed={displayMode === 'list'}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
              displayMode === 'list'
                ? 'bg-white text-emerald-700 shadow-2xs dark:bg-[#242931] dark:text-emerald-300'
                : 'text-neutral-600 hover:text-neutral-900 dark:text-[#8b949e] dark:hover:text-[#edf0f3]'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span>Danh sách</span>
          </button>
        </div>
      </div>

      {displayMode === 'flashcard' ? (
        <FlashcardDeck
          key={deckKey}
          questions={questions}
          topicTitleMap={topicTitleMap}
          masteryMap={masteryMap}
          onUpdateMastery={onUpdateMastery}
        />
      ) : (
        <div className="space-y-4">
          {questions.map((question, idx) => (
            <QuestionCard
              key={question.id}
              question={question}
              topicTitle={topicTitleMap.get(question.topicId)}
              index={idx}
              masteryStatus={getQuestionMastery(masteryMap, question.id)}
              onUpdateMastery={onUpdateMastery}
            />
          ))}
        </div>
      )}
    </div>
  );
}
