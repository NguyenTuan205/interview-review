import { trackFileById, trackManifest } from 'virtual:tracks-manifest';
import {
  VALID_DIFFICULTY_TIERS,
  VALID_TRACK_ACCENTS,
  type Track,
  type TrackSummary,
} from './types';
import { ALL_TOPICS_ID } from '../utils/hashNavigation';

const trackLoaders = import.meta.glob<Track>('../data/tracks/*.json', {
  eager: false,
  import: 'default',
});

const loaderByFilename = new Map<string, () => Promise<Track>>();
const loaderByStem = new Map<string, () => Promise<Track>>();
for (const [modulePath, loader] of Object.entries(trackLoaders)) {
  const match = modulePath.match(/\/([^/]+\.json)$/);
  if (match?.[1]) {
    loaderByFilename.set(match[1], loader);
    loaderByStem.set(match[1].replace(/\.json$/, ''), loader);
  }
}

function getLoaderForTrackId(id: string): (() => Promise<Track>) | undefined {
  const mappedFile = trackFileById[id];
  if (mappedFile) {
    return loaderByFilename.get(mappedFile);
  }
  return loaderByStem.get(id);
}

const trackCache = new Map<string, Track>();
const inFlightLoads = new Map<string, Promise<Track | undefined>>();

export function getTrackSummaries(): TrackSummary[] {
  return trackManifest;
}

export function toTrackSummary(track: Track): TrackSummary {
  return {
    id: track.id,
    order: track.order,
    title: track.title,
    shortTitle: track.shortTitle,
    subtitle: track.subtitle,
    accent: track.accent,
    topics: track.topics,
    noteCount: track.studyNotes.length,
    questionIds: track.questions.map((q) => q.id),
  };
}

export function getCachedTrackById(id: string): Track | undefined {
  return trackCache.get(id);
}

export async function loadTrackById(id: string): Promise<Track | undefined> {
  const cached = trackCache.get(id);
  if (cached) {
    return cached;
  }

  const existingPromise = inFlightLoads.get(id);
  if (existingPromise) {
    return existingPromise;
  }

  const loader = getLoaderForTrackId(id);
  if (!loader) {
    return undefined;
  }

  const promise = loader()
    .then((track) => {
      if (track) {
        trackCache.set(track.id, track);
        if (track.id !== id) {
          trackCache.set(id, track);
        }
      }
      return track;
    })
    .finally(() => {
      inFlightLoads.delete(id);
    });

  inFlightLoads.set(id, promise);
  return promise;
}

export async function loadAllTracks(): Promise<Track[]> {
  const ids =
    trackManifest.length > 0
      ? trackManifest.map((summary) => summary.id)
      : Array.from(loaderByStem.keys());

  const settled = await Promise.allSettled(ids.map((id) => loadTrackById(id)));
  const loaded: Track[] = [];
  for (const result of settled) {
    if (result.status === 'fulfilled' && result.value) {
      loaded.push(result.value);
    }
  }
  return loaded.sort((a, b) => a.order - b.order);
}

