import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronRight,
  CircleHelp,
  Code2,
  HelpCircle,
  Moon,
  Sun,
} from 'lucide-react';
import { getTracks } from './domain/trackRegistry';
import {
  calculateProgress,
  loadMasteryMap,
  saveMasteryMap,
  setQuestionMastery,
} from './domain/masteryStorage';
import type {
  MasteryMap,
  MasteryStatus,
  Track,
  TrackAccent,
} from './domain/types';
import { StudyNotesPanel } from './components/StudyNotesPanel';
import { QuestionsPanel } from './components/QuestionsPanel';
import { TopicSidebar } from './components/TopicSidebar';
import { ProgressMenu } from './components/ProgressMenu';
import { UserGuideModal } from './components/UserGuideModal';
import { LandingPage } from './components/LandingPage';
import {
  formatHash,
  HOME_HASH,
  parseHash,
  resolveTopicId,
  type TrackViewMode,
} from './utils/hashNavigation';
import { applyTheme, getInitialTheme, type ThemeMode } from './utils/theme';

const ACCENT_INDICATOR: Record<TrackAccent, string> = {
  amber: 'bg-amber-500',
  emerald: 'bg-emerald-500',
  sky: 'bg-sky-500',
  violet: 'bg-teal-500',
  rose: 'bg-rose-500',
  indigo: 'bg-cyan-500',
};

interface AppProps {
  tracks?: Track[];
}

