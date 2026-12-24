import type { Track } from '../domain/types';

export type TrackViewMode = 'questions' | 'notes';

export const ALL_TOPICS_ID = 'all';

export interface HashRouteState {
  trackId: string;
  viewMode: TrackViewMode;
  topicId: string;
}

export function resolveTopicId(
  track: Track | undefined,
  viewMode: TrackViewMode,
  requestedTopicId?: string
): string {
  if (!track) return ALL_TOPICS_ID;
  const firstTopicId = track.topics[0]?.id ?? ALL_TOPICS_ID;

  if (viewMode === 'notes') {
    const matched = track.topics.find((t) => t.id === requestedTopicId);
    return matched ? matched.id : firstTopicId;
  }

  if (!requestedTopicId || requestedTopicId === ALL_TOPICS_ID) {
    return ALL_TOPICS_ID;
  }

  const matched = track.topics.find((t) => t.id === requestedTopicId);
  return matched ? matched.id : ALL_TOPICS_ID;
}

export function parseHash(hash: string, tracks: Track[]): HashRouteState {
  const defaultTrack = tracks[0];
  const defaultTrackId = defaultTrack?.id ?? '';
  const cleaned = hash.replace(/^#\/?/, '').trim();

  if (!cleaned) {
    return {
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

  return { trackId, viewMode, topicId };
}

export function formatHash(
  trackId: string,
  viewMode: TrackViewMode,
  topicId: string
): string {
  return `#${trackId}/${viewMode}/${topicId}`;
}
