import React, { useMemo, useState } from 'react';
import { Check, Copy, FileCode2 } from 'lucide-react';

export interface CodeComparisonProps {
  beforeCode: string;
  afterCode: string;
  language?: string;
  filename: string;
  beforeLabel?: string;
  afterLabel?: string;
  highlightColor?: string;
}

interface ParsedLine {
  text: string;
  kind: 'normal' | 'highlight' | 'added' | 'removed' | 'focus';
}

function parseLines(raw: string): ParsedLine[] {
  return raw.split('\n').map((line) => {
    if (line.includes('// [!code ++]')) {
      return { text: line.replace(/\s*\/\/\s*\[!code \+\+\]/g, ''), kind: 'added' };
    }
    if (line.includes('// [!code --]')) {
      return { text: line.replace(/\s*\/\/\s*\[!code --\]/g, ''), kind: 'removed' };
    }
    if (line.includes('// [!code focus]')) {
      return { text: line.replace(/\s*\/\/\s*\[!code focus\]/g, ''), kind: 'focus' };
    }
    if (line.includes('// [!code highlight]')) {
      return { text: line.replace(/\s*\/\/\s*\[!code highlight\]/g, ''), kind: 'highlight' };
    }
    return { text: line, kind: 'normal' };
  });
}

function tokenizeLine(text: string): React.ReactNode {
  // Lightweight syntax highlighting for TypeScript/JS tokens
  const regex =
    /(\/\/.*$|'(?:\\.|[^'])*'|"(?:\\.|[^"])*"|\b(?:import|from|export|const|let|async|await|return|if|new|try|catch|true|false|type)\b|\b\d+\b)/g;

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    let cls = 'text-[#111315]';
    if (token.startsWith('//')) {
      cls = 'text-[#6B7280] italic';
    } else if (token.startsWith("'") || token.startsWith('"')) {
      cls = 'text-[#047857]';
    } else if (/^\d+$/.test(token)) {
      cls = 'text-[#B45309]';
    } else {
      cls = 'text-[#15803D] font-semibold';
    }
    parts.push(
      <span key={keyIdx++} className={cls}>
        {token}
      </span>
    );
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length > 0 ? parts : ' ';
}

export function CodeComparison({
  beforeCode,
  afterCode,
  filename,
  beforeLabel = 'Before · Blocking Request',
  afterLabel = 'After · FlowQueue Async',
  highlightColor = 'rgba(22, 163, 74, 0.10)',
}: CodeComparisonProps) {
  const [copiedSide, setCopiedSide] = useState<'before' | 'after' | null>(null);

  const beforeLines = useMemo(() => parseLines(beforeCode), [beforeCode]);
  const afterLines = useMemo(() => parseLines(afterCode), [afterCode]);

  const hasFocusInAfter = useMemo(
    () => afterLines.some((l) => l.kind === 'focus'),
    [afterLines]
  );

  const handleCopy = (side: 'before' | 'after', code: string) => {
    const clean = code
      .split('\n')
      .map((l) => l.replace(/\s*\/\/\s*\[!code [^\]]+\]/g, ''))
      .join('\n');
    navigator.clipboard?.writeText(clean);
    setCopiedSide(side);
    setTimeout(() => setCopiedSide(null), 1500);
  };

  const renderPane = (
    side: 'before' | 'after',
    label: string,
    lines: ParsedLine[],
    rawCode: string,
    dimUnfocused: boolean
  ) => (
    <div className="min-w-0 flex flex-col bg-[#FAFBFB]">
      <div className="flex items-center justify-between gap-2 border-b border-[#E5E7EB] bg-white px-3.5 py-2.5 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <FileCode2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
          <span className="font-mono font-medium text-[#111315] truncate">{filename}</span>
          <span className="text-[#9CA3AF]" aria-hidden="true">·</span>
          <span
            className={`text-[11px] font-medium truncate ${
              side === 'after' ? 'text-[#15803D]' : 'text-[#6B7280]'
            }`}
          >
            {label}
          </span>
        </div>
        <button
          type="button"
          onClick={() => handleCopy(side, rawCode)}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#525866] hover:text-[#111315] shrink-0"
        >
          {copiedSide === side ? (
            <>
              <Check className="w-3 h-3 text-[#16A34A]" />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              Copy
            </>
          )}
        </button>
      </div>

      <div className="overflow-x-auto py-3 text-[11.5px] leading-[1.6] font-mono">
        {lines.map((line, i) => {
          const isFocus = line.kind === 'focus';
          const isAdded = line.kind === 'added';
          const isRemoved = line.kind === 'removed';
          const isHighlight = line.kind === 'highlight';

          const bgStyle = isAdded
            ? 'rgba(22, 163, 74, 0.11)'
            : isRemoved
              ? 'rgba(220, 38, 38, 0.08)'
              : isHighlight || isFocus
                ? highlightColor
                : undefined;

          const opacityClass =
            dimUnfocused && line.kind === 'normal' ? 'opacity-55' : 'opacity-100';

          return (
            <div
              key={i}
              style={{ backgroundColor: bgStyle }}
              className={`flex items-start px-3.5 min-w-max transition-opacity ${opacityClass}`}
            >
              <span className="w-6 shrink-0 select-none text-[10px] text-[#9CA3AF] tabular-nums pr-2 text-right">
                {i + 1}
              </span>
              <span
                className={`w-4 shrink-0 select-none text-[11px] font-semibold ${
                  isAdded
                    ? 'text-[#16A34A]'
                    : isRemoved
                      ? 'text-[#DC2626]'
                      : 'text-transparent'
                }`}
              >
                {isAdded ? '+' : isRemoved ? '-' : ' '}
              </span>
              <span className="whitespace-pre text-[#1F2937]">
                {tokenizeLine(line.text)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
      <div className="relative grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#E5E7EB]">
        {renderPane('before', beforeLabel, beforeLines, beforeCode, false)}
        {renderPane('after', afterLabel, afterLines, afterCode, hasFocusInAfter)}
      </div>

      <div
        aria-hidden="true"
        className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-7 w-7 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[11px] font-mono font-semibold text-[#525866] shadow-xs"
      >
        vs
      </div>
    </div>
  );
}
