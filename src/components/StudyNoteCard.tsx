import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { StudyNote } from '../domain/types';
import { CodeBlock } from './CodeBlock';
import { InlineFormattedText } from './InlineFormattedText';

interface StudyNoteCardProps {
  note: StudyNote;
}

export function StudyNoteCard({ note }: StudyNoteCardProps) {
  return (
    <article className="space-y-6 border-b border-slate-200/80 pb-10 last:border-b-0 last:pb-0 dark:border-slate-800/80">
      <div>
        <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          {note.title}
        </h3>
        <p className="mt-3 text-[15px] leading-7 text-slate-600 dark:text-slate-300">
          <InlineFormattedText text={note.summary} />
        </p>
      </div>

      {note.keyPoints.length > 0 && (
        <div className="space-y-2.5">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Ý cốt lõi cần nhớ
          </h4>
          <ul className="space-y-2">
            {note.keyPoints.map((point) => (
              <li
                key={point}
                className="flex items-start gap-2.5 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300"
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
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 dark:border-slate-800 dark:bg-slate-900/80">
                {note.comparisonTable.headers.map((header) => (
                  <th
                    key={header}
                    className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
              {note.comparisonTable.rows.map((row, rowIdx) => (
                <tr
                  key={rowIdx}
                  className="bg-white transition hover:bg-slate-50/70 dark:bg-slate-950/20 dark:hover:bg-slate-900/40"
                >
                  {row.map((cell, cellIdx) => (
                    <td
                      key={cellIdx}
                      className={`px-4 py-3 align-top leading-relaxed ${
                        cellIdx === 0
                          ? 'font-medium text-slate-900 dark:text-slate-100'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {cell}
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
