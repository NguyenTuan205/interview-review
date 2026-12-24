import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from './App';
import type { Track } from './domain/types';

const mockTracks: Track[] = [
  {
    id: 'java-core',
    order: 1,
    title: 'Java Core',
    shortTitle: 'Java',
    subtitle: 'Java fundamentals',
    accent: 'amber',
    studyNotes: [
      {
        id: 'note-1',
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
    ],
    questions: [
      {
        id: 'q-java-1',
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
    ],
  },
  {
    id: 'python-core',
    order: 2,
    title: 'Python Core',
    shortTitle: 'Python',
    subtitle: 'Python fundamentals',
    accent: 'sky',
    studyNotes: [
      {
        id: 'note-py-1',
        title: 'GIL in Python',
        summary: 'Global Interpreter Lock summary',
        keyPoints: ['One thread executes Python bytecode at a time'],
        pitfalls: ['Multithreading does not speed up CPU-bound Python code'],
      },
    ],
    questions: [
      {
        id: 'q-py-1',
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

describe('App Shell & First Track End-to-End', () => {
  it('hides Interview Question answers by default and reveals quick answer, deep dive, follow-ups, and source on click', async () => {
    const user = userEvent.setup();
    render(<App tracks={mockTracks} />);

    expect(screen.getByText('Phân biệt == và .equals()?')).toBeInTheDocument();
    expect(screen.queryByText('Trả lời nhanh về == và equals')).not.toBeInTheDocument();
    expect(screen.queryByText('Giải thích sâu về == và equals')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /xem đáp án/i }));

    expect(screen.getByText('Trả lời nhanh về == và equals')).toBeInTheDocument();
    expect(screen.getByText('Giải thích sâu về == và equals')).toBeInTheDocument();
    expect(screen.getByText('Tại sao cần hashCode()?')).toBeInTheDocument();

    const sourceLink = screen.getByRole('link', { name: /Baeldung/i });
    expect(sourceLink).toHaveAttribute(
      'href',
      'https://www.baeldung.com/java-equals-hashcode-contracts'
    );
  });

  it('switches Tracks and Study Notes / Interview Question views while syncing URL hash across reloads', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App tracks={mockTracks} />);

    await user.click(screen.getByRole('tab', { name: /Python Core/i }));
    expect(window.location.hash).toBe('#python-core/questions');
    expect(screen.getByText('GIL là gì?')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Kiến thức trọng tâm/i }));
    expect(window.location.hash).toBe('#python-core/notes');
    expect(screen.getByText('GIL in Python')).toBeInTheDocument();

    // Simulate reload by unmounting and remounting with the persisted hash
    unmount();
    render(<App tracks={mockTracks} />);
    expect(screen.getByText('GIL in Python')).toBeInTheDocument();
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

  it('mounts against the real Java Core Track registry and formats inline bold/code text cleanly', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Java Core' })).toBeInTheDocument();
    const expandButtons = screen.getAllByRole('button', { name: /xem đáp án/i });
    await user.click(expandButtons[0]);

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
});
