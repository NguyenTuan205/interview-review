import { useEffect, useState } from 'react';
import { BookOpen, Code2, HelpCircle, Moon, Sun } from 'lucide-react';
import { getTracks } from './domain/trackRegistry';
import type { Track, TrackAccent } from './domain/types';
import { StudyNoteCard } from './components/StudyNoteCard';
import { QuestionCard } from './components/QuestionCard';
import { formatHash, parseHash, type TrackViewMode } from './utils/hashNavigation';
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

  function navigateTo(trackId: string, viewMode: TrackViewMode) {
    window.location.hash = formatHash(trackId, viewMode);
    setRoute({ trackId, viewMode });
  }

  function selectTrack(trackId: string) {
    navigateTo(trackId, route.viewMode);
  }

  function selectViewMode(viewMode: TrackViewMode) {
    if (!activeTrack) return;
    navigateTo(activeTrack.id, viewMode);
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

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
              <Code2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight sm:text-base">
                Backend Intern Interview Hub
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Java (Spring Boot) • Python (Django) • CS Fundamentals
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
                <Sun className="h-4 w-4 text-amber-400" />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-indigo-500" />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>
        </div>

        <nav
          aria-label="Interview Tracks"
          className="mx-auto max-w-5xl overflow-x-auto px-4 sm:px-6"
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
                  <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    {track.questions.length}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        <section className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {activeTrack.title}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {activeTrack.subtitle}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Chế độ xem Track"
            className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900"
          >
            <button
              type="button"
              role="tab"
              aria-selected={route.viewMode === 'questions'}
              onClick={() => selectViewMode('questions')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                route.viewMode === 'questions'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>Câu hỏi phỏng vấn ({activeTrack.questions.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={route.viewMode === 'notes'}
              onClick={() => selectViewMode('notes')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                route.viewMode === 'notes'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Kiến thức trọng tâm ({activeTrack.studyNotes.length})</span>
            </button>
          </div>
        </section>

        {route.viewMode === 'notes' ? (
          <div className="space-y-5">
            {activeTrack.studyNotes.map((note, idx) => (
              <StudyNoteCard key={note.id} note={note} index={idx} />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {activeTrack.questions.map((question, idx) => (
              <QuestionCard key={question.id} question={question} index={idx} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
