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
        <p className="rounded-xl border border-dashed border-neutral-300 p-8 text-center text-sm text-ink-muted dark:border-border-default">
          Chủ đề này chưa có bài Study Note nào.
        </p>
      )}

      <div className="mt-10 grid grid-cols-1 gap-3 border-t border-border-subtle pt-6 sm:grid-cols-2">
        {prevTopic ? (
          <button
            type="button"
            onClick={() => handleNavigateTopic(prevTopic.id)}
            className="flex flex-col items-start rounded-xl border border-border-default bg-surface p-4 text-left transition hover:border-emerald-500/45"
          >
            <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted">
              <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
              Chủ đề trước
            </span>
            <span className="mt-1 text-sm font-semibold text-ink">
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
            className="flex flex-col items-end rounded-xl border border-border-default bg-surface p-4 text-right transition hover:border-emerald-500/45"
          >
            <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted">
              Chủ đề tiếp theo
              <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
            </span>
            <span className="mt-1 text-sm font-semibold text-ink">
              {nextTopic.title}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
