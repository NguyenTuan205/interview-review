import { useState } from 'react';
import { ChevronDown, Layers } from 'lucide-react';
import type { Track } from '../domain/types';
import { ALL_TOPICS_ID, type TrackViewMode } from '../utils/hashNavigation';

interface TopicSidebarProps {
  track: Track;
  viewMode: TrackViewMode;
  activeTopicId: string;
  onSelectTopic: (topicId: string) => void;
}

export function TopicSidebar({
  track,
  viewMode,
  activeTopicId,
  onSelectTopic,
}: TopicSidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const countByTopic = (topicId: string): number => {
    if (viewMode === 'notes') {
      return track.studyNotes.filter((n) => n.topicId === topicId).length;
    }
    return track.questions.filter((q) => q.topicId === topicId).length;
  };

  const activeTopicTitle =
    activeTopicId === ALL_TOPICS_ID
      ? 'Tất cả chủ đề'
      : track.topics.find((t) => t.id === activeTopicId)?.title ?? 'Chọn chủ đề';

  function handleSelect(topicId: string) {
    onSelectTopic(topicId);
    setMobileOpen(false);
  }

  const topicListContent = (
    <div className="space-y-1">
      {viewMode === 'questions' && (
        <button
          type="button"
          onClick={() => handleSelect(ALL_TOPICS_ID)}
          aria-current={activeTopicId === ALL_TOPICS_ID ? 'page' : undefined}
          className={`group flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${
            activeTopicId === ALL_TOPICS_ID
              ? 'bg-indigo-500/10 font-semibold text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <span className="truncate">Tất cả chủ đề</span>
          <span
            className={`ml-2 rounded-md px-1.5 py-0.5 font-mono text-[11px] ${
              activeTopicId === ALL_TOPICS_ID
                ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                : 'bg-slate-100 text-slate-500 dark:bg-slate-800/80 dark:text-slate-400'
            }`}
          >
            {track.questions.length}
          </span>
        </button>
      )}

      {track.topics.map((topic, idx) => {
        const isActive = topic.id === activeTopicId;
        const count = countByTopic(topic.id);

        return (
          <button
            key={topic.id}
            type="button"
            onClick={() => handleSelect(topic.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`group flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${
              isActive
                ? 'bg-indigo-500/10 font-semibold text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <span
                className={`font-mono text-[11px] ${
                  isActive
                    ? 'text-indigo-500 dark:text-indigo-400'
                    : 'text-slate-400 dark:text-slate-600'
                }`}
              >
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span className="truncate">{topic.title}</span>
            </span>
            <span
              className={`ml-2 shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[11px] ${
                isActive
                  ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                  : 'bg-slate-100 text-slate-500 dark:bg-slate-800/80 dark:text-slate-400'
              }`}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Mobile compact Topic selector */}
      <div className="mb-5 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 shadow-2xs dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-200"
        >
          <span className="flex items-center gap-2 truncate">
            <Layers className="h-4 w-4 shrink-0 text-indigo-500" />
            <span className="text-slate-500 dark:text-slate-400">Chủ đề:</span>
            <span className="truncate font-semibold">{activeTopicTitle}</span>
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
              mobileOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {mobileOpen && (
          <div className="mt-2 rounded-xl border border-slate-200 bg-white p-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            {topicListContent}
          </div>
        )}
      </div>

      {/* Desktop sticky sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <nav
          aria-label="Chủ đề lý thuyết"
          className="sticky top-32 max-h-[calc(100vh-9rem)] overflow-y-auto pr-2"
        >
          <div className="mb-3 flex items-center gap-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            <Layers className="h-3.5 w-3.5" />
            <span>Chủ đề lý thuyết</span>
          </div>
          {topicListContent}
        </nav>
      </aside>
    </>
  );
}
