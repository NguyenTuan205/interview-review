import type { Track } from '../domain/types';

export type TrackViewMode = 'questions' | 'notes';

export interface HashRouteState {
  trackId: string;
  viewMode: TrackViewMode;
}

export function parseHash(hash: string, tracks: Track[]): HashRouteState {
  const defaultTrackId = tracks[0]?.id ?? '';
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned) {
    return { trackId: defaultTrackId, viewMode: 'questions' };
  }

  const [rawTrackId, rawViewMode] = cleaned.split('/');
  const matchedTrack = tracks.find((t) => t.id === rawTrackId);
  const trackId = matchedTrack ? matchedTrack.id : defaultTrackId;
  const viewMode: TrackViewMode = rawViewMode === 'notes' ? 'notes' : 'questions';

  return { trackId, viewMode };
}

export function formatHash(trackId: string, viewMode: TrackViewMode): string {
  return `#${trackId}/${viewMode}`;
}
