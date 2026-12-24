import type { Track } from '../domain/types';

export type TrackViewMode = 'questions' | 'notes';
export type AppPage = 'home' | 'track';

export const ALL_TOPICS_ID = 'all';
export const HOME_HASH = '#home';

export interface HashRouteState {
  page: AppPage;
  trackId: string;
  viewMode: TrackViewMode;
  topicId: string;
}

export interface TrackNavigationMeta {
  id: string;
  topics: Track['topics'];
}

export function resolveTopicId(
  track: TrackNavigationMeta | undefined,
  viewMode: TrackViewMode,
  requestedTopicId?: string
): string {
  if (!track) return ALL_TOPICS_ID;
  const fallback =
    viewMode === 'notes' ? (track.topics[0]?.id ?? ALL_TOPICS_ID) : ALL_TOPICS_ID;

  if (!requestedTopicId || requestedTopicId === ALL_TOPICS_ID) {
    return fallback;
  }

  const matched = track.topics.find((t) => t.id === requestedTopicId);
  return matched ? matched.id : fallback;
}

export function parseHash(
  hash: string,
  tracks: readonly TrackNavigationMeta[]
): HashRouteState {
  const defaultTrack = tracks[0];
  const defaultTrackId = defaultTrack?.id ?? '';
  const cleaned = hash.replace(/^#\/?/, '').trim();

  if (!cleaned || cleaned === 'home') {
    return {
      page: 'home',
      trackId: defaultTrackId,
      viewMode: 'questions',
      topicId: resolveTopicId(defaultTrack, 'questions', ALL_TOPICS_ID),
    };
  }

  const [rawTrackId, rawViewMode, rawTopicId] = cleaned.split('/');
  const matchedTrack = tracks.find((t) => t.id === rawTrackId) ?? defaultTrack;
  const trackId = matchedTrack?.id ?? defaultTrackId;
  const viewMode: TrackViewMode = rawViewMode === 'notes' ? 'notes' : 'questions';
  const topicId = resolveTopicId(matchedTrack, viewMode, rawTopicId);

  return { page: 'track', trackId, viewMode, topicId };
}

export function formatHash(
  trackId: string,
  viewMode: TrackViewMode,
  topicId: string
): string {
  return `#${trackId}/${viewMode}/${topicId}`;
}
