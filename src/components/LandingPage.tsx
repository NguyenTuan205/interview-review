import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CircleHelp,
  Layers,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  calculateProgressFromIds,
  type ProgressStats,
} from '../domain/masteryStorage';
import type { MasteryMap, TrackSummary } from '../domain/types';
import type { TrackViewMode } from '../utils/hashNavigation';
import { getTrackDotClass } from '../utils/trackAccent';

interface LandingPageProps {
  tracks: TrackSummary[];
  masteryMap: MasteryMap;
  overallStats: ProgressStats;
  onEnterTrack: (trackId: string, viewMode?: TrackViewMode) => void;
  onOpenGuide: () => void;
}

export function LandingPage({
  tracks,
  masteryMap,
  overallStats,
  onEnterTrack,
  onOpenGuide,
}: LandingPageProps) {
  const totalTopics = tracks.reduce((sum, track) => sum + track.topics.length, 0);
  const totalNotes = tracks.reduce((sum, track) => sum + track.noteCount, 0);

  const recommendedTrack =
    tracks.find((track) => {
      const stats = calculateProgressFromIds(track.questionIds, masteryMap);
      return stats.mastered < stats.total;
    }) ?? tracks[0];

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      {/* Hero section */}
      <section className="relative overflow-hidden rounded-2xl border border-border-subtle bg-surface px-6 py-10 shadow-xs sm:px-10 sm:py-12">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {tracks.length} Tracks • {totalTopics} Chủ đề • {overallStats.total} Câu hỏi chọn lọc
            </span>
          </div>

          <h2 className="mt-4 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Ôn tập phỏng vấn Intern bài bản —{' '}
            <span className="text-emerald-600 dark:text-emerald-400">
              chắc lý thuyết, nhanh phản xạ
            </span>
          </h2>

          <p className="mt-4 text-base leading-relaxed text-ink-secondary">
            Tổng hợp kiến thức trọng tâm và câu hỏi phỏng vấn thực tế cho Java/Spring Boot,
            Python/Django, Frontend/React, Backend & Database. Học theo từng chủ đề lý thuyết,
            luyện trả lời 30 giây qua Flashcard và tự theo dõi tiến độ ngay trên trình duyệt.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            {recommendedTrack && (
              <button
                type="button"
                onClick={() => onEnterTrack(recommendedTrack.id, 'questions')}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-500 dark:bg-emerald-500 dark:text-[#0c1410] dark:hover:bg-emerald-400"
              >
                <span>
                  {overallStats.mastered > 0
                    ? `Tiếp tục ôn ${recommendedTrack.title}`
                    : 'Bắt đầu ôn ngay'}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={onOpenGuide}
              className="inline-flex items-center gap-2 rounded-xl border border-border-default bg-surface px-4 py-2.5 text-sm font-medium text-neutral-700 transition hover:bg-surface-hover dark:bg-surface-subtle dark:text-[#d0d7de]"
            >
              <CircleHelp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <span>Xem hướng dẫn sử dụng</span>
            </button>
          </div>

          {overallStats.mastered > 0 && (
            <div className="mt-7 max-w-md rounded-xl border border-border-subtle bg-surface-subtle p-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-neutral-700 dark:text-[#d0d7de]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                  Tiến độ tổng thể của bạn
                </span>
                <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                  {overallStats.mastered}/{overallStats.total} ({overallStats.percent}%)
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-surface-elevated">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${overallStats.percent}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Feature highlights */}
      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border-subtle bg-surface p-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-ink">
            {totalNotes} bài Kiến thức trọng tâm
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
            Chia rõ theo từng chủ đề lý thuyết kèm bảng so sánh, code mẫu có highlight và danh sách
            lỗi hay gặp.
          </p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface p-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
            <Layers className="h-4 w-4" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-ink">
            Flashcard 30s & Phím tắt
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
            Lật thẻ bằng Space, chuyển câu bằng ← / →, xáo bài, lọc câu chưa thuộc và có sẵn câu
            hỏi Follow-up từ interviewer.
          </p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface p-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-ink">
            Tiến độ cá nhân & Tìm không dấu
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
            Lưu tiến độ riêng trên trình duyệt (<code className="font-mono">localStorage</code>), hỗ
            trợ Export/Import JSON và tìm kiếm tiếng Việt không dấu xuyên suốt {tracks.length}{' '}
            Tracks.
          </p>
        </div>
      </section>

      {/* Tracks catalog grid */}
      <section className="mt-10" aria-labelledby="tracks-catalog-heading">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3
              id="tracks-catalog-heading"
              className="text-lg font-bold tracking-tight text-ink"
            >
              Chọn Track để bắt đầu ôn tập
            </h3>
            <p className="text-xs text-ink-muted">
              Mỗi Track bao gồm lý thuyết nền tảng theo Topic và bộ Flashcard phỏng vấn thực chiến.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
            <Search className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
            Có thể chuyển nhanh bằng thanh tab phía trên
          </span>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tracks.map((track) => {
            const stats = calculateProgressFromIds(track.questionIds, masteryMap);
            return (
              <div
                key={track.id}
                className="group flex flex-col justify-between rounded-xl border border-border-subtle bg-surface p-5 transition hover:border-emerald-500/50 hover:shadow-sm dark:hover:border-emerald-500/45"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-ink">
                      <span className={`h-2.5 w-2.5 rounded-full ${getTrackDotClass(track)}`} />
                      {track.title}
                    </span>
                    <span className="font-mono text-[11px] text-ink-muted">
                      {stats.percent}%
                    </span>
                  </div>

                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
                    {track.subtitle}
                  </p>

                  <div className="mt-3 flex items-center gap-2 text-[11px] text-ink-muted">
                    <span>{track.topics.length} chủ đề</span>
                    <span>•</span>
                    <span>{track.questionIds.length} câu hỏi</span>
                  </div>

                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-neutral-200/90 dark:bg-surface-elevated">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                      style={{ width: `${stats.percent}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-border-subtle pt-3.5">
                  <button
                    type="button"
                    onClick={() => onEnterTrack(track.id, 'questions')}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600/10 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-600 hover:text-white dark:bg-emerald-500/12 dark:text-emerald-300 dark:hover:bg-emerald-500 dark:hover:text-[#0c1410]"
                  >
                    <span>Luyện Flashcard</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onEnterTrack(track.id, 'notes')}
                    className="inline-flex items-center justify-center rounded-lg border border-border-default px-2.5 py-1.5 text-xs font-medium text-ink-secondary transition hover:bg-surface-hover hover:text-ink"
                  >
                    Lý thuyết
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
