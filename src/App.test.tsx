import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { toTrackSummary } from './domain/trackRegistry';
import type { Track } from './domain/types';

const mockTracks: Track[] = [
  {
    id: 'java-core',
    order: 1,
    title: 'Java Core',
    shortTitle: 'Java',
    subtitle: 'Java fundamentals',
    accent: 'amber',
    topics: [
      { id: 'oop-object', title: 'OOP & Object', description: 'OOP basics' },
      { id: 'collections', title: 'Collections & HashMap', description: 'Maps & Lists' },
    ],
    studyNotes: [
      {
        id: 'note-1',
        topicId: 'oop-object',
        title: 'Equals vs ==',
        summary: 'Core summary for equals',
        keyPoints: ['Point A'],
        comparisonTable: {
          headers: ['Feature', '=='],
          rows: [['Primitive', 'Value']],
        },
        codeSnippet: {
          language: 'java',
          title: 'Example.java',
          code: 'String a = "hi";',
        },
        pitfalls: ['Watch out for IntegerCache'],
      },
      {
        id: 'note-2',
        topicId: 'collections',
        title: 'HashMap Internals',
        summary: 'Buckets and Red-Black Tree',
        keyPoints: ['O(1) average lookup'],
        pitfalls: ['Not thread-safe'],
      },
    ],
    questions: [
      {
        id: 'q-java-1',
        topicId: 'oop-object',
        question: 'Phân biệt == và .equals()?',
        difficulty: 'Hay hỏi',
        tags: ['OOP'],
        quickAnswer: 'Trả lời nhanh về == và equals',
        deepDive: 'Giải thích sâu về == và equals',
        codeSnippet: {
          language: 'java',
          code: 'System.out.println(a.equals(b));',
        },
        followUps: ['Tại sao cần hashCode()?'],
        source: {
          label: 'Baeldung',
          url: 'https://www.baeldung.com/java-equals-hashcode-contracts',
        },
      },
      {
        id: 'q-java-2',
        topicId: 'collections',
        question: 'HashMap hoạt động thế nào?',
        difficulty: 'Hay hỏi',
        tags: ['Collections'],
        quickAnswer: 'Dùng mảng bucket và hash',
        deepDive: 'Chi tiết bucket và Red-Black Tree',
        followUps: ['Load factor là gì?'],
        source: {
          label: 'Baeldung',
          url: 'https://www.baeldung.com/java-hashmap',
        },
      },
    ],
  },
  {
    id: 'python-core',
    order: 2,
    title: 'Python Core',
    shortTitle: 'Python',
    subtitle: 'Python fundamentals',
    accent: 'sky',
    topics: [{ id: 'gil-concurrency', title: 'GIL & Concurrency' }],
    studyNotes: [
      {
        id: 'note-py-1',
        topicId: 'gil-concurrency',
        title: 'GIL in Python',
        summary: 'Global Interpreter Lock summary',
        keyPoints: ['One thread executes Python bytecode at a time'],
        pitfalls: ['Multithreading does not speed up CPU-bound Python code'],
      },
    ],
    questions: [
      {
        id: 'q-py-1',
        topicId: 'gil-concurrency',
        question: 'GIL là gì?',
        difficulty: 'Đào sâu',
        tags: ['Concurrency'],
        quickAnswer: 'Mutex bảo vệ truy cập Python objects',
        deepDive: 'Chi tiết về CPython reference counting và GIL',
        followUps: ['Khi nào dùng multiprocessing?'],
        source: {
          label: 'Real Python',
          url: 'https://realpython.com/python-gil/',
        },
      },
    ],
  },
];

