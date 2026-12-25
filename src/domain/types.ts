export type DifficultyTier = 'Cơ bản' | 'Hay hỏi' | 'Đào sâu';

export type MasteryStatus = 'Chưa biết' | 'Đang ôn' | 'Đã nắm';

export type MasteryMap = Record<string, MasteryStatus>;

export type TrackAccent = 'amber' | 'emerald' | 'sky' | 'violet' | 'rose' | 'indigo';

export type CodeLanguage =
  | 'java'
  | 'python'
  | 'sql'
  | 'javascript'
  | 'typescript'
  | 'html'
  | 'css'
  | 'bash'
  | 'json';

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

export interface StudyNoteSection {
  heading: string;
  content: string;
  codeSnippet?: CodeSnippet;
}

export interface StudyNote {
  id: string;
  topicId: string;
  title: string;
  summary: string;
  sections?: StudyNoteSection[];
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

export interface TrackSummary
  extends Pick<
    Track,
    'id' | 'order' | 'title' | 'shortTitle' | 'subtitle' | 'accent' | 'topics'
  > {
  noteCount: number;
  questionIds: string[];
}

export const VALID_DIFFICULTY_TIERS: readonly DifficultyTier[] = [
  'Cơ bản',
  'Hay hỏi',
  'Đào sâu',
] as const;

export const VALID_MASTERY_STATUSES: readonly MasteryStatus[] = [
  'Chưa biết',
  'Đang ôn',
  'Đã nắm',
] as const;

export const VALID_TRACK_ACCENTS: readonly TrackAccent[] = [
  'amber',
  'emerald',
  'sky',
  'violet',
  'rose',
  'indigo',
] as const;
