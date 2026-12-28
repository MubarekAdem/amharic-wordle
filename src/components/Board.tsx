'use client';

import type { EvaluatedTile, TileStatus } from '@/lib/fidel';

interface BoardProps {
  wordLength: 3 | 4 | 5;
  maxGuesses: number;
  guesses: EvaluatedTile[][];
  currentInput: string[];
  gameStatus: 'playing' | 'won' | 'lost';
  shakeRow: boolean;
  showFamilyHint: boolean;
  lastRevealRow: number | null;
}

function tileStyle(status: TileStatus, hasChar: boolean): React.CSSProperties {
  switch (status) {
    case 'correct':
      return {
        backgroundColor: 'var(--tile-correct-bg)',
        color: 'var(--tile-correct-fg)',
        borderColor: 'var(--tile-correct-bg)',
      };
    case 'present':
      return {
        backgroundColor: 'var(--tile-present-bg)',
        color: 'var(--tile-present-fg)',
        borderColor: 'var(--tile-present-bg)',
      };
    case 'absent':
      return {
        backgroundColor: 'var(--tile-absent-bg)',
        color: 'var(--tile-absent-fg)',
        borderColor: 'var(--tile-absent-bg)',
      };
    case 'tbd':
      return {
        backgroundColor: 'var(--surface)',
        color: 'var(--ink)',
        borderColor: hasChar ? 'var(--tile-active-border)' : 'var(--tile-border)',
      };
    default:
      return {
        backgroundColor: 'var(--surface)',
        color: 'var(--ink)',
        borderColor: 'var(--tile-border)',
      };
  }
}

export function Board({
  wordLength,
  maxGuesses,
  guesses,
  currentInput,
  gameStatus,
  shakeRow,
  showFamilyHint,
  lastRevealRow,
}: BoardProps) {
  const rows = Array.from({ length: maxGuesses }, (_, rowIdx) => rowIdx);
  const cols = Array.from({ length: wordLength }, (_, colIdx) => colIdx);

  return (
    <div
      className="mx-auto flex w-full max-w-[360px] flex-col gap-2 px-1 py-1 sm:gap-2.5"
      role="grid"
      aria-label="Amharic Wordle game board"
    >
      {rows.map((rowIdx) => {
        const isPast = rowIdx < guesses.length;
        const isCurrent = rowIdx === guesses.length && gameStatus === 'playing';
        const isWinningRow =
          gameStatus === 'won' && rowIdx === guesses.length - 1;
        const isFlipping = lastRevealRow === rowIdx;

        return (
          <div
            key={rowIdx}
            role="row"
            className={`grid gap-2 sm:gap-2.5 ${
              isCurrent && shakeRow ? 'anim-shake' : ''
            }`}
            style={{
              gridTemplateColumns: `repeat(${wordLength}, minmax(0, 1fr))`,
            }}
          >
            {cols.map((colIdx) => {
              let char = '';
              let status: TileStatus = 'empty';
              let familyHint = false;

              if (isPast) {
                const tile = guesses[rowIdx][colIdx];
                char = tile?.char ?? '';
                status = tile?.status ?? 'empty';
                familyHint = Boolean(tile?.familyHint);
              } else if (isCurrent) {
                char = currentInput[colIdx] ?? '';
                status = char ? 'tbd' : 'empty';
              }

              const isActiveCursor =
                isCurrent && colIdx === currentInput.length - 1 && Boolean(char);
              const classes = [
                'font-fidel relative flex aspect-square select-none items-center justify-center rounded-[14px] border-2 font-semibold transition-colors duration-200',
                wordLength === 5 ? 'text-[1.45rem] sm:text-[1.75rem]' : 'text-[1.75rem] sm:text-[2.1rem]',
                isCurrent && char ? 'anim-pop' : '',
                isFlipping ? 'anim-flip' : '',
                isWinningRow ? 'anim-win' : '',
              ]
                .filter(Boolean)
                .join(' ');

              const statusLabel =
                status === 'correct'
                  ? 'exact match'
                  : status === 'present'
                    ? 'wrong position'
                    : status === 'absent'
                      ? familyHint && showFamilyHint
                        ? 'not exact, same consonant family in word'
                        : 'not in word'
                      : '';

              return (
                <div
                  key={colIdx}
                  role="gridcell"
                  aria-label={char ? `${char}${statusLabel ? `, ${statusLabel}` : ''}` : 'empty'}
                  className={classes}
                  style={{
                    ...tileStyle(status, Boolean(char)),
                    animationDelay: isFlipping
                      ? `${colIdx * 75}ms`
                      : isWinningRow
                        ? `${colIdx * 90}ms`
                        : undefined,
                    boxShadow: isActiveCursor
                      ? '0 0 0 2px var(--tint)'
                      : undefined,
                  }}
                >
                  <span className="leading-none">{char}</span>
                  {showFamilyHint && isPast && familyHint && (
                    <span
                      title="Same consonant family (ቤተሰብ) appears in the word!"
                      aria-hidden="true"
                      className="absolute bottom-1.5 right-1.5 h-2 w-2 rounded-full"
                      style={{ backgroundColor: 'var(--accent)' }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