describe('App Shell, 2-Column Topic Layout & Flashcard-First Deck', () => {
  beforeEach(() => {
    window.location.hash = '#java-core/questions/all';
  });

  it('renders Landing Page on root URL and navigates back to Landing Page when clicking header brand logo', async () => {
    const user = userEvent.setup();
    window.location.hash = '';
    render(<App tracks={mockTracks} />);

    // Landing Page hero & Track catalog render by default
    expect(screen.getByText(/Ôn tập phỏng vấn Intern bài bản/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /bắt đầu ôn ngay/i })).toBeInTheDocument();

    // Enter a Track directly from Landing Page CTA
    await user.click(screen.getByRole('button', { name: /bắt đầu ôn ngay/i }));
    expect(screen.getByText('Phân biệt == và .equals()?')).toBeInTheDocument();
    expect(window.location.hash).toBe('#java-core/questions/all');

    // Click brand logo in header -> returns to Landing Page (#home)
    await user.click(screen.getByRole('button', { name: /về trang chủ interview review hub/i }));
    expect(screen.getByText(/Ôn tập phỏng vấn Intern bài bản/i)).toBeInTheDocument();
    expect(window.location.hash).toBe('#home');
  });

  it('renders Interview Questions as a Flashcard Deck by default, hiding answers until flipped via button or Space', async () => {
    const user = userEvent.setup();
    render(<App tracks={mockTracks} />);

    // Card 1 of 2 shown, answer hidden
    expect(screen.getByText('1 / 2')).toBeInTheDocument();
    expect(screen.getByText('Phân biệt == và .equals()?')).toBeInTheDocument();
    expect(screen.queryByText('HashMap hoạt động thế nào?')).not.toBeInTheDocument();
    expect(screen.queryByText('Trả lời nhanh về == và equals')).not.toBeInTheDocument();

    // Flip via button
    await user.click(screen.getByRole('button', { name: /lật xem đáp án/i }));
    expect(screen.getByText('Trả lời nhanh về == và equals')).toBeInTheDocument();
    expect(screen.getByText('Giải thích sâu về == và equals')).toBeInTheDocument();
    expect(screen.getByText('Tại sao cần hashCode()?')).toBeInTheDocument();

    const sourceLink = screen.getByRole('link', { name: /Baeldung/i });
    expect(sourceLink).toHaveAttribute(
      'href',
      'https://www.baeldung.com/java-equals-hashcode-contracts'
    );

    // Navigate to next card via keyboard ArrowRight (resets to unflipped)
    await user.keyboard('{ArrowRight}');
    expect(screen.getByText('2 / 2')).toBeInTheDocument();
    expect(screen.getByText('HashMap hoạt động thế nào?')).toBeInTheDocument();
    expect(screen.queryByText('Dùng mảng bucket và hash')).not.toBeInTheDocument();

    // Flip via Space key
    await user.keyboard(' ');
    expect(screen.getByText('Dùng mảng bucket và hash')).toBeInTheDocument();

    // Navigate back via ArrowLeft
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByText('1 / 2')).toBeInTheDocument();
    expect(screen.getByText('Phân biệt == và .equals()?')).toBeInTheDocument();
  });

  it('supports toggling between Flashcard Deck and List View while preserving selected Topic', async () => {
    const user = userEvent.setup();
    render(<App tracks={mockTracks} />);

    // Select a specific Topic first
    const sidebar = screen.getByRole('navigation', { name: /chủ đề lý thuyết/i });
    await user.click(within(sidebar).getByRole('button', { name: /Collections & HashMap/i }));
    expect(screen.getByText('1 / 1')).toBeInTheDocument();

    // Switch to List View -> selected Topic stays preserved
    await user.click(screen.getByRole('button', { name: /danh sách/i }));
    expect(screen.getByText('HashMap hoạt động thế nào?')).toBeInTheDocument();
    expect(screen.queryByText('Phân biệt == và .equals()?')).not.toBeInTheDocument();

    // Expand an answer in List View
    await user.click(screen.getByRole('button', { name: /xem đáp án/i }));
    expect(screen.getByText('Dùng mảng bucket và hash')).toBeInTheDocument();

    // Switch back to Flashcard -> Topic still preserved
    await user.click(screen.getByRole('button', { name: /flashcard/i }));
    expect(screen.getByText('1 / 1')).toBeInTheDocument();
    expect(screen.getByText('HashMap hoạt động thế nào?')).toBeInTheDocument();
  });

  it('resets Flashcard Deck cleanly when filtering by Topic from the sidebar and syncs URL hash across reloads', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App tracks={mockTracks} />);

    // Advance to card 2 and flip it
    await user.click(screen.getByRole('button', { name: /câu tiếp/i }));
    await user.click(screen.getByRole('button', { name: /lật xem đáp án/i }));
    expect(screen.getByText('2 / 2')).toBeInTheDocument();

    const sidebar = screen.getByRole('navigation', { name: /chủ đề lý thuyết/i });
    await user.click(within(sidebar).getByRole('button', { name: /Collections & HashMap/i }));

    expect(window.location.hash).toBe('#java-core/questions/collections');
    expect(screen.getByText('1 / 1')).toBeInTheDocument();
    expect(screen.getByText('HashMap hoạt động thế nào?')).toBeInTheDocument();
    expect(screen.queryByText('Dùng mảng bucket và hash')).not.toBeInTheDocument();

    // Reload preserves Track, view mode, and selected Topic
    unmount();
    render(<App tracks={mockTracks} />);
    expect(screen.getByText('1 / 1')).toBeInTheDocument();
    expect(screen.getByText('HashMap hoạt động thế nào?')).toBeInTheDocument();
  });

  it('supports clicking the card surface to flip, Space right after clicking Next, and deterministic shuffle/reset', async () => {
    const user = userEvent.setup();
    const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0);
    render(<App tracks={mockTracks} />);

    // Clicking the card prompt itself flips the card
    await user.click(screen.getByText('Phân biệt == và .equals()?'));
    expect(screen.getByText('Trả lời nhanh về == và equals')).toBeInTheDocument();

    // Click Next button, then press Space immediately -> flips card 2 (does not re-click Next)
    await user.click(screen.getByRole('button', { name: /câu tiếp/i }));
    expect(screen.getByText('2 / 2')).toBeInTheDocument();
    await user.keyboard(' ');
    expect(screen.getByText('Dùng mảng bucket và hash')).toBeInTheDocument();

    // Shuffle with Math.random() = 0 swaps [q1, q2] -> [q2, q1]
    await user.click(screen.getByRole('button', { name: /xáo bài/i }));
    expect(screen.getByText('1 / 2')).toBeInTheDocument();
    expect(screen.getByText('HashMap hoạt động thế nào?')).toBeInTheDocument();

    // Reset back to original order
    await user.click(screen.getByRole('button', { name: /thứ tự gốc/i }));
    expect(screen.getByText('Phân biệt == và .equals()?')).toBeInTheDocument();

    randomSpy.mockRestore();
  });

  it('displays one focused Topic at a time in Study Notes with Previous/Next Topic navigation', async () => {
    const user = userEvent.setup();
    render(<App tracks={mockTracks} />);

    await user.click(screen.getByRole('tab', { name: /Kiến thức trọng tâm/i }));
    expect(window.location.hash).toBe('#java-core/notes/oop-object');

    expect(screen.getByText('Equals vs ==')).toBeInTheDocument();
    expect(screen.queryByText('HashMap Internals')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Chủ đề tiếp theo/i }));
    expect(window.location.hash).toBe('#java-core/notes/collections');
    expect(screen.getByText('HashMap Internals')).toBeInTheDocument();
    expect(screen.queryByText('Equals vs ==')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Chủ đề trước/i }));
    expect(window.location.hash).toBe('#java-core/notes/oop-object');
    expect(screen.getByText('Equals vs ==')).toBeInTheDocument();
  });

  it('preserves Study Notes Topic selection across reload and supports mobile Topic drawer toggle', async () => {
    const user = userEvent.setup();
    window.location.hash = '#java-core/notes/collections';
    render(<App tracks={mockTracks} />);

    expect(screen.getByText('HashMap Internals')).toBeInTheDocument();
    expect(screen.queryByText('Equals vs ==')).not.toBeInTheDocument();

    const mobileToggle = screen.getByRole('button', { name: /Chủ đề:/i });
    expect(mobileToggle).toHaveAttribute('aria-expanded', 'false');
    await user.click(mobileToggle);
    expect(mobileToggle).toHaveAttribute('aria-expanded', 'true');
  });

  it('switches Tracks cleanly via tabs and updates URL hash', async () => {
    const user = userEvent.setup();
    render(<App tracks={mockTracks} />);

    await user.click(screen.getByRole('tab', { name: /Python Core/i }));
    expect(window.location.hash).toBe('#python-core/questions/all');
    expect(screen.getByText('GIL là gì?')).toBeInTheDocument();
  });

  it('renders syntax-highlighted code snippets and copies code to clipboard', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(<App tracks={mockTracks} />);
    await user.click(screen.getByRole('tab', { name: /Kiến thức trọng tâm/i }));

    expect(screen.getByText('Example.java')).toBeInTheDocument();
    expect(document.querySelector('code.hljs .hljs-string')).not.toBeNull();
    const copyButton = screen.getByRole('button', { name: /copy code/i });
    await user.click(copyButton);

    expect(writeText).toHaveBeenCalledWith('String a = "hi";');
    expect(screen.getByText(/đã copy/i)).toBeInTheDocument();
  });

  it('mounts against the real lazy-loaded Java Core Track registry and formats inline bold/code text cleanly', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(
      await screen.findByRole('heading', { name: 'Java Core' })
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /lật xem đáp án/i }));

    expect(screen.getByText('this == obj').tagName).toBe('CODE');
    expect(screen.queryByText(/`this == obj`/)).not.toBeInTheDocument();
  });

  it('defaults to Dark Mode and toggles to Light Mode with localStorage persistence', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App tracks={mockTracks} />);

    expect(document.documentElement.classList.contains('dark')).toBe(true);

    await user.click(screen.getByRole('button', { name: /chuyển sang giao diện sáng/i }));
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(window.localStorage.getItem('interview-review-theme')).toBe('light');

    unmount();
    render(<App tracks={mockTracks} />);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('tracks Mastery Status on flashcards, updates Track/Overall progress bars, and persists across reload', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App tracks={mockTracks} />);

    // Initially 0 / 3 overall, 0 / 2 in Java Core
    expect(screen.getByRole('button', { name: /tiến độ.*0\/3/i })).toBeInTheDocument();
    expect(screen.getByText(/Đã nắm 0 \/ 2 câu/i)).toBeInTheDocument();

    // Flip card 1 and mark "Đã nắm"
    await user.click(screen.getByRole('button', { name: /lật xem đáp án/i }));
    const masteryGroup = screen.getByRole('group', { name: /đánh dấu mức độ nắm vững/i });
    await user.click(within(masteryGroup).getByRole('button', { name: 'Đã nắm' }));

    expect(screen.getByRole('button', { name: /tiến độ.*1\/3/i })).toBeInTheDocument();
    expect(screen.getByText(/Đã nắm 1 \/ 2 câu/i)).toBeInTheDocument();

    // Per-Topic sidebar counts update immediately (OOP & Object: 1/1, Collections: 0/1)
    const sidebar = screen.getByRole('navigation', { name: /chủ đề lý thuyết/i });
    expect(within(sidebar).getByRole('button', { name: /OOP & Object.*1\/1/i })).toBeInTheDocument();
    expect(within(sidebar).getByRole('button', { name: /Collections & HashMap.*0\/1/i })).toBeInTheDocument();

    // Also works directly from List View
    await user.click(screen.getByRole('button', { name: /danh sách/i }));
    const masteryGroups = screen.getAllByRole('group', { name: /đánh dấu mức độ nắm vững/i });
    await user.click(within(masteryGroups[1]).getByRole('button', { name: 'Đã nắm' }));
    expect(screen.getByText(/Đã nắm 2 \/ 2 câu/i)).toBeInTheDocument();

    // Reload preserves mastery progress
    unmount();
    render(<App tracks={mockTracks} />);
    expect(screen.getByRole('button', { name: /tiến độ.*2\/3/i })).toBeInTheDocument();
    expect(screen.getByText(/Đã nắm 2 \/ 2 câu/i)).toBeInTheDocument();
  });

  it('imports valid JSON progress, rejects invalid JSON without corrupting state, and requires confirmation to reset', async () => {
    const user = userEvent.setup();
    render(<App tracks={mockTracks} />);

    // Open Progress menu
    await user.click(screen.getByRole('button', { name: /tiến độ/i }));

    // Import valid JSON marking 2 questions as Đã nắm
    const validJson = JSON.stringify({
      version: 1,
      mastery: { 'q-java-1': 'Đã nắm', 'q-py-1': 'Đã nắm' },
    });
    const fileInput = screen.getByLabelText(/import tiến độ json/i);
    const validFile = new File([validJson], 'backup.json', { type: 'application/json' });
    await user.upload(fileInput, validFile);

    expect(
      await screen.findByRole('button', { name: /tiến độ.*2\/3/i })
    ).toBeInTheDocument();

    // Import malformed JSON -> shows error and keeps 2/3 intact
    const badFile = new File(['not-json'], 'bad.json', { type: 'application/json' });
    await user.upload(fileInput, badFile);

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /tiến độ.*2\/3/i })).toBeInTheDocument();

    // Reset requires explicit confirmation
    await user.click(screen.getByRole('button', { name: /reset tiến độ/i }));
    // Cancel first -> keeps 2/3
    await user.click(screen.getByRole('button', { name: /^hủy$/i }));
    expect(screen.getByRole('button', { name: /tiến độ.*2\/3/i })).toBeInTheDocument();

    // Confirm reset -> clears to 0/3
    await user.click(screen.getByRole('button', { name: /reset tiến độ/i }));
    await user.click(screen.getByRole('button', { name: /xác nhận xóa/i }));
    expect(screen.getByRole('button', { name: /tiến độ.*0\/3/i })).toBeInTheDocument();
  });

  it('supports diacritic-insensitive search, global cross-Track search, unmastered flashcard filter, and reset filters', async () => {
    const user = userEvent.setup();
    render(<App tracks={mockTracks} />);

    // Mark first Java question as Đã nắm
    await user.click(screen.getByRole('button', { name: /lật xem đáp án/i }));
    const masteryGroup = screen.getByRole('group', { name: /đánh dấu mức độ nắm vững/i });
    await user.click(within(masteryGroup).getByRole('button', { name: 'Đã nắm' }));

    // Filter to unmastered ("Chưa thuộc") -> only HashMap card remains (1 / 1)
    await user.click(screen.getByRole('button', { name: /^chưa thuộc$/i }));
    expect(screen.getByText('1 / 1')).toBeInTheDocument();
    expect(screen.getByText('HashMap hoạt động thế nào?')).toBeInTheDocument();

    // Clear filters -> back to 2 questions
    await user.click(screen.getByRole('button', { name: /xóa bộ lọc/i }));
    expect(screen.getByText('1 / 2')).toBeInTheDocument();

    // Search "gil" in current Java Track -> empty state
    const searchInput = screen.getByRole('searchbox', { name: /tìm kiếm câu hỏi/i });
    await user.type(searchInput, 'gil');
    expect(screen.getByText(/không tìm thấy câu hỏi phù hợp/i)).toBeInTheDocument();

    // Toggle global scope ("Tất cả Tracks") -> finds Python GIL question with Track label
    await user.click(screen.getByRole('button', { name: /tất cả tracks/i }));
    expect(screen.getByText('GIL là gì?')).toBeInTheDocument();
    expect(screen.getByText(/Python Core • GIL & Concurrency/i)).toBeInTheDocument();

    // Diacritic-insensitive search for "phan biet"
    await user.clear(searchInput);
    await user.type(searchInput, 'phan biet');
    expect(screen.getByText('Phân biệt == và .equals()?')).toBeInTheDocument();

    // Difficulty Tier filter narrows global results
    await user.clear(searchInput);
    const difficultySelect = screen.getByRole('combobox', { name: /lọc theo độ khó/i });
    await user.selectOptions(difficultySelect, 'Đào sâu');
    expect(screen.getByText('1 / 1')).toBeInTheDocument();
    expect(screen.getByText('GIL là gì?')).toBeInTheDocument();
  });

  it('opens the in-app User Guide modal, blocks background flashcard Space shortcut while open, and closes on Escape', async () => {
    const user = userEvent.setup();
    render(<App tracks={mockTracks} />);

    // Open guide from header
    await user.click(screen.getByRole('button', { name: /mở hướng dẫn sử dụng/i }));
    const dialog = screen.getByRole('dialog', { name: /hướng dẫn sử dụng/i });
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText(/lộ trình ôn tập hiệu quả/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/localStorage/i)).toBeInTheDocument();

    // Space while guide is open should NOT flip the flashcard underneath
    await user.keyboard(' ');
    expect(screen.queryByText(/== so sánh tham chiếu/i)).not.toBeInTheDocument();

    // Escape closes the guide modal
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('lazy-loads Tracks on demand with Skeleton UI, caches revisited Tracks, and hydrates unloaded Tracks for global search', async () => {
    const user = userEvent.setup();
    window.location.hash = '';

    const deferredResolvers = new Map<string, (track: Track | undefined) => void>();
    const loadTrack = vi.fn((trackId: string) => {
      return new Promise<Track | undefined>((resolve) => {
        deferredResolvers.set(trackId, resolve);
      });
    });

    const summaries = mockTracks.map(toTrackSummary);
    render(<App trackSummaries={summaries} loadTrack={loadTrack} />);

    // Landing Page renders immediately from metadata without loading any Track JSON
    expect(screen.getByText(/Ôn tập phỏng vấn Intern bài bản/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /tiến độ.*0\/3/i })).toBeInTheDocument();
    expect(loadTrack).not.toHaveBeenCalled();

    // Enter Java Core -> shows Skeleton UI while loading
    await user.click(screen.getByRole('button', { name: /bắt đầu ôn ngay/i }));
    expect(loadTrack).toHaveBeenCalledWith('java-core');
    expect(
      screen.getByRole('status', { name: /đang tải nội dung track java core/i })
    ).toBeInTheDocument();

    // Resolve Java Core -> Flashcard Deck appears
    deferredResolvers.get('java-core')?.(mockTracks[0]);
    expect(await screen.findByText('Phân biệt == và .equals()?')).toBeInTheDocument();
    expect(
      screen.queryByRole('status', { name: /đang tải nội dung track/i })
    ).not.toBeInTheDocument();

    // Return to Landing Page and re-enter Java Core -> served from cache without calling loadTrack again
    await user.click(screen.getByRole('button', { name: /về trang chủ interview review hub/i }));
    await user.click(screen.getByRole('tab', { name: /Java Core/i }));
    expect(screen.getByText('Phân biệt == và .equals()?')).toBeInTheDocument();
    expect(loadTrack).toHaveBeenCalledTimes(1);

    // Switch search scope to "Tất cả Tracks" -> triggers loading Python Core in background
    await user.click(screen.getByRole('button', { name: /tất cả tracks/i }));
    expect(loadTrack).toHaveBeenCalledWith('python-core');
    expect(screen.getByText(/đang tải thêm tracks/i)).toBeInTheDocument();

    // Resolve Python Core -> global search finds Python question
    deferredResolvers.get('python-core')?.(mockTracks[1]);
    const searchInput = screen.getByRole('searchbox', { name: /tìm kiếm câu hỏi/i });
    await user.type(searchInput, 'gil');
    expect(await screen.findByText('GIL là gì?')).toBeInTheDocument();
  });

  it('renders structured StudyNote sections with inline formatting and section-level code snippets', async () => {
    const user = userEvent.setup();
    window.location.hash = '#java-core/notes/oop-object';

    const tracksWithSections: Track[] = [
      {
        ...mockTracks[0],
        studyNotes: [
          {
            ...mockTracks[0].studyNotes[0],
            sections: [
              {
                heading: '1. Encapsulation (`private` fields)',
                content:
                  'Ẩn trạng thái bên trong **object** và chỉ cho phép sửa qua method kiểm soát.',
                codeSnippet: {
                  language: 'java',
                  title: 'BankAccount.java',
                  code: 'private int balance = 0;',
                },
              },
            ],
          },
          mockTracks[0].studyNotes[1],
        ],
      },
    ];

    render(<App tracks={tracksWithSections} />);

    expect(screen.getByText('Equals vs ==')).toBeInTheDocument();
    const sectionHeading = screen.getByRole('heading', { name: /1\. Encapsulation/i });
    expect(within(sectionHeading).getByText('private').tagName).toBe('CODE');
    expect(screen.getByText('object').tagName).toBe('STRONG');
    expect(screen.getByText('BankAccount.java')).toBeInTheDocument();

    // Switching to a note without sections stays backward-compatible
    await user.click(screen.getByRole('button', { name: /Chủ đề tiếp theo/i }));
    expect(screen.getByText('HashMap Internals')).toBeInTheDocument();
    expect(screen.queryByText('BankAccount.java')).not.toBeInTheDocument();
  });
});
