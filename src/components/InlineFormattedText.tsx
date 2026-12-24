import { Fragment } from 'react';

interface InlineFormattedTextProps {
  text: string;
}

const TOKEN_PATTERN = /(\*\*[^*]+\*\*|`[^`]+`)/g;

export function InlineFormattedText({ text }: InlineFormattedTextProps) {
  const parts = text.split(TOKEN_PATTERN);

  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return (
            <strong key={idx} className="font-semibold text-neutral-900 dark:text-[#f3f5f7]">
              {part.slice(2, -2)}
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
