import { getQuestionMastery } from './masteryStorage';
import type {
  DifficultyTier,
  InterviewQuestion,
  MasteryMap,
  MasteryStatus,
  Track,
} from './types';
import { ALL_TOPICS_ID } from '../utils/hashNavigation';

export type SearchScope = 'track' | 'all';
export type MasteryFilterValue = 'all' | 'unmastered' | MasteryStatus;

export interface QuestionFilterCriteria {
  query: string;
  scope: SearchScope;
  difficulty: DifficultyTier | 'all';
  mastery: MasteryFilterValue;
}

export interface FilteredQuestionEntry {
  question: InterviewQuestion;
  trackTitle: string;
  topicTitle: string;
}

export const DEFAULT_FILTER_CRITERIA: QuestionFilterCriteria = {
  query: '',
  scope: 'track',
  difficulty: 'all',
  mastery: 'all',
};

export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatEntryContextLabel(
  entry: FilteredQuestionEntry,
  showTrackLabel: boolean
): string {
  return showTrackLabel
    ? `${entry.trackTitle} • ${entry.topicTitle}`
    : entry.topicTitle;
}

export function hasActiveFilters(criteria: QuestionFilterCriteria): boolean {
  return (
    criteria.query.trim().length > 0 ||
    criteria.scope !== 'track' ||
    criteria.difficulty !== 'all' ||
    criteria.mastery !== 'all'
  );
}

function matchesMastery(
  status: MasteryStatus,
  filter: MasteryFilterValue
): boolean {
  if (filter === 'all') return true;
  if (filter === 'unmastered') return status !== 'Đã nắm';
  return status === filter;
}

export function filterQuestions(
  tracks: Track[],
  activeTrackId: string,
  activeTopicId: string,
  masteryMap: MasteryMap,
  criteria: QuestionFilterCriteria
): FilteredQuestionEntry[] {
  const normalizedQuery = normalizeSearchText(criteria.query);
  const targetTracks =
    criteria.scope === 'all'
      ? tracks
      : tracks.filter((track) => track.id === activeTrackId);

  const results: FilteredQuestionEntry[] = [];

  for (const track of targetTracks) {
    const topicTitleById = new Map<string, string>();
    for (const topic of track.topics) {
      topicTitleById.set(topic.id, topic.title);
    }

    for (const question of track.questions) {
      if (
        criteria.scope === 'track' &&
        activeTopicId !== ALL_TOPICS_ID &&
        question.topicId !== activeTopicId
      ) {
        continue;
      }

      if (
        criteria.difficulty !== 'all' &&
        question.difficulty !== criteria.difficulty
      ) {
        continue;
      }

      const masteryStatus = getQuestionMastery(masteryMap, question.id);
      if (!matchesMastery(masteryStatus, criteria.mastery)) {
        continue;
      }

      const topicTitle = topicTitleById.get(question.topicId) ?? '';

      if (normalizedQuery) {
        const searchable = normalizeSearchText(
          [
            question.question,
            topicTitle,
            question.tags.join(' '),
            question.quickAnswer,
            question.deepDive,
          ].join(' ')
        );
        if (!searchable.includes(normalizedQuery)) {
          continue;
        }
      }

      results.push({
        question,
        trackTitle: track.title,
        topicTitle,
      });
    }
  }

  return results;
}
