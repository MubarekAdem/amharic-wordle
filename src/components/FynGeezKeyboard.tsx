'use client';

import { ArrowBigUp, CornerDownLeft, Delete, Grid3X3, Keyboard } from 'lucide-react';
import {
  COMMON_FAMILY_BASES,
  HOMOPHONE_FAMILY_BASES,
  ORDER_VOWELS,
  getFamilyByBase,
  lookupFidel,
  type TileStatus,
} from '@/lib/fidel';
import type { KeyboardMode } from '@/lib/storage';

interface FynGeezKeyboardProps {
  mode: KeyboardMode;
  onModeChange: (mode: KeyboardMode) => void;
  currentInput: string[];
  selectedFamilyBase: string | null;
  shiftActive: boolean;
  onToggleShift: () => void;
  onPhoneticKey: (key: string) => void;
  onSelectFamily: (base: string) => void;
  onPickOrderFidel: (glyph: string, replaceLast: boolean) => void;
  onBackspace: () => void;
  onEnter: () => void;
  fidelStatuses: Map<string, TileStatus>;
  familyStatuses: Map<string, TileStatus>;
  showHomophoneKeys: boolean;
  disabled: boolean;
}

interface QwertyKeyDef {
  lower: string;
  upper: string;
  hintLower: string;
  hintUpper: string;
  isVowel?: boolean;
}

const QWERTY_ROWS: QwertyKeyDef[][] = [
  [
    { lower: 'q', upper: 'Q', hintLower: 'ቅ', hintUpper: 'ቋ' },
    { lower: 'w', upper: 'W', hintLower: 'ው', hintUpper: 'ው' },
    { lower: 'e', upper: 'E', hintLower: 'እ', hintUpper: 'ኤ', isVowel: true },
    { lower: 'r', upper: 'R', hintLower: 'ር', hintUpper: 'ር' },
    { lower: 't', upper: 'T', hintLower: 'ት', hintUpper: 'ጥ' },
    { lower: 'y', upper: 'Y', hintLower: 'ይ', hintUpper: 'ይ' },
    { lower: 'u', upper: 'U', hintLower: 'ኡ', hintUpper: 'ኡ', isVowel: true },
    { lower: 'i', upper: 'I', hintLower: 'ኢ', hintUpper: 'ኢ', isVowel: true },
    { lower: 'o', upper: 'O', hintLower: 'ኦ', hintUpper: 'ኦ', isVowel: true },
    { lower: 'p', upper: 'P', hintLower: 'ፕ', hintUpper: 'ጵ' },
  ],
  [
    { lower: 'a', upper: 'A', hintLower: 'አ', hintUpper: 'አ', isVowel: true },
    { lower: 's', upper: 'S', hintLower: 'ስ', hintUpper: 'ጽ' },
    { lower: 'd', upper: 'D', hintLower: 'ድ', hintUpper: 'ድ' },
    { lower: 'f', upper: 'F', hintLower: 'ፍ', hintUpper: 'ፍ' },
    { lower: 'g', upper: 'G', hintLower: 'ግ', hintUpper: 'ጓ' },
    { lower: 'h', upper: 'H', hintLower: 'ህ', hintUpper: 'ሕ' },
    { lower: 'j', upper: 'J', hintLower: 'ጅ', hintUpper: 'ጅ' },
    { lower: 'k', upper: 'K', hintLower: 'ክ', hintUpper: 'ኽ' },
    { lower: 'l', upper: 'L', hintLower: 'ል', hintUpper: 'ል' },
  ],
  [
    { lower: 'z', upper: 'Z', hintLower: 'ዝ', hintUpper: 'ዥ' },
    { lower: 'x', upper: 'X', hintLower: 'ሽ', hintUpper: 'ሽ' },
    { lower: 'c', upper: 'C', hintLower: 'ች', hintUpper: 'ጭ' },
    { lower: 'v', upper: 'V', hintLower: 'ቭ', hintUpper: 'ቭ' },
    { lower: 'b', upper: 'B', hintLower: 'ብ', hintUpper: 'ብ' },
    { lower: 'n', upper: 'N', hintLower: 'ን', hintUpper: 'ኝ' },
    { lower: 'm', upper: 'M', hintLower: 'ም', hintUpper: 'ም' },
  ],
];

