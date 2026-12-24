import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { StudyNote, Topic } from '../domain/types';
import { StudyNoteCard } from './StudyNoteCard';

interface StudyNotesPanelProps {
  notes: StudyNote[];
  prevTopic?: Topic;
  nextTopic?: Topic;
  onSelectTopic: (topicId: string) => void;
}

export function StudyNotesPanel({
  notes,
  prevTopic,
  nextTopic,
  onSelectTopic,
}: StudyNotesPanelProps) {
  function handleNavigateTopic(topicId: string) {
    onSelectTopic(topicId);
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
  }

  return (
    <div>
      {notes.length > 0 ? (
        <div className="space-y-10">
          {notes.map((note) => (
            <StudyNoteCard key={note.id} note={note} />
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
          Chủ đề này chưa có bài Study Note nào.
        </p>
      )}

      <div className="mt-10 grid grid-cols-1 gap-3 border-t border-slate-200/80 pt-6 sm:grid-cols-2 dark:border-slate-800/80">
        {prevTopic ? (
          <button
            type="button"
            onClick={() => handleNavigateTopic(prevTopic.id)}
            className="flex flex-col items-start rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-indigo-500/40 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-indigo-500/40"
          >
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              <ArrowLeft className="h-3.5 w-3.5" />
              Chủ đề trước
            </span>
            <span className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
              {prevTopic.title}
            </span>
          </button>
        ) : (
          <div />
        )}

        {nextTopic && (
          <button
            type="button"
            onClick={() => handleNavigateTopic(nextTopic.id)}
            className="flex flex-col items-end rounded-xl border border-slate-200 bg-white p-4 text-right transition hover:border-indigo-500/40 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-indigo-500/40"
          >
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              Chủ đề tiếp theo
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
            <span className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
              {nextTopic.title}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
