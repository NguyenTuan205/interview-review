import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronRight,
  CircleHelp,
  Code2,
  HelpCircle,
  Moon,
  RotateCcw,
  Sun,
} from 'lucide-react';
import {
  getCachedTrackById,
  getTrackSummaries,
  loadTrackById,
  toTrackSummary,
} from './domain/trackRegistry';
import {
  calculateProgressFromIds,
  loadMasteryMap,
  saveMasteryMap,
  setQuestionMastery,
} from './domain/masteryStorage';
import type {
  MasteryMap,
  MasteryStatus,
  Track,
  TrackAccent,
  TrackSummary,
} from './domain/types';
import { StudyNotesPanel } from './components/StudyNotesPanel';
import { QuestionsPanel } from './components/QuestionsPanel';
import { TopicSidebar } from './components/TopicSidebar';
import { ProgressMenu } from './components/ProgressMenu';
import { UserGuideModal } from './components/UserGuideModal';
import { LandingPage } from './components/LandingPage';
import { TrackWorkspaceSkeleton } from './components/TrackWorkspaceSkeleton';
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

function getScrollBehavior(): ScrollBehavior {
  if (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  ) {
    return 'auto';
  }
  return 'smooth';
}

interface AppProps {
  /** Optional synchronous tracks injection (used by integration tests). */
  tracks?: Track[];
  /** Optional lightweight summaries injection (used by lazy-load tests). */
  trackSummaries?: TrackSummary[];
  /** Optional async track loader override (used by lazy-load tests). */
  loadTrack?: (trackId: string) => Promise<Track | undefined>;
}

