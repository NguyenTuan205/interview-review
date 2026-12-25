import { useEffect, useRef } from 'react';
import {
  BookOpen,
  Compass,
  Download,
  Keyboard,
  Layers,
  Search,
  Sparkles,
  X,
} from 'lucide-react';

interface UserGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  totalTracks: number;
  totalQuestions: number;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function UserGuideModal({
  isOpen,
  onClose,
  totalTracks,
  totalQuestions,
}: UserGuideModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        );
        if (focusable.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;

        if (event.shiftKey) {
          if (active === first || !dialogRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !dialogRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (previousFocus && previousFocus.isConnected) {
        previousFocus.focus();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-guide-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl dark:border-[#2a2f36] dark:bg-[#1a1d21]"
      >
        <div className="flex items-center justify-between border-b border-neutral-200/80 px-5 py-4 sm:px-6 dark:border-[#262b32]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
              <Compass className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="user-guide-title"
                className="text-base font-bold text-neutral-900 dark:text-[#f3f5f7]"
              >
                Hướng dẫn sử dụng Interview Review Hub
              </h2>
              <p className="text-xs text-neutral-500 dark:text-[#8b949e]">
                {totalTracks} Tracks • {totalQuestions} câu hỏi phỏng vấn Intern chọn lọc
              </p>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Đóng hướng dẫn"
            className="flex min-h-10 min-w-10 items-center justify-center rounded-lg p-1.5 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 sm:min-h-0 sm:min-w-0 dark:text-[#8b949e] dark:hover:bg-[#242931] dark:hover:text-[#edf0f3]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 overflow-y-auto px-5 py-5 text-sm leading-relaxed text-neutral-700 sm:px-6 dark:text-[#b4bcc8]">
          <section className="rounded-xl border border-emerald-500/25 bg-emerald-500/7 p-4 dark:bg-emerald-500/10">
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              Lộ trình ôn tập hiệu quả (2 bước)
            </h3>
            <ol className="mt-2.5 space-y-2 text-[13.5px] text-neutral-800 dark:text-[#e2e6ec]">
              <li>
                <strong className="font-semibold">1. Học nền tảng trước:</strong> Chọn{' '}
                <strong className="font-semibold">Track</strong> ở thanh tab trên cùng (Java Core,
                Spring Boot, Python, Django, Frontend, React, Backend, Database), chọn{' '}
                <strong className="font-semibold">Chủ đề (Topic)</strong> ở cột trái rồi mở tab{' '}
                <strong className="font-semibold">Kiến thức trọng tâm</strong> để đọc tóm tắt,
                bảng so sánh, code mẫu và các bẫy hay gặp.
              </li>
              <li>
                <strong className="font-semibold">2. Luyện trả lời phỏng vấn:</strong> Chuyển sang
                tab <strong className="font-semibold">Câu hỏi phỏng vấn</strong>, tự nhẩm câu trả
                lời trước rồi lật <strong className="font-semibold">Flashcard</strong> để đối
                chiếu phần <strong className="font-semibold">Trả lời nhanh (30s)</strong>, giải
                thích chi tiết và câu hỏi đào sâu (Follow-up).
              </li>
            </ol>
          </section>

          <section className="space-y-2.5">
            <h3 className="flex items-center gap-2 font-semibold text-neutral-900 dark:text-[#f3f5f7]">
              <Layers className="h-4 w-4 text-emerald-500" />
              Chế độ Flashcard & Phím tắt
            </h3>
            <p className="text-[13.5px]">
              Bạn có thể chuyển đổi linh hoạt giữa{' '}
              <strong className="font-semibold text-neutral-900 dark:text-[#f3f5f7]">
                Flashcard
              </strong>{' '}
              (tập trung từng câu) và{' '}
              <strong className="font-semibold text-neutral-900 dark:text-[#f3f5f7]">
                Danh sách
              </strong>{' '}
              (đọc lướt nhiều câu). Khi đang ở chế độ Flashcard:
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-lg border border-neutral-200/80 bg-neutral-50/80 px-3 py-2 text-xs dark:border-[#262b32] dark:bg-[#14171a]">
                <span>Lật xem / ẩn đáp án</span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border border-neutral-300 bg-white px-1.5 py-0.5 font-mono text-[11px] font-medium text-neutral-700 dark:border-[#343b44] dark:bg-[#1f242b] dark:text-[#edf0f3]">
                    Space
                  </kbd>
                  <span className="text-neutral-400">hoặc click thẻ</span>
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-neutral-200/80 bg-neutral-50/80 px-3 py-2 text-xs dark:border-[#262b32] dark:bg-[#14171a]">
                <span>Chuyển câu trước / sau</span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border border-neutral-300 bg-white px-1.5 py-0.5 font-mono text-[11px] font-medium text-neutral-700 dark:border-[#343b44] dark:bg-[#1f242b] dark:text-[#edf0f3]">
                    ←
                  </kbd>
                  <kbd className="rounded border border-neutral-300 bg-white px-1.5 py-0.5 font-mono text-[11px] font-medium text-neutral-700 dark:border-[#343b44] dark:bg-[#1f242b] dark:text-[#edf0f3]">
                    →
                  </kbd>
                </span>
              </div>
            </div>
            <p className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-[#8b949e]">
              <Keyboard className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
              Mẹo: Dùng nút <strong className="font-medium">Xáo bài</strong> kết hợp bộ lọc{' '}
              <strong className="font-medium">Chưa thuộc</strong> để chỉ ôn lại những câu bạn chưa
              nắm vững.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="flex items-center gap-2 font-semibold text-neutral-900 dark:text-[#f3f5f7]">
              <Search className="h-4 w-4 text-emerald-500" />
              Tìm kiếm không dấu & Bộ lọc đa chiều
            </h3>
            <ul className="space-y-1.5 text-[13.5px]">
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                <span>
                  Ô tìm kiếm hỗ trợ{' '}
                  <strong className="font-semibold text-neutral-900 dark:text-[#f3f5f7]">
                    tiếng Việt không dấu
                  </strong>{' '}
                  (ví dụ gõ <code className="rounded bg-emerald-500/10 px-1 py-0.5 font-mono text-xs text-emerald-700 dark:text-emerald-300">dong bo</code>,{' '}
                  <code className="rounded bg-emerald-500/10 px-1 py-0.5 font-mono text-xs text-emerald-700 dark:text-emerald-300">chi muc</code>,{' '}
                  <code className="rounded bg-emerald-500/10 px-1 py-0.5 font-mono text-xs text-emerald-700 dark:text-emerald-300">jwt</code>).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                <span>
                  Bật phạm vi{' '}
                  <strong className="font-semibold text-neutral-900 dark:text-[#f3f5f7]">
                    Tất cả Tracks
                  </strong>{' '}
                  để tra cứu xuyên suốt toàn bộ {totalTracks} Track cùng lúc.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                <span>
                  Lọc theo độ khó (<strong className="font-medium">Cơ bản</strong>,{' '}
                  <strong className="font-medium">Hay hỏi</strong>,{' '}
                  <strong className="font-medium">Đào sâu</strong>) và trạng thái nắm vững.
                </span>
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h3 className="flex items-center gap-2 font-semibold text-neutral-900 dark:text-[#f3f5f7]">
              <Download className="h-4 w-4 text-emerald-500" />
              Tiến độ cá nhân hóa & Sao lưu JSON
            </h3>
            <ul className="space-y-1.5 text-[13.5px]">
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                <span>
                  Đánh dấu từng câu hỏi là <strong className="font-medium">Chưa biết</strong>,{' '}
                  <strong className="font-medium">Đang ôn</strong> hoặc{' '}
                  <strong className="font-medium">Đã nắm</strong> để thanh tiến độ từng Chủ đề và
                  từng Track tự cập nhật.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                <span>
                  Dữ liệu tiến độ được lưu{' '}
                  <strong className="font-semibold text-neutral-900 dark:text-[#f3f5f7]">
                    riêng trên trình duyệt của bạn
                  </strong>{' '}
                  (<code className="rounded bg-emerald-500/10 px-1 py-0.5 font-mono text-xs text-emerald-700 dark:text-emerald-300">localStorage</code>) — không cần đăng nhập và không dùng chung với người khác.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                <span>
                  Bấm nút hiển thị tiến độ ở góc trên bên phải để{' '}
                  <strong className="font-medium">Export JSON</strong> sao lưu hoặc{' '}
                  <strong className="font-medium">Import JSON</strong> khi chuyển máy/trình duyệt.
                </span>
              </li>
            </ul>
          </section>

          <section className="flex items-start gap-2.5 rounded-xl border border-neutral-200/80 bg-neutral-50/80 p-3.5 text-xs text-neutral-600 dark:border-[#262b32] dark:bg-[#14171a] dark:text-[#9aa4b2]">
            <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
            <span>
              Mỗi câu hỏi đều đính kèm <strong className="font-medium">link tài liệu gốc</strong>{' '}
              (Oracle, Spring, Python, Django, MDN, React, PostgreSQL...) ở cuối đáp án để bạn đọc
              sâu thêm khi cần, và URL trình duyệt tự lưu đúng Track/Topic bạn đang xem để tiện
              bookmark.
            </span>
          </section>
        </div>

        <div className="flex items-center justify-between border-t border-neutral-200/80 bg-neutral-50/70 px-5 py-3.5 sm:px-6 dark:border-[#262b32] dark:bg-[#14171a]">
          <span className="text-xs text-neutral-500 dark:text-[#8b949e]">
            Nhấn <kbd className="rounded border border-neutral-300 bg-white px-1.5 py-0.5 font-mono text-[11px] dark:border-[#343b44] dark:bg-[#1f242b]">Esc</kbd> để đóng
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 dark:bg-emerald-500 dark:text-[#0c1410] dark:hover:bg-emerald-400"
          >
            Đã hiểu, bắt đầu ôn
          </button>
        </div>
      </div>
    </div>
  );
}
