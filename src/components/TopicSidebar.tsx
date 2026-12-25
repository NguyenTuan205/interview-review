import { useEffect, useState } from 'react';
import { ChevronDown, Layers } from 'lucide-react';
import type { MasteryMap, Track } from '../domain/types';
import { calculateProgress } from '../domain/masteryStorage';
import { ALL_TOPICS_ID, type TrackViewMode } from '../utils/hashNavigation';

interface TopicNavItemProps {
  label: string;
  indexLabel?: string;
  badgeText: string;
  progressPercent?: number;
  isActive: boolean;
  onClick: () => void;
}

function TopicNavItem({
  label,
  indexLabel,
  badgeText,
  progressPercent,
  isActive,
  onClick,
}: TopicNavItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={isActive ? 'page' : undefined}
      className={`group flex min-h-11 w-full flex-col justify-center rounded-lg px-3 py-2 text-left text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 lg:min-h-0 ${
        isActive
          ? 'bg-emerald-500/12 font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
          : 'text-neutral-600 hover:bg-neutral-200/60 hover:text-neutral-900 dark:text-[#9aa4b2] dark:hover:bg-[#1c2026] dark:hover:text-[#edf0f3]'
      }`}
    >
      <div className="flex w-full items-start justify-between gap-2">
        <span className="flex min-w-0 items-start gap-2.5">
          {indexLabel && (
            <span
              className={`mt-0.5 shrink-0 font-mono text-[11px] ${
                isActive
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-neutral-400 dark:text-[#66707d]'
              }`}
            >
              {indexLabel}
            </span>
          )}
          <span className="line-clamp-2 leading-snug">{label}</span>
        </span>
        <span
          className={`ml-2 shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[11px] ${
            isActive
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
              : 'bg-neutral-200/70 text-neutral-500 dark:bg-[#22272e] dark:text-[#8b949e]'
          }`}
        >
          {badgeText}
        </span>
      </div>
      {typeof progressPercent === 'number' && (
        <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-neutral-200/80 dark:bg-[#242931]">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      )}
    </button>
  );
}

interface TopicSidebarProps {
  track: Track;
  viewMode: TrackViewMode;
  activeTopicId: string;
  masteryMap: MasteryMap;
  onSelectTopic: (topicId: string) => void;
}

export function TopicSidebar({
  track,
  viewMode,
  activeTopicId,
  masteryMap,
  onSelectTopic,
}: TopicSidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [track.id, viewMode]);

  const trackProgress = calculateProgress(track.questions, masteryMap);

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
        <TopicNavItem
          label="Tất cả chủ đề"
          badgeText={`${trackProgress.mastered}/${trackProgress.total}`}
          progressPercent={trackProgress.percent}
          isActive={activeTopicId === ALL_TOPICS_ID}
          onClick={() => handleSelect(ALL_TOPICS_ID)}
        />
      )}

      {track.topics.map((topic, idx) => {
        if (viewMode === 'notes') {
          const noteCount = track.studyNotes.filter(
            (n) => n.topicId === topic.id
          ).length;
          return (
            <TopicNavItem
              key={topic.id}
              label={topic.title}
              indexLabel={String(idx + 1).padStart(2, '0')}
              badgeText={String(noteCount)}
              isActive={topic.id === activeTopicId}
              onClick={() => handleSelect(topic.id)}
            />
          );
        }

        const topicQuestions = track.questions.filter(
          (q) => q.topicId === topic.id
        );
        const topicProgress = calculateProgress(topicQuestions, masteryMap);
        return (
          <TopicNavItem
            key={topic.id}
            label={topic.title}
            indexLabel={String(idx + 1).padStart(2, '0')}
            badgeText={`${topicProgress.mastered}/${topicProgress.total}`}
            progressPercent={topicProgress.percent}
            isActive={topic.id === activeTopicId}
            onClick={() => handleSelect(topic.id)}
          />
        );
      })}
    </div>
  );

  return (
    <>
      <div className="mb-5 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          className="flex min-h-11 w-full items-center justify-between rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-800 shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 dark:border-[#2a2f36] dark:bg-[#1a1d21] dark:text-[#edf0f3]"
        >
          <span className="flex items-center gap-2 truncate">
            <Layers className="h-4 w-4 shrink-0 text-emerald-500" />
            <span className="text-neutral-500 dark:text-[#8b949e]">Chủ đề:</span>
            <span className="truncate font-semibold">{activeTopicTitle}</span>
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-neutral-400 transition-transform ${
              mobileOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {mobileOpen && (
          <div className="mt-2 rounded-xl border border-neutral-200 bg-white p-2.5 shadow-sm dark:border-[#2a2f36] dark:bg-[#1a1d21]">
            {topicListContent}
          </div>
        )}
      </div>

      <aside className="hidden w-72 shrink-0 lg:block">
        <nav
          aria-label="Chủ đề lý thuyết"
          className="sticky top-32 max-h-[calc(100vh-9rem)] overflow-y-auto pr-2"
        >
          <div className="mb-3 flex items-center gap-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-[#76808d]">
            <Layers className="h-3.5 w-3.5 text-emerald-500/80" />
            <span>Chủ đề lý thuyết</span>
          </div>
          {topicListContent}
        </nav>
      </aside>
    </>
  );
}
