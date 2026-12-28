'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart3, HelpCircle, RotateCcw, Settings2 } from 'lucide-react';
import {
  applyPhoneticKey,
  canonicalBase,
  evaluateGuess,
  normalizeWord,
  splitFidels,
  upgradeStatus,
  type EvaluatedTile,
  type TileStatus,
} from '@/lib/fidel';
import {
  DEFAULT_SETTINGS,
  DEFAULT_STATS,
  loadDailyState,
  loadSettings,
  loadStats,
  saveDailyState,
  saveSettings,
  saveStats,
  type GameMode,
  type WordleSettings,
  type WordleStats,
} from '@/lib/storage';
import {
  findWordInDictionary,
  getAddisDateKey,
  getDailyWordEntry,
  getRandomWordEntry,
  WORDS_BY_LENGTH,
  type AmharicWordEntry,
} from '@/lib/words';
import { Board } from './Board';
import { FynGeezKeyboard } from './FynGeezKeyboard';
import { HelpModal, SettingsModal, StatsModal } from './Modals';

const MAX_GUESSES = 6;

export function AmharicWordle() {
  const [hydrated, setHydrated] = useState(false);
  const [settings, setSettings] = useState<WordleSettings>(DEFAULT_SETTINGS);
  const [stats, setStats] = useState<WordleStats>(DEFAULT_STATS);

  const [mode, setMode] = useState<GameMode>('daily');
  const [wordLength, setWordLength] = useState<3 | 4 | 5>(4);
  const [dateKey, setDateKey] = useState('2026-01-01');
  const [puzzleNumber, setPuzzleNumber] = useState(1);
  const [target, setTarget] = useState<AmharicWordEntry>(
    WORDS_BY_LENGTH[4][0],
  );

  const [guessWords, setGuessWords] = useState<string[]>([]);
  const [currentInput, setCurrentInput] = useState<string[]>([]);
  const [selectedFamilyBase, setSelectedFamilyBase] = useState<string | null>(
    null,
  );
  const [shiftActive, setShiftActive] = useState(false);
  const [gameStatus, setGameStatus] = useState<'playing' | 'won' | 'lost'>(
    'playing',
  );

  const [toast, setToast] = useState<string | null>(null);
  const [shakeRow, setShakeRow] = useState(false);
  const [lastRevealRow, setLastRevealRow] = useState<number | null>(null);
  const [activeModal, setActiveModal] = useState<
    null | 'help' | 'stats' | 'settings'
  >(null);

  const showToast = useCallback((msg: string, duration = 2200) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, duration);
  }, []);

  // Load saved settings, stats, and Addis Ababa daily puzzle on mount.
  useEffect(() => {
    const loadedSettings = loadSettings();
    const loadedStats = loadStats();
    const todayKey = getAddisDateKey();
    const { entry, puzzleNumber: num } = getDailyWordEntry(4, todayKey);
    const savedDaily = loadDailyState(4);

    setSettings(loadedSettings);
    setStats(loadedStats);
    setDateKey(todayKey);
    setPuzzleNumber(num);
    setTarget(entry);

    if (savedDaily && savedDaily.dateKey === todayKey) {
      setGuessWords(savedDaily.guesses);
      setGameStatus(savedDaily.status);
    }
    setHydrated(true);
  }, []);

  // Apply explicit Light/Dark theme attribute on <html>.
  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    if (settings.theme === 'system') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', settings.theme);
    }
    saveSettings(settings);
  }, [settings, hydrated]);

  const loadRound = useCallback(
    (nextMode: GameMode, nextLength: 3 | 4 | 5) => {
      const todayKey = getAddisDateKey();
      setMode(nextMode);
      setWordLength(nextLength);
      setCurrentInput([]);
      setSelectedFamilyBase(null);
      setShiftActive(false);
      setLastRevealRow(null);
      setToast(null);

      if (nextMode === 'daily') {
        const { entry, puzzleNumber: num } = getDailyWordEntry(
          nextLength,
          todayKey,
        );
        const saved = loadDailyState(nextLength);
        setDateKey(todayKey);
        setPuzzleNumber(num);
        setTarget(entry);
        if (saved && saved.dateKey === todayKey) {
          setGuessWords(saved.guesses);
          setGameStatus(saved.status);
        } else {
          setGuessWords([]);
          setGameStatus('playing');
        }
      } else {
        setTarget((prev) => getRandomWordEntry(nextLength, prev.word));
        setGuessWords([]);
        setGameStatus('playing');
      }
    },
    [],
  );

  const startNewPracticeWord = useCallback(() => {
    setMode('practice');
    setTarget((prev) => getRandomWordEntry(wordLength, prev.word));
    setGuessWords([]);
    setCurrentInput([]);
    setSelectedFamilyBase(null);
    setShiftActive(false);
    setLastRevealRow(null);
    setGameStatus('playing');
    setActiveModal(null);
  }, [wordLength]);

  const targetFidels = useMemo(() => splitFidels(target.word), [target.word]);

  const evaluatedGuesses: EvaluatedTile[][] = useMemo(
    () =>
      guessWords.map((word) =>
        evaluateGuess(splitFidels(word), targetFidels, settings.foldHomophones),
      ),
    [guessWords, targetFidels, settings.foldHomophones],
  );

  // Track best Wordle status per exact Fidel and per base consonant family.
  const { fidelStatuses, familyStatuses } = useMemo(() => {
    const fMap = new Map<string, TileStatus>();
    const famMap = new Map<string, TileStatus>();
    for (const row of evaluatedGuesses) {
      for (const tile of row) {
        fMap.set(tile.char, upgradeStatus(fMap.get(tile.char), tile.status));
        const base = canonicalBase(tile.char, settings.foldHomophones);
        famMap.set(base, upgradeStatus(famMap.get(base), tile.status));
      }
    }
    return { fidelStatuses: fMap, familyStatuses: famMap };
  }, [evaluatedGuesses, settings.foldHomophones]);

  const handlePhoneticKey = useCallback(
    (key: string) => {
      if (gameStatus !== 'playing') return;
      setSelectedFamilyBase(null);
      setCurrentInput((prev) => applyPhoneticKey(prev, key, wordLength));
      if (shiftActive) setShiftActive(false);
    },
    [gameStatus, shiftActive, wordLength],
  );

  const handlePickOrderFidel = useCallback(
    (glyph: string, replaceLast: boolean) => {
      if (gameStatus !== 'playing') return;
      setCurrentInput((prev) => {
        if (replaceLast && prev.length > 0) {
          const next = [...prev];
          next[next.length - 1] = glyph;
          return next;
        }
        if (prev.length >= wordLength) return prev;
        return [...prev, glyph];
      });
      setSelectedFamilyBase(null);
    },
    [gameStatus, wordLength],
  );

  const handleBackspace = useCallback(() => {
    if (gameStatus !== 'playing') return;
    setSelectedFamilyBase(null);
    setCurrentInput((prev) => prev.slice(0, -1));
  }, [gameStatus]);

  const handleSubmit = useCallback(() => {
    if (gameStatus !== 'playing') return;
    if (currentInput.length < wordLength) {
      setShakeRow(true);
      window.setTimeout(() => setShakeRow(false), 400);
      showToast(`${wordLength} ፊደል አስገባ · Enter ${wordLength} Fidels`);
      return;
    }

    const guessWord = currentInput.join('');

    if (settings.strictDictionary) {
      const found = findWordInDictionary(
        guessWord,
        wordLength,
        settings.foldHomophones,
      );
      if (!found) {
        setShakeRow(true);
        window.setTimeout(() => setShakeRow(false), 400);
        showToast('ቃሉ በዝርዝሩ የለም · Word not in list');
        return;
      }
    }

    const nextGuesses = [...guessWords, guessWord];
    const isWin =
      normalizeWord(guessWord, settings.foldHomophones) ===
      normalizeWord(target.word, settings.foldHomophones);
    const isLoss = !isWin && nextGuesses.length >= MAX_GUESSES;
    const nextStatus: 'playing' | 'won' | 'lost' = isWin
      ? 'won'
      : isLoss
        ? 'lost'
        : 'playing';

    setGuessWords(nextGuesses);
    setCurrentInput([]);
    setSelectedFamilyBase(null);
    setLastRevealRow(nextGuesses.length - 1);
    setGameStatus(nextStatus);

    if (mode === 'daily') {
      saveDailyState({
        dateKey,
        length: wordLength,
        guesses: nextGuesses,
        status: nextStatus,
      });
    }

    if (isWin || isLoss) {
      const nextDist = [...stats.distribution] as WordleStats['distribution'];
      if (isWin) {
        nextDist[nextGuesses.length - 1] += 1;
      }
      const nextStreak = isWin ? stats.currentStreak + 1 : 0;
      const nextStats: WordleStats = {
        played: stats.played + 1,
        won: stats.won + (isWin ? 1 : 0),
        currentStreak: nextStreak,
        maxStreak: Math.max(stats.maxStreak, nextStreak),
        distribution: nextDist,
      };
      setStats(nextStats);
      saveStats(nextStats);

      showToast(
        isWin ? 'ጎበዝ! · Amazing!' : `${target.word} (${target.meaning})`,
        2600,
      );
      window.setTimeout(() => setActiveModal('stats'), 820);
    }
  }, [
    currentInput,
    dateKey,
    gameStatus,
    guessWords,
    mode,
    settings.foldHomophones,
    settings.strictDictionary,
    showToast,
    stats,
    target.meaning,
    target.word,
    wordLength,
  ]);

  // Support physical desktop keyboard seamlessly using Fyn Geez phonetic keys!
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeModal) {
        if (e.key === 'Escape') setActiveModal(null);
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (gameStatus !== 'playing') return;

      if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmit();
        return;
      }
      if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
        return;
      }
      if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        handlePhoneticKey(e.key);
        return;
      }
      // Also allow typing direct Amharic Unicode characters via OS IME!
      if (/^[\u1200-\u135A]$/.test(e.key)) {
        e.preventDefault();
        handlePickOrderFidel(e.key, false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeModal,
    gameStatus,
    handleBackspace,
    handlePhoneticKey,
    handlePickOrderFidel,
    handleSubmit,
  ]);

  const updateSettings = (patch: Partial<WordleSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  return (
    <div
      className="mx-auto flex min-h-dvh w-full max-w-[540px] flex-col px-3 pb-4 pt-3 sm:px-4 sm:pt-4"
      style={{ backgroundColor: 'var(--canvas)', color: 'var(--ink)' }}
    >
      {/* Anchored Editorial Header Rail */}
      <header
        className="flex items-center justify-between gap-2 border-b pb-3"
        style={{ borderColor: 'var(--divider)' }}
      >
        <div className="min-w-0">
          <h1 className="font-fidel flex items-baseline gap-2 text-[1.4rem] font-bold leading-tight sm:text-[1.6rem]">
            <span>ቃል ጨዋታ</span>
            <span
              className="font-editorial-serif text-sm font-normal italic sm:text-base"
              style={{ color: 'var(--secondary)' }}
            >
              Amharic Wordle
            </span>
          </h1>
          <p
            className="tabular-nums text-xs font-medium"
            style={{ color: 'var(--secondary)' }}
          >
            {mode === 'daily'
              ? `የዕለቱ #${puzzleNumber} · ${dateKey} · ${WORDS_BY_LENGTH[wordLength].length} words`
              : `ልምምድ · Practice · ${wordLength} ፊደል`}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveModal('help')}
            aria-label="How to play"
            className="flex h-10 w-10 items-center justify-center rounded-full border transition-colors hover:opacity-80"
            style={{ borderColor: 'var(--divider)', color: 'var(--ink)' }}
          >
            <HelpCircle className="h-[18px] w-[18px]" />
          </button>
          <button
            type="button"
            onClick={() => setActiveModal('stats')}
            aria-label="Statistics"
            className="flex h-10 w-10 items-center justify-center rounded-full border transition-colors hover:opacity-80"
            style={{ borderColor: 'var(--divider)', color: 'var(--ink)' }}
          >
            <BarChart3 className="h-[18px] w-[18px]" />
          </button>
          <button
            type="button"
            onClick={() => setActiveModal('settings')}
            aria-label="Settings"
            className="flex h-10 w-10 items-center justify-center rounded-full border transition-colors hover:opacity-80"
            style={{ borderColor: 'var(--divider)', color: 'var(--ink)' }}
          >
            <Settings2 className="h-[18px] w-[18px]" />
          </button>
        </div>
      </header>

      {/* Mode & Fidel Length Controls */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex rounded-full border p-0.5"
          style={{
            backgroundColor: 'var(--sunken)',
            borderColor: 'var(--divider)',
          }}
          role="group"
          aria-label="Game mode"
        >
          {(['daily', 'practice'] as GameMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => loadRound(m, wordLength)}
              className="font-fidel min-h-[34px] rounded-full px-3 text-xs font-semibold transition-colors"
              style={
                mode === m
                  ? {
                      backgroundColor: 'var(--action)',
                      color: 'var(--on-action)',
                    }
                  : { color: 'var(--secondary)' }
              }
            >
              {m === 'daily' ? 'የዕለቱ · Daily' : 'ልምምድ · Practice'}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <div
            className="inline-flex rounded-full border p-0.5"
            style={{
              backgroundColor: 'var(--sunken)',
              borderColor: 'var(--divider)',
            }}
            role="group"
            aria-label="Fidel word length"
          >
            {([3, 4, 5] as const).map((len) => (
              <button
                key={len}
                type="button"
                onClick={() => loadRound(mode, len)}
                className="tabular-nums min-h-[34px] min-w-[34px] rounded-full px-2.5 text-xs font-semibold transition-colors"
                style={
                  wordLength === len
                    ? {
                        backgroundColor: 'var(--action)',
                        color: 'var(--on-action)',
                      }
                    : { color: 'var(--secondary)' }
                }
                aria-label={`${len} Fidels`}
              >
                {len}
              </button>
            ))}
          </div>

          {mode === 'practice' && (
            <button
              type="button"
              onClick={startNewPracticeWord}
              aria-label="New practice word"
              className="flex h-[36px] w-[36px] items-center justify-center rounded-full border transition-colors hover:opacity-80"
              style={{
                borderColor: 'var(--divider)',
                backgroundColor: 'var(--surface)',
                color: 'var(--ink)',
              }}
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Transient Feedback Notice */}
      <div className="mt-2 flex h-7 items-center justify-center" aria-live="polite">
        {toast && (
          <div
            className="font-fidel rounded-full px-3.5 py-1 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--ink)',
              color: 'var(--canvas)',
            }}
          >
            {toast}
          </div>
        )}
      </div>

      {/* Game Board */}
      <main className="flex flex-1 flex-col items-center justify-center py-2">
        <Board
          wordLength={wordLength}
          maxGuesses={MAX_GUESSES}
          guesses={evaluatedGuesses}
          currentInput={currentInput}
          gameStatus={gameStatus}
          shakeRow={shakeRow}
          showFamilyHint={settings.showFamilyHint}
          lastRevealRow={lastRevealRow}
        />

        {gameStatus !== 'playing' && (
          <button
            type="button"
            onClick={() => setActiveModal('stats')}
            className="mt-3 rounded-full border px-4 py-1.5 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--tint)',
              color: 'var(--on-tint)',
              borderColor: 'var(--divider)',
            }}
          >
            {gameStatus === 'won'
              ? `ጎበዝ! ${target.word} · View stats & share`
              : `${target.word} (${target.meaning}) · View stats`}
          </button>
        )}
      </main>

      {/* Dual-mode Fyn Geez & 7-order Fidel Keyboard */}
      <section aria-label="Amharic keyboard" className="mt-2">
        <FynGeezKeyboard
          mode={settings.keyboardMode}
          onModeChange={(next) => updateSettings({ keyboardMode: next })}
          currentInput={currentInput}
          selectedFamilyBase={selectedFamilyBase}
          shiftActive={shiftActive}
          onToggleShift={() => setShiftActive((v) => !v)}
          onPhoneticKey={handlePhoneticKey}
          onSelectFamily={(base) => setSelectedFamilyBase(base)}
          onPickOrderFidel={handlePickOrderFidel}
          onBackspace={handleBackspace}
          onEnter={handleSubmit}
          fidelStatuses={fidelStatuses}
          familyStatuses={familyStatuses}
          showHomophoneKeys={settings.showHomophoneKeys}
          disabled={gameStatus !== 'playing'}
        />
      </section>

      {activeModal === 'help' && (
        <HelpModal onClose={() => setActiveModal(null)} />
      )}
      {activeModal === 'stats' && (
        <StatsModal
          stats={stats}
          gameStatus={gameStatus}
          gameMode={mode}
          puzzleNumber={puzzleNumber}
          wordLength={wordLength}
          target={target}
          guesses={evaluatedGuesses}
          onPlayNext={startNewPracticeWord}
          onSwitchToPractice={() => {
            setActiveModal(null);
            loadRound('practice', wordLength);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}
      {activeModal === 'settings' && (
        <SettingsModal
          settings={settings}
          onChange={updateSettings}
          onClose={() => setActiveModal(null)}
        />
      )}
    </div>
  );
}
