import type {ReactNode} from 'react';

function formatInlineMath(text: string): ReactNode[] {
  // Replace basic caret powers like x^2 or 10^3 and sqrt(...) cleanly for mobile & projector readability
  const normalized = text
    .replace(/sqrt\(([^)]+)\)/gi, '√($1)')
    .replace(/\*/g, '×');

  const tokens = normalized.split(/(\b[a-zA-Z0-9)]+\^[0-9a-zA-Z+-]+\b)/g);

  return tokens.map((token, idx) => {
    const match = token.match(/^([a-zA-Z0-9)]+)\^([0-9a-zA-Z+-]+)$/);
    if (match) {
      return (
        <span key={idx} className="font-mono">
          {match[1]}
          <sup className="text-[0.75em] font-semibold">{match[2]}</sup>
        </span>
      );
    }
    return <span key={idx}>{token}</span>;
  });
}

export function FormattedTutorText({text}: {text: string}) {
  const lines = text.split('\n');

  return (
    <div className="space-y-1.5 text-sm sm:text-[15px] leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={idx} className="h-1" />;
        }
        return (
          <p key={idx} className="break-words">
            {formatInlineMath(line)}
          </p>
        );
      })}
    </div>
  );
}
