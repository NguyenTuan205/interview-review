import { VALID_DIFFICULTY_TIERS, type Track } from './types';

const trackModules = import.meta.glob<Track>('../data/tracks/*.json', {
  eager: true,
  import: 'default',
});

const loadedTracks: Track[] = Object.values(trackModules).sort(
  (a, b) => a.order - b.order
);

export function getTracks(): Track[] {
  return loadedTracks;
}

export function getTrackById(id: string, tracks: Track[] = loadedTracks): Track | undefined {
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

export function validateTracks(tracks: Track[]): string[] {
  const errors: string[] = [];
  const seenTrackIds = new Set<string>();
  const seenNoteIds = new Set<string>();
  const seenQuestionIds = new Set<string>();

  for (const track of tracks) {
    if (!track.id?.trim()) {
      errors.push('Track missing id');
      continue;
    }

    if (seenTrackIds.has(track.id)) {
      errors.push(`Duplicate track id: ${track.id}`);
    }
    seenTrackIds.add(track.id);

    if (!track.title?.trim()) {
      errors.push(`Track "${track.id}" missing title`);
    }

    for (const note of track.studyNotes) {
      if (!note.id?.trim()) {
        errors.push(`StudyNote in "${track.id}" missing id`);
      } else if (seenNoteIds.has(note.id)) {
        errors.push(`Duplicate studyNote id: ${note.id}`);
      } else {
        seenNoteIds.add(note.id);
      }

      if (!note.title?.trim() || !note.summary?.trim()) {
        errors.push(`StudyNote "${note.id}" in "${track.id}" missing title or summary`);
      }
    }

    for (const q of track.questions) {
      if (!q.id?.trim()) {
        errors.push(`Question in "${track.id}" missing id`);
      } else if (seenQuestionIds.has(q.id)) {
        errors.push(`Duplicate question id: ${q.id}`);
      } else {
        seenQuestionIds.add(q.id);
      }

      if (!q.question?.trim()) {
        errors.push(`Question "${q.id}" missing question prompt`);
      }

      if (!VALID_DIFFICULTY_TIERS.includes(q.difficulty)) {
        errors.push(`Invalid difficulty tier "${String(q.difficulty)}" on question "${q.id}"`);
      }

      if (!q.quickAnswer?.trim()) {
        errors.push(`Missing quickAnswer on question "${q.id}"`);
      }

      if (!q.deepDive?.trim()) {
        errors.push(`Missing deepDive on question "${q.id}"`);
      }

      if (!q.source?.label?.trim() || !isValidHttpUrl(q.source?.url ?? '')) {
        errors.push(`Invalid source URL on question "${q.id}"`);
      }
    }
  }

  return errors;
}
