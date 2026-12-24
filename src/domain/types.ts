export type DifficultyTier = 'Cơ bản' | 'Hay hỏi' | 'Đào sâu';

export type TrackAccent = 'amber' | 'emerald' | 'sky' | 'violet' | 'rose' | 'indigo';

export type CodeLanguage = 'java' | 'python' | 'sql' | 'bash' | 'json';

export interface CodeSnippet {
  language: CodeLanguage;
  title?: string;
  code: string;
}

export interface ComparisonTable {
  headers: string[];
  rows: string[][];
}

export interface Topic {
  id: string;
  title: string;
  description?: string;
}

export interface StudyNote {
  id: string;
  topicId: string;
  title: string;
  summary: string;
  keyPoints: string[];
  comparisonTable?: ComparisonTable;
  codeSnippet?: CodeSnippet;
  pitfalls: string[];
}

export interface QuestionSource {
  label: string;
  url: string;
}

export interface InterviewQuestion {
  id: string;
  topicId: string;
  question: string;
  difficulty: DifficultyTier;
  tags: string[];
  quickAnswer: string;
  deepDive: string;
  codeSnippet?: CodeSnippet;
  followUps: string[];
  source: QuestionSource;
}

export interface Track {
  id: string;
  order: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  accent: TrackAccent;
  topics: Topic[];
  studyNotes: StudyNote[];
  questions: InterviewQuestion[];
}

export const VALID_DIFFICULTY_TIERS: readonly DifficultyTier[] = [
  'Cơ bản',
  'Hay hỏi',
  'Đào sâu',
] as const;

export const VALID_TRACK_ACCENTS: readonly TrackAccent[] = [
  'amber',
  'emerald',
  'sky',
  'violet',
  'rose',
  'indigo',
] as const;