function keySurfaceStyle(status: TileStatus | undefined): React.CSSProperties {
  if (status === 'correct') {
    return {
      backgroundColor: 'var(--tile-correct-bg)',
      color: 'var(--tile-correct-fg)',
      borderColor: 'var(--tile-correct-bg)',
    };
  }
  if (status === 'present') {
    return {
      backgroundColor: 'var(--tile-present-bg)',
      color: 'var(--tile-present-fg)',
      borderColor: 'var(--tile-present-bg)',
    };
  }
  if (status === 'absent') {
    return {
      backgroundColor: 'var(--tile-absent-bg)',
      color: 'var(--tile-absent-fg)',
      borderColor: 'var(--tile-absent-bg)',
      opacity: 0.72,
    };
  }
  return {
    backgroundColor: 'var(--surface)',
    color: 'var(--ink)',
    borderColor: 'var(--divider)',
  };
}

export function FynGeezKeyboard({
  mode,
  onModeChange,
  currentInput,
  selectedFamilyBase,
  shiftActive,
  onToggleShift,
  onPhoneticKey,
  onSelectFamily,
  onPickOrderFidel,
  onBackspace,
  onEnter,
  fidelStatuses,
  familyStatuses,
  showHomophoneKeys,
  disabled,
}: FynGeezKeyboardProps) {
  const lastChar =
    currentInput.length > 0 ? currentInput[currentInput.length - 1] : null;
  const lastInfo = lastChar ? lookupFidel(lastChar) : null;

  // Decide which consonant family powers the live 7-order vowel bar right above the keys:
  // If user tapped a base key in Fidel Grid mode, show that family (insert new Fidel);
  // otherwise follow the last typed Fidel in the current row (transform it in place!).
  const activeGridFamily =
    mode === 'fidel-grid' && selectedFamilyBase
      ? getFamilyByBase(selectedFamilyBase)
      : null;
  const stripFamily = activeGridFamily ?? lastInfo?.family ?? getFamilyByBase('ሰ');
  const replaceLastOnStripTap = activeGridFamily === null && lastInfo !== null;

  const familyBases = showHomophoneKeys
    ? [...COMMON_FAMILY_BASES, ...HOMOPHONE_FAMILY_BASES]
    : COMMON_FAMILY_BASES;

  return (
    <div
      className="w-full rounded-[22px] border p-2 sm:p-3"
      style={{
        backgroundColor: 'var(--sunken)',
        borderColor: 'var(--divider)',
      }}
    >
      {/* Top Bar: Mode Switch + Live 7-Order Vowel Strip (Fyn Geez signature!) */}
      <div className="mb-2 flex items-center gap-2">
        <div
          className="inline-flex shrink-0 rounded-full border p-0.5"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--divider)',
          }}
          role="group"
          aria-label="Keyboard layout mode"
        >
          <button
            type="button"
            onClick={() => onModeChange('fyn-geez')}
            className="flex min-h-[34px] items-center gap-1 rounded-full px-2.5 text-xs font-semibold transition-colors"
            style={
              mode === 'fyn-geez'
                ? { backgroundColor: 'var(--action)', color: 'var(--on-action)' }
                : { color: 'var(--secondary)' }
            }
            aria-pressed={mode === 'fyn-geez'}
          >
            <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Fyn Geez</span>
          </button>
          <button
            type="button"
            onClick={() => onModeChange('fidel-grid')}
            className="flex min-h-[34px] items-center gap-1 rounded-full px-2.5 text-xs font-semibold transition-colors"
            style={
              mode === 'fidel-grid'
                ? { backgroundColor: 'var(--action)', color: 'var(--on-action)' }
                : { color: 'var(--secondary)' }
            }
            aria-pressed={mode === 'fidel-grid'}
          >
            <Grid3X3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-fidel">ፊደል</span>
          </button>
        </div>

        <span
          className="min-w-0 truncate text-[11px] font-medium"
          style={{ color: 'var(--secondary)' }}
        >
          {replaceLastOnStripTap
            ? 'Tap a form to inflect:'
            : mode === 'fidel-grid'
              ? 'Choose a form to add:'
              : 'Type or tap vowels:'}
        </span>
      </div>

      {/* 7-Order Vowel Form Bar (+ optional 8th -wa form) */}
      {stripFamily && (
        <div
          className="no-scrollbar mb-2.5 flex items-center gap-1 overflow-x-auto pb-0.5"
          aria-label={`${stripFamily.base} 7-order vowel forms`}
        >
          {stripFamily.forms.map((glyph, idx) => {
            const st = fidelStatuses.get(glyph);
            const isActiveLast = replaceLastOnStripTap && lastChar === glyph;
            return (
              <button
                key={glyph}
                type="button"
                disabled={disabled}
                onClick={() => onPickOrderFidel(glyph, replaceLastOnStripTap)}
                className="font-fidel flex min-h-[46px] min-w-[42px] flex-1 flex-col items-center justify-center rounded-[12px] border transition-transform active:scale-95 disabled:opacity-50"
                style={{
                  ...keySurfaceStyle(st),
                  borderColor: isActiveLast
                    ? 'var(--action)'
                    : st
                      ? keySurfaceStyle(st).borderColor
                      : 'var(--divider)',
                  boxShadow: isActiveLast ? '0 0 0 1.5px var(--action)' : undefined,
                }}
                aria-label={`${glyph} (${ORDER_VOWELS[idx]})`}
              >
                <span className="text-[1.15rem] font-semibold leading-none">
                  {glyph}
                </span>
                <span
                  className="mt-0.5 font-sans text-[9px] font-semibold leading-none opacity-75"
                >
                  {ORDER_VOWELS[idx]}
                </span>
              </button>
            );
          })}
          {stripFamily.wa && (
            <button
              type="button"
              disabled={disabled}
              onClick={() =>
                onPickOrderFidel(stripFamily.wa!, replaceLastOnStripTap)
              }
              className="font-fidel flex min-h-[46px] min-w-[42px] flex-1 flex-col items-center justify-center rounded-[12px] border transition-transform active:scale-95 disabled:opacity-50"
              style={keySurfaceStyle(fidelStatuses.get(stripFamily.wa))}
              aria-label={`${stripFamily.wa} (wa)`}
            >
              <span className="text-[1.15rem] font-semibold leading-none">
                {stripFamily.wa}
              </span>
              <span className="mt-0.5 font-sans text-[9px] font-semibold leading-none opacity-75">
                wa
              </span>
            </button>
          )}
        </div>
      )}

      {/* Mode 1: Fyn Geez Phonetic QWERTY */}
      {mode === 'fyn-geez' ? (
        <div className="flex flex-col gap-1.5">
          {QWERTY_ROWS.map((row, rowIdx) => (
            <div
              key={rowIdx}
              className="flex items-center justify-center gap-1 sm:gap-1.5"
            >
              {rowIdx === 2 && (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={onToggleShift}
                  aria-label="Toggle ejective shift keys"
                  aria-pressed={shiftActive}
                  className="flex h-[48px] min-w-[42px] items-center justify-center rounded-[11px] border px-2 font-semibold transition-transform active:scale-95 disabled:opacity-50"
                  style={
                    shiftActive
                      ? {
                          backgroundColor: 'var(--accent)',
                          color: 'var(--on-action)',
                          borderColor: 'var(--accent)',
                        }
                      : {
                          backgroundColor: 'var(--surface)',
                          color: 'var(--ink)',
                          borderColor: 'var(--divider)',
                        }
                  }
                >
                  <ArrowBigUp className="h-5 w-5" aria-hidden="true" />
                </button>
              )}

              {row.map((keyDef) => {
                const charKey = shiftActive ? keyDef.upper : keyDef.lower;
                const fidelHint = shiftActive ? keyDef.hintUpper : keyDef.hintLower;
                const famBase = lookupFidel(fidelHint)?.family.base;
                const status = famBase
                  ? familyStatuses.get(famBase)
                  : undefined;

                return (
                  <button
                    key={keyDef.lower}
                    type="button"
                    disabled={disabled}
                    onClick={() => onPhoneticKey(charKey)}
                    className="flex h-[48px] flex-1 flex-col items-center justify-center rounded-[11px] border transition-transform active:scale-95 disabled:opacity-50"
                    style={{
                      ...keySurfaceStyle(status),
                      borderBottomWidth: keyDef.isVowel && !status ? '2px' : '1px',
                      borderBottomColor:
                        keyDef.isVowel && !status
                          ? 'var(--accent)'
                          : keySurfaceStyle(status).borderColor,
                    }}
                    aria-label={`${charKey} (${fidelHint})`}
                  >
                    <span className="font-fidel text-[0.98rem] font-semibold leading-none">
                      {fidelHint}
                    </span>
                    <span className="mt-0.5 text-[10px] font-medium leading-none opacity-70">
                      {charKey}
                    </span>
                  </button>
                );
              })}

              {rowIdx === 2 && (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={onBackspace}
                  aria-label="Delete last Fidel"
                  className="flex h-[48px] min-w-[44px] items-center justify-center rounded-[11px] border px-2 transition-transform active:scale-95 disabled:opacity-50"
                  style={{
                    backgroundColor: 'var(--surface)',
                    color: 'var(--ink)',
                    borderColor: 'var(--divider)',
                  }}
                >
                  <Delete className="h-5 w-5" aria-hidden="true" />
                </button>
              )}
            </div>
          ))}

          {/* Bottom Action Row */}
          <div className="mt-0.5 flex items-center gap-1.5">
            <button
              type="button"
              disabled={disabled}
              onClick={onEnter}
              className="flex h-[46px] flex-1 items-center justify-center gap-2 rounded-full font-semibold transition-transform active:scale-[0.98] disabled:opacity-50"
              style={{
                backgroundColor: 'var(--action)',
                color: 'var(--on-action)',
              }}
            >
              <CornerDownLeft className="h-4 w-4" aria-hidden="true" />
              <span className="font-fidel">አስገባ</span>
              <span className="text-xs opacity-80">Enter</span>
            </button>
          </div>
        </div>
      ) : (
        /* Mode 2: ፊደል Base Consonant Grid */
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {familyBases.map((base) => {
              const fam = getFamilyByBase(base);
              const selected = selectedFamilyBase === base;
              const status = familyStatuses.get(base);
              return (
                <button
                  key={base}
                  type="button"
                  disabled={disabled}
                  onClick={() => onSelectFamily(base)}
                  className="font-fidel flex h-[44px] flex-col items-center justify-center rounded-[10px] border transition-transform active:scale-95 disabled:opacity-50"
                  style={{
                    ...keySurfaceStyle(status),
                    borderColor: selected
                      ? 'var(--action)'
                      : keySurfaceStyle(status).borderColor,
                    boxShadow: selected ? '0 0 0 1.5px var(--action)' : undefined,
                  }}
                  aria-label={`${base} family (${fam?.latin ?? ''})`}
                  aria-pressed={selected}
                >
                  <span className="text-[1.1rem] font-semibold leading-none">
                    {base}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={disabled}
              onClick={onBackspace}
              aria-label="Delete last Fidel"
              className="flex h-[46px] items-center justify-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition-transform active:scale-95 disabled:opacity-50"
              style={{
                backgroundColor: 'var(--surface)',
                color: 'var(--ink)',
                borderColor: 'var(--divider)',
              }}
            >
              <Delete className="h-4 w-4" aria-hidden="true" />
              <span className="font-fidel">አጥፋ</span>
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={onEnter}
              className="flex h-[46px] flex-1 items-center justify-center gap-2 rounded-full font-semibold transition-transform active:scale-[0.98] disabled:opacity-50"
              style={{
                backgroundColor: 'var(--action)',
                color: 'var(--on-action)',
              }}
            >
              <CornerDownLeft className="h-4 w-4" aria-hidden="true" />
              <span className="font-fidel">አስገባ</span>
              <span className="text-xs opacity-80">Enter</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