export default function App({
  tracks: injectedTracks,
  trackSummaries: injectedSummaries,
  loadTrack = loadTrackById,
}: AppProps) {
  const summaries = useMemo<TrackSummary[]>(() => {
    if (injectedTracks) {
      return injectedTracks.map(toTrackSummary);
    }
    return injectedSummaries ?? getTrackSummaries();
  }, [injectedTracks, injectedSummaries]);

  const [loadedTrackMap, setLoadedTrackMap] = useState<Record<string, Track>>(
    () => {
      const initial: Record<string, Track> = {};
      if (injectedTracks) {
        for (const track of injectedTracks) {
          initial[track.id] = track;
        }
        return initial;
      }
      if (!injectedSummaries) {
        for (const summary of getTrackSummaries()) {
          const cached = getCachedTrackById(summary.id);
          if (cached) {
            initial[summary.id] = cached;
          }
        }
      }
      return initial;
    }
  );

  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());
  const [route, setRoute] = useState(() =>
    parseHash(window.location.hash, summaries)
  );
  const [masteryMap, setMasteryMap] = useState<MasteryMap>(() =>
    loadMasteryMap()
  );
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [failedTrackIds, setFailedTrackIds] = useState<Record<string, boolean>>({});
  const [isLoadingAllTracks, setIsLoadingAllTracks] = useState(false);

  const isMountedRef = useRef(true);
  const loadedTrackMapRef = useRef(loadedTrackMap);
  const inFlightBatchRef = useRef(0);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    loadedTrackMapRef.current = loadedTrackMap;
  }, [loadedTrackMap]);

  const ensureTrackLoaded = useCallback(
    async (
      trackId: string,
      options?: { markActiveError?: boolean }
    ): Promise<Track | undefined> => {
      if (!trackId) return undefined;
      const existing = loadedTrackMapRef.current[trackId];
      if (existing) {
        return existing;
      }

      const markError = options?.markActiveError ?? true;
      if (markError) {
        setFailedTrackIds((prev) => {
          if (!prev[trackId]) return prev;
          const next = { ...prev };
          delete next[trackId];
          return next;
        });
      }

      try {
        const loaded = await loadTrack(trackId);
        if (!isMountedRef.current) return loaded;

        if (loaded) {
          setLoadedTrackMap((prev) => {
            if (prev[trackId] && prev[loaded.id]) return prev;
            const next = { ...prev, [trackId]: loaded, [loaded.id]: loaded };
            loadedTrackMapRef.current = next;
            return next;
          });
          setFailedTrackIds((prev) => {
            if (!prev[trackId]) return prev;
            const next = { ...prev };
            delete next[trackId];
            return next;
          });
        } else if (markError) {
          setFailedTrackIds((prev) => ({ ...prev, [trackId]: true }));
        }
        return loaded;
      } catch {
        if (isMountedRef.current && markError) {
          setFailedTrackIds((prev) => ({ ...prev, [trackId]: true }));
        }
        return undefined;
      }
    },
    [loadTrack]
  );

  const ensureAllTracksLoaded = useCallback(() => {
    const missingIds = summaries
      .map((summary) => summary.id)
      .filter((id) => !loadedTrackMapRef.current[id]);

    if (missingIds.length === 0) return;

    inFlightBatchRef.current += 1;
    setIsLoadingAllTracks(true);
    void Promise.allSettled(
      missingIds.map((id) => ensureTrackLoaded(id, { markActiveError: false }))
    ).finally(() => {
      inFlightBatchRef.current = Math.max(0, inFlightBatchRef.current - 1);
      if (isMountedRef.current && inFlightBatchRef.current === 0) {
        setIsLoadingAllTracks(false);
      }
    });
  }, [summaries, ensureTrackLoaded]);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveMasteryMap(masteryMap);
  }, [masteryMap]);

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHash(window.location.hash, summaries));
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [summaries]);

  const activeSummary =
    summaries.find((summary) => summary.id === route.trackId) ?? summaries[0];

  useEffect(() => {
    if (route.page !== 'track' || !activeSummary) return;
    if (loadedTrackMap[activeSummary.id] || failedTrackIds[activeSummary.id]) {
      return;
    }
    void ensureTrackLoaded(activeSummary.id, { markActiveError: true });
  }, [route.page, activeSummary, loadedTrackMap, failedTrackIds, ensureTrackLoaded]);

  const activeTrack = activeSummary ? loadedTrackMap[activeSummary.id] : undefined;

  const loadedTracksList = useMemo(
    () =>
      summaries
        .map((summary) => loadedTrackMap[summary.id])
        .filter((track): track is Track => Boolean(track)),
    [summaries, loadedTrackMap]
  );

  const allQuestionIds = useMemo(
    () => summaries.flatMap((summary) => summary.questionIds),
    [summaries]
  );

  const overallStats = useMemo(
    () => calculateProgressFromIds(allQuestionIds, masteryMap),
    [allQuestionIds, masteryMap]
  );

  const activeTrackStats = useMemo(
    () =>
      calculateProgressFromIds(activeSummary?.questionIds ?? [], masteryMap),
    [activeSummary, masteryMap]
  );

  function updateMastery(questionId: string, status: MasteryStatus) {
    setMasteryMap((prev) => setQuestionMastery(prev, questionId, status));
  }

  function navigateTo(
    trackId: string,
    viewMode: TrackViewMode,
    topicId?: string
  ) {
    const targetSummary =
      summaries.find((t) => t.id === trackId) ?? summaries[0];
    const resolvedTopic = resolveTopicId(targetSummary, viewMode, topicId);
    window.location.hash = formatHash(trackId, viewMode, resolvedTopic);
    setRoute({ page: 'track', trackId, viewMode, topicId: resolvedTopic });
    window.scrollTo({ top: 0, behavior: getScrollBehavior() });
  }

  function goHome() {
    window.location.hash = HOME_HASH;
    setRoute((prev) => ({ ...prev, page: 'home' }));
    window.scrollTo({ top: 0, behavior: getScrollBehavior() });
  }

  function selectTrack(trackId: string) {
    navigateTo(trackId, route.viewMode, undefined);
  }

  function selectViewMode(viewMode: TrackViewMode) {
    if (!activeSummary) return;
    navigateTo(activeSummary.id, viewMode, route.topicId);
  }

  function selectTopic(topicId: string) {
    if (!activeSummary) return;
    navigateTo(activeSummary.id, route.viewMode, topicId);
  }

  function toggleTheme() {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }

  if (!activeSummary) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-neutral-500">
        Chưa có Track nào được cấu hình.
      </div>
    );
  }

  const activeTopicIndex = activeSummary.topics.findIndex(
    (t) => t.id === route.topicId
  );
  const activeTopic =
    activeTopicIndex >= 0 ? activeSummary.topics[activeTopicIndex] : undefined;
  const prevTopic =
    activeTopicIndex > 0 ? activeSummary.topics[activeTopicIndex - 1] : undefined;
  const nextTopic =
    activeTopicIndex >= 0 && activeTopicIndex < activeSummary.topics.length - 1
      ? activeSummary.topics[activeTopicIndex + 1]
      : undefined;

  const visibleNotes = activeTrack
    ? activeTrack.studyNotes.filter((note) => note.topicId === route.topicId)
    : [];

  return (
    <div className="min-h-screen bg-[#f7f9f8] text-neutral-900 transition-colors dark:bg-[#111315] dark:text-[#edf0f3]">
      <header className="sticky top-0 z-20 border-b border-neutral-200/80 bg-white/90 backdrop-blur-md dark:border-[#242930] dark:bg-[#14171a]/92">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-6 sm:py-3">
          <button
            type="button"
            onClick={goHome}
            aria-label="Về trang chủ Interview Review Hub"
            className="group flex min-w-0 cursor-pointer items-center gap-2 rounded-lg py-0.5 pr-0.5 text-left transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 sm:gap-2.5 sm:pr-2"
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white transition group-hover:bg-emerald-500 sm:h-8 sm:w-8 dark:bg-emerald-500 dark:text-[#0c1410] dark:group-hover:bg-emerald-400">
              <Code2 className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-[13px] font-bold tracking-tight transition group-hover:text-emerald-700 sm:text-base dark:group-hover:text-emerald-400">
                Interview Review Hub
              </h1>
              <p className="hidden text-xs text-neutral-500 sm:block dark:text-[#8b949e]">
                Ôn tập lý thuyết & phỏng vấn Intern
              </p>
            </div>
          </button>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setIsGuideOpen(true)}
              aria-label="Mở hướng dẫn sử dụng"
              className="inline-flex min-h-10 min-w-10 items-center justify-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 sm:min-h-0 sm:min-w-0 sm:px-3 dark:border-[#2a2f36] dark:bg-[#1b1f24] dark:text-[#d0d7de] dark:hover:bg-[#232830]"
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
              className="inline-flex min-h-10 min-w-10 items-center justify-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 sm:min-h-0 sm:min-w-0 sm:px-3 dark:border-[#2a2f36] dark:bg-[#1b1f24] dark:text-[#d0d7de] dark:hover:bg-[#232830]"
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

        <div className="relative mx-auto max-w-6xl">
          <nav
            aria-label="Interview Tracks"
            className="no-scrollbar overflow-x-auto px-4 sm:px-6"
          >
            <div role="tablist" className="flex items-center gap-1 pr-6 md:pr-0">
              {summaries.map((track) => {
                const isActive =
                  route.page === 'track' && track.id === activeSummary.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => selectTrack(track.id)}
                    className={`relative flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500/60 sm:min-h-0 ${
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
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white/95 to-transparent md:hidden dark:from-[#14171a]/95"
          />
        </div>
      </header>

      {route.page === 'home' ? (
        <LandingPage
          tracks={summaries}
          masteryMap={masteryMap}
          overallStats={overallStats}
          onEnterTrack={(trackId, viewMode = 'questions') =>
            navigateTo(trackId, viewMode)
          }
          onOpenGuide={() => setIsGuideOpen(true)}
        />
      ) : !activeTrack ? (
        failedTrackIds[activeSummary.id] ? (
          <div className="mx-auto max-w-xl px-4 py-16 text-center">
            <div
              role="alert"
              className="rounded-2xl border border-neutral-200 bg-white p-8 dark:border-[#2a2f36] dark:bg-[#1a1d21]"
            >
              <p className="text-sm font-medium text-neutral-700 dark:text-[#d0d7de]">
                Không thể tải dữ liệu cho Track {activeSummary.title}. Vui lòng kiểm
                tra kết nối mạng và thử lại.
              </p>
              <button
                type="button"
                onClick={() => {
                  void ensureTrackLoaded(activeSummary.id, {
                    markActiveError: true,
                  });
                }}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 dark:bg-emerald-500 dark:text-[#0c1410]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Thử tải lại</span>
              </button>
            </div>
          </div>
        ) : (
          <TrackWorkspaceSkeleton
            trackTitle={activeSummary.title}
            viewMode={route.viewMode}
          />
        )
      ) : (
        <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 sm:py-5">
          <div className="lg:flex lg:items-start lg:gap-10">
            <TopicSidebar
              track={activeTrack}
              viewMode={route.viewMode}
              activeTopicId={route.topicId}
              masteryMap={masteryMap}
              onSelectTopic={selectTopic}
            />

            <main className="min-w-0 flex-1 max-w-3xl">
              <div className="mb-4 border-b border-neutral-200/80 pb-4 dark:border-[#262b32]">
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
                      className={`inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 sm:min-h-0 ${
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
                      className={`inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 sm:min-h-0 ${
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
                <div className="mt-3 flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-200 dark:bg-[#22272e]">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                      style={{ width: `${activeTrackStats.percent}%` }}
                    />
                  </div>
                  <span className="shrink-0 font-mono text-xs text-neutral-500 dark:text-[#8b949e]">
                    Đã nắm {activeTrackStats.mastered} / {activeTrackStats.total}{' '}
                    câu ({activeTrackStats.percent}%)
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
                  tracks={loadedTracksList}
                  activeTrackId={activeTrack.id}
                  activeTopicId={route.topicId}
                  masteryMap={masteryMap}
                  onUpdateMastery={updateMastery}
                  isLoadingAllTracks={isLoadingAllTracks}
                  onRequestAllTracks={ensureAllTracksLoaded}
                />
              )}
            </main>
          </div>
        </div>
      )}

      <UserGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        totalTracks={summaries.length}
        totalQuestions={allQuestionIds.length}
      />
    </div>
  );
}
