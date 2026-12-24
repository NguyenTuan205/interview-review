import { useMemo, useState } from 'react';
import { Layers2, List, RotateCcw } from 'lucide-react';
import {
  DEFAULT_FILTER_CRITERIA,
  filterQuestions,
  hasActiveFilters,
  type QuestionFilterCriteria,
} from '../domain/questionFilter';
import { getQuestionMastery } from '../domain/masteryStorage';
import type { MasteryMap, MasteryStatus, Track } from '../domain/types';
import { FlashcardDeck } from './FlashcardDeck';
import { QuestionCard } from './QuestionCard';
import { QuestionFilterBar } from './QuestionFilterBar';

type QuestionDisplayMode = 'flashcard' | 'list';

interface QuestionsPanelProps {
  tracks: Track[];
  activeTrackId: string;
  activeTopicId: string;
  masteryMap: MasteryMap;
  onUpdateMastery: (questionId: string, status: MasteryStatus) => void;
}

export function QuestionsPanel({
  tracks,
  activeTrackId,
  activeTopicId,
  masteryMap,
  onUpdateMastery,
}: QuestionsPanelProps) {
  const [displayMode, setDisplayMode] = useState<QuestionDisplayMode>('flashcard');
  const [criteria, setCriteria] = useState<QuestionFilterCriteria>(
    DEFAULT_FILTER_CRITERIA
  );

  const filteredEntries = useMemo(
    () =>
      filterQuestions(
        tracks,
        activeTrackId,
        activeTopicId,
        masteryMap,
        criteria
      ),
    [tracks, activeTrackId, activeTopicId, masteryMap, criteria]
  );

  const isFiltered = hasActiveFilters(criteria);
  const showTrackLabel = criteria.scope === 'all';
  const deckSignature = `${activeTrackId}:${activeTopicId}:${criteria.scope}:${filteredEntries
    .map((e) => e.question.id)
    .join('|')}`;

  function resetFilters() {
    setCriteria(DEFAULT_FILTER_CRITERIA);
  }

  return (
    <div className="space-y-5">
      <QuestionFilterBar
        criteria={criteria}
        onChange={setCriteria}
        onReset={resetFilters}
      />

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium text-neutral-500 dark:text-[#8b949e]">
          {filteredEntries.length} câu hỏi phỏng vấn
          {criteria.scope === 'all' ? ' (trên tất cả Tracks)' : ''}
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

      {filteredEntries.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 p-8 text-center dark:border-[#2a2f36]">
          <p className="text-sm text-neutral-500 dark:text-[#8b949e]">
            {isFiltered
              ? 'Không tìm thấy câu hỏi phù hợp với bộ lọc hiện tại.'
              : 'Chủ đề này chưa có câu hỏi phỏng vấn nào.'}
          </p>
          {isFiltered && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/12 px-3 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Xóa bộ lọc</span>
            </button>
          )}
        </div>
      ) : displayMode === 'flashcard' ? (
        <FlashcardDeck
          key={deckSignature}
          entries={filteredEntries}
          showTrackLabel={showTrackLabel}
          masteryMap={masteryMap}
          onUpdateMastery={onUpdateMastery}
        />
      ) : (
        <div className="space-y-4">
          {filteredEntries.map((entry, idx) => (
            <QuestionCard
              key={entry.question.id}
              question={entry.question}
              topicTitle={
                showTrackLabel
                  ? `${entry.trackTitle} • ${entry.topicTitle}`
                  : entry.topicTitle
              }
              index={idx}
              masteryStatus={getQuestionMastery(masteryMap, entry.question.id)}
              onUpdateMastery={onUpdateMastery}
            />
          ))}
        </div>
      )}
    </div>
  );
}
