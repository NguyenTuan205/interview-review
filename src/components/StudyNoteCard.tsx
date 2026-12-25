import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { StudyNote } from '../domain/types';
import { CodeBlock } from './CodeBlock';
import { InlineFormattedText } from './InlineFormattedText';

interface StudyNoteCardProps {
  note: StudyNote;
}

export function StudyNoteCard({ note }: StudyNoteCardProps) {
  return (
    <article className="space-y-6 border-b border-neutral-200/80 pb-10 last:border-b-0 last:pb-0 dark:border-[#262b32]">
      <div>
        <h3 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-[#f3f5f7]">
          <InlineFormattedText text={note.title} />
        </h3>
        <p className="mt-3 whitespace-pre-line text-[15px] leading-7 text-neutral-600 dark:text-[#b4bcc8]">
          <InlineFormattedText text={note.summary} />
        </p>
      </div>

      {note.sections && note.sections.length > 0 && (
        <div className="space-y-4">
          {note.sections.map((section, idx) => (
            <section
              key={`${section.heading}-${idx}`}
              className="space-y-3 rounded-xl border border-neutral-200/90 border-l-2 border-l-emerald-500 bg-neutral-50/70 p-4 sm:p-5 dark:border-[#262b32] dark:border-l-emerald-500/80 dark:bg-[#161a1f]"
            >
              <h4 className="text-base font-semibold tracking-tight text-neutral-900 dark:text-[#edf0f3]">
                <InlineFormattedText text={section.heading} />
              </h4>
              <p className="whitespace-pre-line text-[15px] leading-7 text-neutral-700 dark:text-[#c7cfd9]">
                <InlineFormattedText text={section.content} />
              </p>
              {section.codeSnippet && <CodeBlock snippet={section.codeSnippet} />}
            </section>
          ))}
        </div>
      )}

      {note.keyPoints.length > 0 && (
        <div className="space-y-2.5">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-[#8b949e]">
            Ý cốt lõi cần nhớ
          </h4>
          <ul className="space-y-2">
            {note.keyPoints.map((point) => (
              <li
                key={point}
                className="flex items-start gap-2.5 text-[15px] leading-relaxed text-neutral-700 dark:text-[#d0d7de]"
              >
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-500" />
                <span>
                  <InlineFormattedText text={point} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {note.comparisonTable && (
        <div className="overflow-x-auto rounded-xl border border-neutral-200 dark:border-[#2a2f36]">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-100/80 dark:border-[#2a2f36] dark:bg-[#1a1e23]">
                {note.comparisonTable.headers.map((header) => (
                  <th
                    key={header}
                    className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-neutral-600 dark:text-[#9aa4b2]"
                  >
                    <InlineFormattedText text={header} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200/80 dark:divide-[#262b32]">
              {note.comparisonTable.rows.map((row, rowIdx) => (
                <tr
                  key={rowIdx}
                  className="bg-white transition hover:bg-neutral-50 dark:bg-[#15181c] dark:hover:bg-[#1b1f25]"
                >
                  {row.map((cell, cellIdx) => (
                    <td
                      key={cellIdx}
                      className={`px-4 py-3 align-top leading-relaxed ${
                        cellIdx === 0
                          ? 'font-medium text-neutral-900 dark:text-[#edf0f3]'
                          : 'text-neutral-600 dark:text-[#b4bcc8]'
                      }`}
                    >
                      <InlineFormattedText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {note.codeSnippet && <CodeBlock snippet={note.codeSnippet} />}

      {note.pitfalls.length > 0 && (
        <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4 dark:bg-amber-500/10">
          <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
            <AlertTriangle className="h-3.5 w-3.5" />
            Bẫy phỏng vấn thường gặp
          </h4>
          <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-amber-950 dark:text-amber-200/90">
            {note.pitfalls.map((pitfall) => (
              <li key={pitfall} className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                <span>
                  <InlineFormattedText text={pitfall} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}