export default function App({ tracks = getTracks() }: AppProps) {
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());
  const [route, setRoute] = useState(() => parseHash(window.location.hash, tracks));
  const [masteryMap, setMasteryMap] = useState<MasteryMap>(() => loadMasteryMap());
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveMasteryMap(masteryMap);
  }, [masteryMap]);

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHash(window.location.hash, tracks));
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [tracks]);

  const activeTrack =
    tracks.find((track) => track.id === route.trackId) ?? tracks[0];

  const allQuestions = useMemo(
    () => tracks.flatMap((track) => track.questions),
    [tracks]
  );

  const overallStats = useMemo(
    () => calculateProgress(allQuestions, masteryMap),
    [allQuestions, masteryMap]
  );

  const activeTrackStats = useMemo(
    () => calculateProgress(activeTrack?.questions ?? [], masteryMap),
    [activeTrack, masteryMap]
  );

  function updateMastery(questionId: string, status: MasteryStatus) {
    setMasteryMap((prev) => setQuestionMastery(prev, questionId, status));
  }

  function navigateTo(trackId: string, viewMode: TrackViewMode, topicId?: string) {
    const targetTrack = tracks.find((t) => t.id === trackId) ?? tracks[0];
    const resolvedTopic = resolveTopicId(targetTrack, viewMode, topicId);
    window.location.hash = formatHash(trackId, viewMode, resolvedTopic);
    setRoute({ page: 'track', trackId, viewMode, topicId: resolvedTopic });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function goHome() {
    window.location.hash = HOME_HASH;
    setRoute((prev) => ({ ...prev, page: 'home' }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
      <div className="flex min-h-screen items-center justify-center p-6 text-neutral-500">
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

  return (
    <div className="min-h-screen bg-[#f7f9f8] text-neutral-900 transition-colors dark:bg-[#111315] dark:text-[#edf0f3]">
      <header className="sticky top-0 z-20 border-b border-neutral-200/80 bg-white/90 backdrop-blur-md dark:border-[#242930] dark:bg-[#14171a]/92">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={goHome}
            aria-label="Về trang chủ Interview Review Hub"
            className="group flex cursor-pointer items-center gap-2.5 rounded-lg py-0.5 pr-2 text-left transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white transition group-hover:bg-emerald-500 dark:bg-emerald-500 dark:text-[#0c1410] dark:group-hover:bg-emerald-400">
              <Code2 className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight transition group-hover:text-emerald-700 sm:text-base dark:group-hover:text-emerald-400">
                Interview Review Hub
              </h1>
              <p className="hidden text-xs text-neutral-500 sm:block dark:text-[#8b949e]">
                Ôn tập lý thuyết & phỏng vấn Intern
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsGuideOpen(true)}
              aria-label="Mở hướng dẫn sử dụng"
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100 dark:border-[#2a2f36] dark:bg-[#1b1f24] dark:text-[#d0d7de] dark:hover:bg-[#232830]"
            >
              <CircleHelp className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="hidden sm:inline">Hướng dẫn</span>
            </button>

            <ProgressMenu
              overallStats={overallStats}
              masteryMap={masteryMap}
              onImportMastery={setMasteryMap}
              onResetMastery={() => setMasteryMap({})}
            />

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === 'dark'
                  ? 'Chuyển sang giao diện sáng'
                  : 'Chuyển sang giao diện tối'
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100 dark:border-[#2a2f36] dark:bg-[#1b1f24] dark:text-[#d0d7de] dark:hover:bg-[#232830]"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>
          </div>
        </div>

        <nav
          aria-label="Interview Tracks"
          className="mx-auto max-w-6xl overflow-x-auto px-4 sm:px-6"
        >
          <div role="tablist" className="flex items-center gap-1">
            {tracks.map((track) => {
              const isActive = route.page === 'track' && track.id === activeTrack.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => selectTrack(track.id)}
                  className={`relative flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'border-emerald-500 text-emerald-700 dark:text-emerald-400'
                      : 'border-transparent text-neutral-600 hover:text-neutral-900 dark:text-[#8b949e] dark:hover:text-[#edf0f3]'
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

      {route.page === 'home' ? (
        <LandingPage
          tracks={tracks}
          masteryMap={masteryMap}
          overallStats={overallStats}
          onEnterTrack={(trackId, viewMode = 'questions') =>
            navigateTo(trackId, viewMode)
          }
          onOpenGuide={() => setIsGuideOpen(true)}
        />
      ) : (
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
          <div className="lg:flex lg:items-start lg:gap-10">
            <TopicSidebar
              track={activeTrack}
              viewMode={route.viewMode}
              activeTopicId={route.topicId}
              masteryMap={masteryMap}
              onSelectTopic={selectTopic}
            />

            <main className="min-w-0 flex-1 max-w-3xl">
              <div className="mb-7 border-b border-neutral-200/80 pb-6 dark:border-[#262b32]">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-[#8b949e]">
                  <span>{activeTrack.title}</span>
                  <ChevronRight className="h-3.5 w-3.5 text-neutral-400 dark:text-[#66707d]" />
                  <span className="text-emerald-600 dark:text-emerald-400">
                    {activeTopic ? activeTopic.title : 'Tất cả chủ đề'}
                  </span>
                </div>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-[#f3f5f7]">
                      {activeTopic ? activeTopic.title : activeTrack.title}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-[#9aa4b2]">
                      {activeTopic?.description ?? activeTrack.subtitle}
                    </p>
                  </div>

                  <div
                    role="tablist"
                    aria-label="Chế độ xem Track"
                    className="inline-flex shrink-0 rounded-lg border border-neutral-200 bg-neutral-100/90 p-1 dark:border-[#2a2f36] dark:bg-[#1a1d21]"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={route.viewMode === 'questions'}
                      onClick={() => selectViewMode('questions')}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                        route.viewMode === 'questions'
                          ? 'bg-white text-emerald-700 shadow-2xs dark:bg-[#242931] dark:text-emerald-300'
                          : 'text-neutral-600 hover:text-neutral-900 dark:text-[#8b949e] dark:hover:text-[#edf0f3]'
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
                          ? 'bg-white text-emerald-700 shadow-2xs dark:bg-[#242931] dark:text-emerald-300'
                          : 'text-neutral-600 hover:text-neutral-900 dark:text-[#8b949e] dark:hover:text-[#edf0f3]'
                      }`}
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>Kiến thức trọng tâm</span>
                    </button>
                  </div>
                </div>

                {/* Clean per-Track progress strip */}
                <div className="mt-4 flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-200 dark:bg-[#22272e]">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                      style={{ width: `${activeTrackStats.percent}%` }}
                    />
                  </div>
                  <span className="shrink-0 font-mono text-xs text-neutral-500 dark:text-[#8b949e]">
                    Đã nắm {activeTrackStats.mastered} / {activeTrackStats.total} câu (
                    {activeTrackStats.percent}%)
                  </span>
                </div>
              </div>

              {route.viewMode === 'notes' ? (
                <StudyNotesPanel
                  notes={visibleNotes}
                  prevTopic={prevTopic}
                  nextTopic={nextTopic}
                  onSelectTopic={selectTopic}
                />
              ) : (
                <QuestionsPanel
                  tracks={tracks}
                  activeTrackId={activeTrack.id}
                  activeTopicId={route.topicId}
                  masteryMap={masteryMap}
                  onUpdateMastery={updateMastery}
                />
              )}
            </main>
          </div>
        </div>
      )}

      <UserGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        totalTracks={tracks.length}
        totalQuestions={allQuestions.length}
      />
    </div>
  );
}
