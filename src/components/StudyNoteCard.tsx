import { AlertTriangle, BookOpen, CheckCircle2 } from 'lucide-react';
import type { StudyNote } from '../domain/types';
import { CodeBlock } from './CodeBlock';

interface StudyNoteCardProps {
  note: StudyNote;
  index: number;
}

export function StudyNoteCard({ note, index }: StudyNoteCardProps) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800/90 dark:bg-slate-900/60">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-xs font-semibold text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
          {index + 1}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {note.title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {note.summary}
          </p>
        </div>
      </div>

      {note.keyPoints.length > 0 && (
        <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800/80">
          <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <BookOpen className="h-3.5 w-3.5" />
            Ý cốt lõi cần nhớ
          </h4>
          <ul className="space-y-1.5">
            {note.keyPoints.map((point) => (
              <li
                key={point}
                className="flex items-start gap-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300"
              >
                <CheckCircle2 className="mt-1 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {note.comparisonTable && (
        <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900">
                {note.comparisonTable.headers.map((header) => (
                  <th
                    key={header}
                    className="px-3.5 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {note.comparisonTable.rows.map((row, rowIdx) => (
                <tr
                  key={rowIdx}
                  className="bg-white transition hover:bg-slate-50/70 dark:bg-slate-950/30 dark:hover:bg-slate-900/50"
                >
                  {row.map((cell, cellIdx) => (
                    <td
                      key={cellIdx}
                      className={`px-3.5 py-2.5 align-top leading-relaxed ${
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

      {note.codeSnippet && (
        <div className="mt-4">
          <CodeBlock snippet={note.codeSnippet} />
        </div>
      )}

      {note.pitfalls.length > 0 && (
        <div className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3.5 dark:bg-amber-500/10">
          <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
            <AlertTriangle className="h-3.5 w-3.5" />
            Bẫy phỏng vấn thường gặp
          </h4>
          <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-amber-950 dark:text-amber-200/90">
            {note.pitfalls.map((pitfall) => (
              <li key={pitfall} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                <span>{pitfall}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}
