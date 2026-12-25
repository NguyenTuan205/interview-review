import type { TrackAccent, TrackSummary } from '../domain/types';

const TRACK_ID_DOT_COLORS: Record<string, string> = {
  'java-core': 'bg-orange-500',
  'spring-boot': 'bg-emerald-500',
  'python-core': 'bg-blue-500',
  django: 'bg-teal-500',
  'frontend-web': 'bg-amber-400',
  react: 'bg-cyan-400',
  'backend-fundamentals': 'bg-slate-500 dark:bg-slate-400',
  'database-sql': 'bg-rose-500',
};

const ACCENT_FALLBACK_DOT_COLORS: Record<TrackAccent, string> = {
  amber: 'bg-amber-500',
  emerald: 'bg-emerald-500',
  sky: 'bg-sky-500',
  violet: 'bg-slate-500 dark:bg-slate-400',
  rose: 'bg-rose-500',
  indigo: 'bg-cyan-500',
};

export function getTrackDotClass(
  track: Pick<TrackSummary, 'id' | 'accent'>
): string {
  return (
    TRACK_ID_DOT_COLORS[track.id] ?? ACCENT_FALLBACK_DOT_COLORS[track.accent]
  );
}