export function getTrackById(
  id: string,
  tracks: readonly Track[]
): Track | undefined {
  return tracks.find((track) => track.id === id);
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function checkUniqueId(
  id: string | undefined,
  seen: Set<string>,
  label: string,
  errors: string[]
): boolean {
  if (!id?.trim()) {
    errors.push(`${label} missing id`);
    return false;
  }
  if (seen.has(id)) {
    errors.push(`Duplicate ${label} id: ${id}`);
    return false;
  }
  seen.add(id);
  return true;
}

export function validateTracks(tracks: Track[]): string[] {
  const errors: string[] = [];
  const seenTrackIds = new Set<string>();
  const seenNoteIds = new Set<string>();
  const seenQuestionIds = new Set<string>();

  for (const track of tracks) {
    if (!checkUniqueId(track?.id, seenTrackIds, 'track', errors)) {
      continue;
    }

    if (track.id.includes('/')) {
      errors.push(`Track "${track.id}" id must not contain "/"`);
    }

    if (typeof track.order !== 'number' || Number.isNaN(track.order)) {
      errors.push(`Track "${track.id}" missing valid numeric order`);
    }

    if (!track.title?.trim()) {
      errors.push(`Track "${track.id}" missing title`);
    }

    if (!VALID_TRACK_ACCENTS.includes(track.accent)) {
      errors.push(`Track "${track.id}" has invalid accent "${String(track.accent)}"`);
    }

    const validTopicIds = new Set<string>();
    const hasTopicsArray = Array.isArray(track.topics) && track.topics.length > 0;
    if (!hasTopicsArray) {
      errors.push(`Track "${track.id}" missing topics array`);
    } else {
      for (const topic of track.topics) {
        if (topic?.id === ALL_TOPICS_ID) {
          errors.push(`Topic in "${track.id}" uses reserved id "${ALL_TOPICS_ID}"`);
        } else if (topic?.id?.includes('/')) {
          errors.push(`Topic "${topic.id}" in "${track.id}" id must not contain "/"`);
        } else {
          checkUniqueId(topic?.id, validTopicIds, 'topic', errors);
        }

        if (!topic?.title?.trim()) {
          errors.push(`Topic "${topic?.id ?? 'unknown'}" in "${track.id}" missing title`);
        }
      }
    }

    if (!Array.isArray(track.studyNotes)) {
      errors.push(`Track "${track.id}" missing studyNotes array`);
    } else {
      for (const note of track.studyNotes) {
        checkUniqueId(note?.id, seenNoteIds, 'studyNote', errors);
        if (!note?.topicId?.trim() || (hasTopicsArray && !validTopicIds.has(note.topicId))) {
          errors.push(`StudyNote "${note?.id ?? 'unknown'}" in "${track.id}" references unknown topicId "${String(note?.topicId)}"`);
        }
        if (!note?.title?.trim() || !note?.summary?.trim()) {
          errors.push(`StudyNote "${note?.id ?? 'unknown'}" in "${track.id}" missing title or summary`);
        }
        if (!Array.isArray(note?.keyPoints) || !Array.isArray(note?.pitfalls)) {
          errors.push(`StudyNote "${note?.id ?? 'unknown'}" in "${track.id}" missing keyPoints or pitfalls array`);
        }
        if (note?.sections !== undefined) {
          if (!Array.isArray(note.sections)) {
            errors.push(`StudyNote "${note?.id ?? 'unknown'}" in "${track.id}" has invalid sections (expected array)`);
          } else {
            for (let i = 0; i < note.sections.length; i++) {
              const section = note.sections[i];
              if (!section?.heading?.trim() || !section?.content?.trim()) {
                errors.push(
                  `StudyNote "${note?.id ?? 'unknown'}" section[${i}] in "${track.id}" missing heading or content`
                );
              }
            }
          }
        }
      }
    }

    if (!Array.isArray(track.questions)) {
      errors.push(`Track "${track.id}" missing questions array`);
    } else {
      for (const q of track.questions) {
        checkUniqueId(q?.id, seenQuestionIds, 'question', errors);

        if (!q?.topicId?.trim() || (hasTopicsArray && !validTopicIds.has(q.topicId))) {
          errors.push(`Question "${q?.id ?? 'unknown'}" in "${track.id}" references unknown topicId "${String(q?.topicId)}"`);
        }

        if (!q?.question?.trim()) {
          errors.push(`Question "${q?.id ?? 'unknown'}" missing question prompt`);
        }

        if (!VALID_DIFFICULTY_TIERS.includes(q?.difficulty)) {
          errors.push(`Invalid difficulty tier "${String(q?.difficulty)}" on question "${q?.id ?? 'unknown'}"`);
        }

        if (!q?.quickAnswer?.trim()) {
          errors.push(`Missing quickAnswer on question "${q?.id ?? 'unknown'}"`);
        }

        if (!q?.deepDive?.trim()) {
          errors.push(`Missing deepDive on question "${q?.id ?? 'unknown'}"`);
        }

        if (!Array.isArray(q?.tags) || !Array.isArray(q?.followUps)) {
          errors.push(`Question "${q?.id ?? 'unknown'}" missing tags or followUps array`);
        }

        if (!q?.source?.label?.trim() || !isValidHttpUrl(q?.source?.url ?? '')) {
          errors.push(`Invalid source URL on question "${q?.id ?? 'unknown'}"`);
        }
      }
    }
  }

  return errors;
}
