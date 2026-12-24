import { Fragment } from 'react';

interface InlineFormattedTextProps {
  text: string;
}

const BOLD_OR_CODE_PATTERN = /(\*\*(?:`[^`]+`|[^*])+\*\*|`[^`]+`)/g;
const CODE_ONLY_PATTERN = /(`[^`]+`)/g;

function renderCodeSpans(segment: string) {
  return segment.split(CODE_ONLY_PATTERN).map((chunk, idx) => {
    if (chunk.startsWith('`') && chunk.endsWith('`') && chunk.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[0.85em] text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300"
        >
          {chunk.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={idx}>{chunk}</Fragment>;
  });
}

export function InlineFormattedText({ text }: InlineFormattedTextProps) {
  const parts = text.split(BOLD_OR_CODE_PATTERN);

  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return (
            <strong
              key={idx}
              className="font-semibold text-neutral-900 dark:text-[#f3f5f7]"
            >
              {renderCodeSpans(part.slice(2, -2))}
            </strong>
          );
        }
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
          return (
            <code
              key={idx}
              className="rounded bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[0.85em] text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        return <Fragment key={idx}>{part}</Fragment>;
      })}
    </>
  );
}
