import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  Code2,
  HelpCircle,
  Moon,
  Sun,
} from 'lucide-react';
import { getTracks } from './domain/trackRegistry';
import type { Track, TrackAccent } from './domain/types';
import { StudyNoteCard } from './components/StudyNoteCard';
import { QuestionCard } from './components/QuestionCard';
import { TopicSidebar } from './components/TopicSidebar';
import {
  ALL_TOPICS_ID,
  formatHash,
  parseHash,
  resolveTopicId,
  type TrackViewMode,
} from './utils/hashNavigation';
import { applyTheme, getInitialTheme, type ThemeMode } from './utils/theme';

const ACCENT_INDICATOR: Record<TrackAccent, string> = {
  amber: 'bg-amber-500',
  emerald: 'bg-emerald-500',
  sky: 'bg-sky-500',
  violet: 'bg-violet-500',
  rose: 'bg-rose-500',
  indigo: 'bg-indigo-500',
};

interface AppProps {
  tracks?: Track[];
}

export default function App({ tracks = getTracks() }: AppProps) {
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());
  const [route, setRoute] = useState(() => parseHash(window.location.hash, tracks));

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHash(window.location.hash, tracks));
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [tracks]);

  const activeTrack =
    tracks.find((track) => track.id === route.trackId) ?? tracks[0];

  const topicTitleMap = useMemo(() => {
    const map = new Map<string, string>();
    if (activeTrack) {
      for (const topic of activeTrack.topics) {
        map.set(topic.id, topic.title);
      }
    }
    return map;
  }, [activeTrack]);

  function navigateTo(trackId: string, viewMode: TrackViewMode, topicId?: string) {
    const targetTrack = tracks.find((t) => t.id === trackId) ?? tracks[0];
    const resolvedTopic = resolveTopicId(targetTrack, viewMode, topicId);
    window.location.hash = formatHash(trackId, viewMode, resolvedTopic);
    setRoute({ trackId, viewMode, topicId: resolvedTopic });
  }

  function selectTrack(trackId: string) {
    navigateTo(trackId, route.viewMode, undefined);
  }

  function selectViewMode(viewMode: TrackViewMode) {
    if (!activeTrack) return;
    navigateTo(activeTrack.id, viewMode, route.topicId);
  }

  function selectTopic(topicId: string) {
    if (!activeTrack) return;
    navigateTo(activeTrack.id, route.viewMode, topicId);
  }

  function toggleTheme() {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }

  if (!activeTrack) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-slate-500">
        Chưa có Track nào được cấu hình.
      </div>
    );
  }

  const activeTopicIndex = activeTrack.topics.findIndex(
    (t) => t.id === route.topicId
  );
  const activeTopic =
    activeTopicIndex >= 0 ? activeTrack.topics[activeTopicIndex] : undefined;
  const prevTopic =
    activeTopicIndex > 0 ? activeTrack.topics[activeTopicIndex - 1] : undefined;
  const nextTopic =
    activeTopicIndex >= 0 && activeTopicIndex < activeTrack.topics.length - 1
      ? activeTrack.topics[activeTopicIndex + 1]
      : undefined;

  const visibleNotes = activeTrack.studyNotes.filter(
    (note) => note.topicId === route.topicId
  );

  const visibleQuestions =
    route.topicId === ALL_TOPICS_ID
      ? activeTrack.questions
      : activeTrack.questions.filter((q) => q.topicId === route.topicId);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Code2 className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight sm:text-base">
                Interview Review Hub
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block dark:text-slate-400">
                Ôn tập lý thuyết & phỏng vấn Intern
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark'
                ? 'Chuyển sang giao diện sáng'
                : 'Chuyển sang giao diện tối'
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-indigo-500" />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>
        </div>

        <nav
          aria-label="Interview Tracks"
          className="mx-auto max-w-6xl overflow-x-auto px-4 sm:px-6"
        >
          <div role="tablist" className="flex items-center gap-1">
            {tracks.map((track) => {
              const isActive = track.id === activeTrack.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => selectTrack(track.id)}
                  className={`relative flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                      : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${ACCENT_INDICATOR[track.accent]}`}
                  />
                  <span className="sm:hidden">{track.shortTitle}</span>
                  <span className="hidden sm:inline">{track.title}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="lg:flex lg:items-start lg:gap-10">
          <TopicSidebar
            track={activeTrack}
            viewMode={route.viewMode}
            activeTopicId={route.topicId}
            onSelectTopic={selectTopic}
          />

          <main className="min-w-0 flex-1 max-w-3xl">
            {/* Clean Breadcrumb + Track Header + Mode Switcher */}
            <div className="mb-8 border-b border-slate-200/80 pb-6 dark:border-slate-800/80">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>{activeTrack.title}</span>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                <span className="text-indigo-600 dark:text-indigo-400">
                  {activeTopic ? activeTopic.title : 'Tất cả chủ đề'}
                </span>
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                    {activeTopic ? activeTopic.title : activeTrack.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {activeTopic?.description ?? activeTrack.subtitle}
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Chế độ xem Track"
                  className="inline-flex shrink-0 rounded-lg border border-slate-200 bg-slate-100/90 p-1 dark:border-slate-800 dark:bg-slate-900"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={route.viewMode === 'questions'}
                    onClick={() => selectViewMode('questions')}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                      route.viewMode === 'questions'
                        ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-800 dark:text-slate-100'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    <span>Câu hỏi phỏng vấn</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={route.viewMode === 'notes'}
                    onClick={() => selectViewMode('notes')}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                      route.viewMode === 'notes'
                        ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-800 dark:text-slate-100'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Kiến thức trọng tâm</span>
                  </button>
                </div>
              </div>
            </div>

            {route.viewMode === 'notes' ? (
              <div>
                {visibleNotes.length > 0 ? (
                  <div className="space-y-10">
                    {visibleNotes.map((note) => (
                      <StudyNoteCard key={note.id} note={note} />
                    ))}
                  </div>
                ) : (
                  <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    Chủ đề này chưa có bài Study Note nào.
                  </p>
                )}

                {/* GeeksforGeeks / Docs-style Prev / Next Topic Footer */}
                <div className="mt-10 grid grid-cols-1 gap-3 border-t border-slate-200/80 pt-6 sm:grid-cols-2 dark:border-slate-800/80">
                  {prevTopic ? (
                    <button
                      type="button"
                      onClick={() => selectTopic(prevTopic.id)}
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
                      onClick={() => selectTopic(nextTopic.id)}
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
            ) : (
              <div className="space-y-4">
                {visibleQuestions.length > 0 ? (
                  visibleQuestions.map((question, idx) => (
                    <QuestionCard
                      key={question.id}
                      question={question}
                      topicTitle={topicTitleMap.get(question.topicId)}
                      index={idx}
                    />
                  ))
                ) : (
                  <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    Chủ đề này chưa có câu hỏi phỏng vấn nào.
                  </p>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
