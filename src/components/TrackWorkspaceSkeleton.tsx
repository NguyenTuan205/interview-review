import type { TrackViewMode } from '../utils/hashNavigation';

interface TrackWorkspaceSkeletonProps {
  trackTitle?: string;
  viewMode: TrackViewMode;
}

export function TrackWorkspaceSkeleton({
  trackTitle,
  viewMode,
}: TrackWorkspaceSkeletonProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={
        trackTitle
          ? `Đang tải nội dung Track ${trackTitle}`
          : 'Đang tải nội dung Track'
      }
      className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8"
    >
      <div aria-hidden="true" className="lg:flex lg:items-start lg:gap-10">
        {/* Mobile topic selector skeleton */}
        <div className="mb-5 lg:hidden">
          <div className="h-11 w-full animate-pulse rounded-xl border border-neutral-200/80 bg-white dark:border-[#262b32] dark:bg-[#1a1d21]" />
        </div>

        {/* Desktop sidebar skeleton */}
        <div className="hidden w-64 shrink-0 space-y-3 lg:block">
          <div className="h-4 w-28 animate-pulse rounded bg-neutral-200 dark:bg-[#232830]" />
          <div className="space-y-2 pt-1">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-10 animate-pulse rounded-lg bg-neutral-200/80 dark:bg-[#1a1d21]"
              />
            ))}
          </div>
        </div>

        {/* Main workspace skeleton */}
        <div className="min-w-0 flex-1 max-w-3xl">
          <div className="mb-7 space-y-4 border-b border-neutral-200/80 pb-6 dark:border-[#262b32]">
            <div className="h-3.5 w-44 animate-pulse rounded bg-neutral-200 dark:bg-[#232830]" />
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-2">
                <div className="h-7 w-56 animate-pulse rounded-lg bg-neutral-200 dark:bg-[#232830]" />
                <div className="h-4 w-80 max-w-full animate-pulse rounded bg-neutral-200/70 dark:bg-[#1e232a]" />
              </div>
              <div className="h-9 w-56 animate-pulse rounded-lg bg-neutral-200/80 dark:bg-[#1e232a]" />
            </div>
            <div className="h-1.5 w-full animate-pulse rounded-full bg-neutral-200 dark:bg-[#22272e]" />
          </div>

          {viewMode === 'notes' ? (
            <div className="space-y-4 rounded-2xl border border-neutral-200/80 bg-white p-6 dark:border-[#262b32] dark:bg-[#1a1d21]">
              <div className="h-6 w-3/4 animate-pulse rounded bg-neutral-200 dark:bg-[#232830]" />
              <div className="space-y-2">
                <div className="h-4 w-full animate-pulse rounded bg-neutral-200/70 dark:bg-[#20252d]" />
                <div className="h-4 w-11/12 animate-pulse rounded bg-neutral-200/70 dark:bg-[#20252d]" />
                <div className="h-4 w-4/5 animate-pulse rounded bg-neutral-200/70 dark:bg-[#20252d]" />
              </div>
              <div className="h-32 w-full animate-pulse rounded-xl bg-neutral-100 dark:bg-[#14171a]" />
            </div>
          ) : (
            <div className="space-y-5">
              {/* Filter bar skeleton */}
              <div className="h-24 w-full animate-pulse rounded-xl border border-neutral-200/80 bg-white dark:border-[#262b32] dark:bg-[#1a1d21]" />
              {/* Flashcard skeleton */}
              <div className="space-y-6 rounded-2xl border border-neutral-200/80 bg-white p-6 sm:p-8 dark:border-[#262b32] dark:bg-[#1a1d21]">
                <div className="flex items-center justify-between">
                  <div className="h-5 w-40 animate-pulse rounded-full bg-neutral-200 dark:bg-[#232830]" />
                  <div className="h-5 w-20 animate-pulse rounded-full bg-emerald-500/15" />
                </div>
                <div className="space-y-3 py-4">
                  <div className="h-6 w-11/12 animate-pulse rounded bg-neutral-200 dark:bg-[#232830]" />
                  <div className="h-6 w-3/4 animate-pulse rounded bg-neutral-200/80 dark:bg-[#20252d]" />
                </div>
                <div className="flex items-center justify-between border-t border-neutral-200/70 pt-4 dark:border-[#262b32]">
                  <div className="h-9 w-36 animate-pulse rounded-lg bg-emerald-500/20" />
                  <div className="flex gap-2">
                    <div className="h-9 w-20 animate-pulse rounded-lg bg-neutral-200 dark:bg-[#232830]" />
                    <div className="h-9 w-20 animate-pulse rounded-lg bg-neutral-200 dark:bg-[#232830]" />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <span className="sr-only">
        Đang tải dữ liệu {trackTitle ?? 'Track'}...
      </span>
    </div>
  );
}
