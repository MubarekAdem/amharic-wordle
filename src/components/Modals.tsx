'use client';

import { useState } from 'react';
import { Check, Copy, Play, Share2, X } from 'lucide-react';
import type { EvaluatedTile } from '@/lib/fidel';
import type { AmharicWordEntry } from '@/lib/words';
import type {
  GameMode,
  ThemePreference,
  WordleSettings,
  WordleStats,
} from '@/lib/storage';

interface ModalShellProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}

function ModalShell({ title, subtitle, onClose, children }: ModalShellProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-3 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="max-h-[88dvh] w-full max-w-[460px] overflow-y-auto rounded-[24px] border p-5 sm:p-6"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--divider)',
          color: 'var(--ink)',
        }}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="font-fidel text-xl font-bold leading-snug">{title}</h2>
            {subtitle && (
              <p className="text-sm" style={{ color: 'var(--secondary)' }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border"
            style={{ borderColor: 'var(--divider)', color: 'var(--ink)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ─────────────────────────── How To Play ─────────────────────────── */

export function HelpModal({ onClose }: { onClose: () => void }) {
  const examples: Array<{
    tiles: Array<{ ch: string; bg: string; fg: string; dot?: boolean }>;
    caption: React.ReactNode;
  }> = [
    {
      tiles: [
        { ch: 'ሰ', bg: 'var(--tile-correct-bg)', fg: 'var(--tile-correct-fg)' },
        { ch: 'ላ', bg: 'var(--surface)', fg: 'var(--ink)' },
        { ch: 'ም', bg: 'var(--surface)', fg: 'var(--ink)' },
        { ch: 'ታ', bg: 'var(--surface)', fg: 'var(--ink)' },
      ],
      caption: (
        <>
          <strong className="font-fidel">ሰ</strong> is in the word and in the{' '}
          <strong>exact spot</strong> (ትክክል).
        </>
      ),
    },
    {
      tiles: [
        { ch: 'ብ', bg: 'var(--surface)', fg: 'var(--ink)' },
        { ch: 'ር', bg: 'var(--tile-present-bg)', fg: 'var(--tile-present-fg)' },
        { ch: 'ሃ', bg: 'var(--surface)', fg: 'var(--ink)' },
        { ch: 'ን', bg: 'var(--surface)', fg: 'var(--ink)' },
      ],
      caption: (
        <>
          <strong className="font-fidel">ር</strong> is in the word, but in the{' '}
          <strong>wrong spot</strong> (ሌላ ቦታ).
        </>
      ),
    },
    {
      tiles: [
        { ch: 'ጨ', bg: 'var(--surface)', fg: 'var(--ink)' },
        { ch: 'ዋ', bg: 'var(--tile-absent-bg)', fg: 'var(--tile-absent-fg)', dot: true },
        { ch: 'ታ', bg: 'var(--surface)', fg: 'var(--ink)' },
      ],
      caption: (
        <>
          An amber dot on an absent tile means its{' '}
          <strong>consonant family (ቤተሰብ)</strong> appears in the word with a
          different vowel form!
        </>
      ),
    },
  ];

  return (
    <ModalShell
      title="እንዴት ይጫወቱ · How to Play"
      subtitle="Guess the hidden Amharic word in 6 tries."
      onClose={onClose}
    >
      <div className="space-y-4 text-sm">
        <p style={{ color: 'var(--secondary)' }}>
          Each tile holds one full <strong>Fidel (ፊደል)</strong> syllable. Use the
          built-in <strong>Fyn Geez</strong> keyboard to type phonetically (e.g.{' '}
          <code className="rounded px-1.5 py-0.5" style={{ backgroundColor: 'var(--sunken)' }}>
            s e → ሰ
          </code>
          ,{' '}
          <code className="rounded px-1.5 py-0.5" style={{ backgroundColor: 'var(--sunken)' }}>
            l a → ላ
          </code>
          ,{' '}
          <code className="rounded px-1.5 py-0.5" style={{ backgroundColor: 'var(--sunken)' }}>
            m → ም
          </code>
          ), or tap the <strong>7-order vowel strip</strong> right above the keys.
        </p>

        <div
          className="space-y-3 border-y py-4"
          style={{ borderColor: 'var(--divider)' }}
        >
          {examples.map((ex, i) => (
            <div key={i} className="space-y-1.5">
              <div className="flex gap-1.5">
                {ex.tiles.map((t, j) => (
                  <div
                    key={j}
                    className="font-fidel relative flex h-11 w-11 items-center justify-center rounded-[10px] border text-lg font-bold"
                    style={{
                      backgroundColor: t.bg,
                      color: t.fg,
                      borderColor:
                        t.bg === 'var(--surface)' ? 'var(--tile-border)' : t.bg,
                    }}
                  >
                    {t.ch}
                    {t.dot && (
                      <span
                        className="absolute bottom-1 right-1 h-2 w-2 rounded-full"
                        style={{ backgroundColor: 'var(--accent)' }}
                      />
                    )}
                  </div>
                ))}
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--secondary)' }}>
                {ex.caption}
              </p>
            </div>
          ))}
        </div>

        <p className="text-xs" style={{ color: 'var(--secondary)' }}>
          <strong>Tip:</strong> Switch between <strong>Fyn Geez</strong> (phonetic
          QWERTY) and <strong>ፊደል</strong> (syllable grid) anytime on the keyboard
          bar. Physical keyboard typing also works on desktop!
        </p>

        <button
          type="button"
          onClick={onClose}
          className="mt-2 h-12 w-full rounded-full font-semibold"
          style={{ backgroundColor: 'var(--action)', color: 'var(--on-action)' }}
        >
          Start playing
        </button>
      </div>
    </ModalShell>
  );
}

/* ─────────────────────────── Stats & Share ─────────────────────────── */

interface StatsModalProps {
  stats: WordleStats;
  gameStatus: 'playing' | 'won' | 'lost';
  gameMode: GameMode;
  puzzleNumber: number;
  wordLength: 3 | 4 | 5;
  target: AmharicWordEntry;
  guesses: EvaluatedTile[][];
  onPlayNext: () => void;
  onSwitchToPractice: () => void;
  onClose: () => void;
}

export function StatsModal({
  stats,
  gameStatus,
  gameMode,
  puzzleNumber,
  wordLength,
  target,
  guesses,
  onPlayNext,
  onSwitchToPractice,
  onClose,
}: StatsModalProps) {
  const [copied, setCopied] = useState(false);
  const winRate =
    stats.played > 0 ? Math.round((stats.won / stats.played) * 100) : 0;
  const maxDist = Math.max(1, ...stats.distribution);

  const shareText = (() => {
    const header =
      gameMode === 'daily'
        ? `ቃል ጨዋታ #${puzzleNumber} (${wordLength} ፊደል) ${
            gameStatus === 'won' ? guesses.length : 'X'
          }/6`
        : `ቃል ጨዋታ · Practice (${wordLength} ፊደል) ${
            gameStatus === 'won' ? guesses.length : 'X'
          }/6`;
    const grid = guesses
      .map((row) =>
        row
          .map((t) =>
            t.status === 'correct'
              ? '🟩'
              : t.status === 'present'
                ? '🟨'
                : '⬜',
          )
          .join(''),
      )
      .join('\n');
    return `${header}\n\n${grid}`;
  })();

  async function handleShare() {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback ignored
    }
  }

  return (
    <ModalShell
      title={
        gameStatus === 'won'
          ? 'ጎበዝ! · You got it'
          : gameStatus === 'lost'
            ? 'ቀጣይ ጊዜ · Almost!'
            : 'ውጤቶች · Statistics'
      }
      subtitle={
        gameStatus !== 'playing'
          ? `${target.category} · ${guesses.length}/6 tries`
          : 'Your progress across daily and practice rounds.'
      }
      onClose={onClose}
    >
      {gameStatus !== 'playing' && (
        <div
          className="mb-5 rounded-[18px] border p-4 text-center"
          style={{
            backgroundColor: 'var(--tint)',
            borderColor: 'var(--divider)',
          }}
        >
          <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--on-tint)' }}>
            Answer
          </p>
          <p className="font-fidel mt-1 text-3xl font-bold" style={{ color: 'var(--on-tint)' }}>
            {target.word}
          </p>
          <p className="mt-1 text-sm font-medium" style={{ color: 'var(--on-tint)' }}>
            <span className="font-editorial-serif italic">{target.translit}</span>
            {' · '}
            {target.meaning}
          </p>
        </div>
      )}

      {/* Compact editorial KPI row */}
      <div
        className="grid grid-cols-4 gap-2 border-b pb-5 text-center"
        style={{ borderColor: 'var(--divider)' }}
      >
        {[
          { label: 'Played', value: stats.played },
          { label: 'Win %', value: `${winRate}` },
          { label: 'Streak', value: stats.currentStreak },
          { label: 'Best', value: stats.maxStreak },
        ].map((item) => (
          <div key={item.label}>
            <div className="tabular-nums text-2xl font-bold">{item.value}</div>
            <div className="text-xs" style={{ color: 'var(--secondary)' }}>
              {item.label}
            </div>
          </div>
        ))}
      </div>

      {/* Distribution bars */}
      <div className="py-5">
        <h3 className="mb-3 text-sm font-semibold">Guess distribution</h3>
        <div className="space-y-1.5">
          {stats.distribution.map((count, i) => {
            const pct = Math.max(8, Math.round((count / maxDist) * 100));
            const highlight = gameStatus === 'won' && guesses.length === i + 1;
            return (
              <div key={i} className="flex items-center gap-2 text-xs">
                <span className="tabular-nums w-3 font-semibold">{i + 1}</span>
                <div
                  className="h-6 flex-1 overflow-hidden rounded-[6px]"
                  style={{ backgroundColor: 'var(--sunken)' }}
                >
                  <div
                    className="tabular-nums flex h-full items-center justify-end rounded-[6px] px-2 font-semibold"
                    style={{
                      width: count === 0 ? '26px' : `${pct}%`,
                      backgroundColor: highlight
                        ? 'var(--tile-correct-bg)'
                        : 'var(--tile-absent-bg)',
                      color: '#FAF8F2',
                    }}
                  >
                    {count}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {gameStatus !== 'playing' && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full border font-semibold"
            style={{ borderColor: 'var(--outline)', color: 'var(--ink)' }}
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" /> Copied
              </>
            ) : (
              <>
                {typeof navigator !== 'undefined' && 'share' in navigator ? (
                  <Share2 className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                Share
              </>
            )}
          </button>
          <button
            type="button"
            onClick={gameMode === 'daily' ? onSwitchToPractice : onPlayNext}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full font-semibold"
            style={{ backgroundColor: 'var(--action)', color: 'var(--on-action)' }}
          >
            <Play className="h-4 w-4" />
            {gameMode === 'daily' ? 'Practice Word' : 'Next Word'}
          </button>
        </div>
      )}
    </ModalShell>
  );
}

/* ─────────────────────────── Settings ─────────────────────────── */

interface SettingsModalProps {
  settings: WordleSettings;
  onChange: (patch: Partial<WordleSettings>) => void;
  onClose: () => void;
}

export function SettingsModal({
  settings,
  onChange,
  onClose,
}: SettingsModalProps) {
  const toggles: Array<{
    key: keyof Pick<
      WordleSettings,
      'foldHomophones' | 'showFamilyHint' | 'showHomophoneKeys' | 'strictDictionary'
    >;
    title: string;
    desc: string;
  }> = [
    {
      key: 'foldHomophones',
      title: 'ሞክሼ ቀላል · Easy homophones',
      desc: 'Treat ሀ/ሐ/ኀ, ሰ/ሠ, አ/ዐ, and ጸ/ፀ as matching.',
    },
    {
      key: 'showFamilyHint',
      title: 'ቤተሰብ ፍንጭ · Family hint dot',
      desc: 'Show a subtle amber dot when a wrong Fidel shares a consonant family with the word.',
    },
    {
      key: 'showHomophoneKeys',
      title: 'Extra homophone keys (ሐ ሠ ኀ ዐ ፀ ኸ)',
      desc: 'Display historical duplicate families inside the ፊደል grid keyboard.',
    },
    {
      key: 'strictDictionary',
      title: 'Strict word list check',
      desc: 'Only accept words inside the built-in curated dictionary.',
    },
  ];

  const themes: Array<{ value: ThemePreference; label: string }> = [
    { value: 'system', label: 'Auto' },
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
  ];

  return (
    <ModalShell
      title="ቅንብሮች · Settings"
      subtitle="Customize your Fyn Geez keyboard and matching rules."
      onClose={onClose}
    >
      <div className="space-y-5">
        <div>
          <label
            className="mb-2 block text-xs font-semibold uppercase tracking-wide"
            style={{ color: 'var(--secondary)' }}
          >
            Appearance
          </label>
          <div
            className="grid grid-cols-3 rounded-full border p-1"
            style={{ borderColor: 'var(--divider)', backgroundColor: 'var(--sunken)' }}
          >
            {themes.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => onChange({ theme: t.value })}
                className="min-h-[38px] rounded-full text-sm font-semibold transition-colors"
                style={
                  settings.theme === t.value
                    ? { backgroundColor: 'var(--action)', color: 'var(--on-action)' }
                    : { color: 'var(--secondary)' }
                }
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y" style={{ borderColor: 'var(--divider)' }}>
          {toggles.map((item) => {
            const active = settings[item.key];
            return (
              <div
                key={item.key}
                className="flex items-start justify-between gap-4 py-3.5"
                style={{ borderColor: 'var(--divider)' }}
              >
                <div>
                  <p className="font-fidel text-sm font-semibold">{item.title}</p>
                  <p className="mt-0.5 text-xs" style={{ color: 'var(--secondary)' }}>
                    {item.desc}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={active}
                  aria-label={item.title}
                  onClick={() => onChange({ [item.key]: !active })}
                  className="relative mt-0.5 h-7 w-12 shrink-0 rounded-full transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--action)' : 'var(--divider)',
                  }}
                >
                  <span
                    className="absolute top-1 h-5 w-5 rounded-full bg-white transition-transform"
                    style={{
                      left: active ? '24px' : '4px',
                    }}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </ModalShell>
  );
}
