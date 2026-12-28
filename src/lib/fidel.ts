/**
 * Complete Ethiopic (Amharic) Fidel engine & Fyn Geez-style phonetic input mapper.
 *
 * Every Amharic syllable (Fidel) occupies a single Unicode code point
 * arranged in systematic 8-slot rows (orders 0..6 are the 7 vowel forms,
 * slot 7 is the labialized -wa form where defined).
 */

export interface FidelFamily {
  /** Base 1st-order (ግዕዝ) glyph, used as the family key. */
  base: string;
  /** Unicode code point start of the 7-order row. */
  codeStart: number;
  /** Primary Latin phonetic key label (Fyn Geez). */
  latin: string;
  /** Exact 7 vowel forms [ä, u, i, a, e, ə, o] (+ optional 8th -wa form). */
  forms: string[];
  /** Optional labialized -wa glyph (e.g. ቧ, ቋ, ጓ). */
  wa?: string;
}

const RAW_FAMILIES: Array<{
  codeStart: number;
  latin: string;
  wa?: string;
  /** Override for families with non-standard offset rows. */
  extraForms?: string[];
}> = [
  { codeStart: 0x1200, latin: 'h' }, // ሀ
  { codeStart: 0x1208, latin: 'l', wa: 'ሏ' }, // ለ
  { codeStart: 0x1210, latin: 'H', wa: 'ሗ' }, // ሐ
  { codeStart: 0x1218, latin: 'm', wa: 'ሟ' }, // መ
  { codeStart: 0x1220, latin: 'sz', wa: 'ሧ' }, // ሠ
  { codeStart: 0x1228, latin: 'r', wa: 'ሯ' }, // ረ
  { codeStart: 0x1230, latin: 's', wa: 'ሷ' }, // ሰ
  { codeStart: 0x1238, latin: 'sh', wa: 'ሿ' }, // ሸ
  { codeStart: 0x1240, latin: 'q', wa: 'ቋ' }, // ቀ
  { codeStart: 0x1260, latin: 'b', wa: 'ቧ' }, // በ
  { codeStart: 0x1268, latin: 'v', wa: 'ቯ' }, // ቨ
  { codeStart: 0x1270, latin: 't', wa: 'ቷ' }, // ተ
  { codeStart: 0x1278, latin: 'c', wa: 'ቿ' }, // ቸ
  { codeStart: 0x1280, latin: 'hx', wa: 'ኋ' }, // ኀ
  { codeStart: 0x1290, latin: 'n', wa: 'ኗ' }, // ነ
  { codeStart: 0x1298, latin: 'ny', wa: 'ኟ' }, // ኘ
  { codeStart: 0x12a0, latin: 'a' }, // አ
  { codeStart: 0x12a8, latin: 'k', wa: 'ኳ' }, // ከ
  { codeStart: 0x12b8, latin: 'kh' }, // ኸ
  { codeStart: 0x12c8, latin: 'w' }, // ወ
  { codeStart: 0x12d0, latin: 'aa' }, // ዐ
  { codeStart: 0x12d8, latin: 'z', wa: 'ዟ' }, // ዘ
  { codeStart: 0x12e0, latin: 'zh', wa: 'ዧ' }, // ዠ
  { codeStart: 0x12e8, latin: 'y' }, // የ
  { codeStart: 0x12f0, latin: 'd', wa: 'ዷ' }, // ደ
  { codeStart: 0x1300, latin: 'j', wa: 'ጇ' }, // ጀ
  { codeStart: 0x1308, latin: 'g', wa: 'ጓ' }, // ገ
  { codeStart: 0x1320, latin: 'T', wa: 'ጧ' }, // ጠ
  { codeStart: 0x1328, latin: 'C', wa: 'ጯ' }, // ጨ
  { codeStart: 0x1330, latin: 'P', wa: 'ጱ' }, // ጰ (override wa below)
  { codeStart: 0x1338, latin: 'ts', wa: 'ጿ' }, // ጸ
  { codeStart: 0x1340, latin: 'tz' }, // ፀ
  { codeStart: 0x1348, latin: 'f', wa: 'ፏ' }, // ፈ
  { codeStart: 0x1350, latin: 'p', wa: 'ፗ' }, // ፐ
];

export const FIDEL_FAMILIES: FidelFamily[] = RAW_FAMILIES.map((item) => {
  const forms = Array.from({ length: 7 }, (_, order) =>
    String.fromCodePoint(item.codeStart + order),
  );
  const wa = item.codeStart === 0x1330 ? 'ጷ' : item.wa;
  return {
    base: forms[0],
    codeStart: item.codeStart,
    latin: item.latin,
    forms,
    wa,
  };
});

/** Primary 28 families displayed in the clean ፊደል Grid keyboard (omits rare archaic duplicates by default, still accessible via a toggle). */
export const COMMON_FAMILY_BASES = [
  'ሀ', 'ለ', 'መ', 'ረ', 'ሰ', 'ሸ', 'ቀ',
  'በ', 'ተ', 'ቸ', 'ነ', 'ኘ', 'አ', 'ከ',
  'ወ', 'ዘ', 'ዠ', 'የ', 'ደ', 'ጀ', 'ገ',
  'ጠ', 'ጨ', 'ጰ', 'ጸ', 'ፈ', 'ፐ', 'ቨ',
];

export const HOMOPHONE_FAMILY_BASES = ['ሐ', 'ሠ', 'ኀ', 'ዐ', 'ፀ', 'ኸ'];

export const ORDER_LABELS = ['ግዕዝ', 'ካዕብ', 'ሣልስ', 'ራብዕ', 'ኃምስ', 'ሳድስ', 'ሳብዕ'] as const;
export const ORDER_VOWELS = ['e', 'u', 'i', 'a', 'ie', 'ə', 'o'] as const;

/** Maps every Fidel character (including -wa forms) to its family metadata + vowel order (0..7). */
export interface FidelLookup {
  family: FidelFamily;
  order: number; // 0..6 for standard, 7 for -wa
}

const CHAR_MAP = new Map<string, FidelLookup>();
for (const family of FIDEL_FAMILIES) {
  family.forms.forEach((glyph, order) => {
    CHAR_MAP.set(glyph, { family, order });
  });
  if (family.wa) {
    CHAR_MAP.set(family.wa, { family, order: 7 });
  }
}

export function lookupFidel(ch: string): FidelLookup | null {
  return CHAR_MAP.get(ch) ?? null;
}

export function getFamilyByBase(base: string): FidelFamily | null {
  return CHAR_MAP.get(base)?.family ?? null;
}

/** Homophone (ሞክሼ) canonical base mapping: collapses historically equivalent Amharic consonants. */
const HOMOPHONE_CANONICAL_BASE: Record<string, string> = {
  'ሐ': 'ሀ',
  'ኀ': 'ሀ',
  'ሠ': 'ሰ',
  'ዐ': 'አ',
  'ፀ': 'ጸ',
};

/** Splits an Amharic string cleanly into individual Fidel characters (Unicode code points). */
export function splitFidels(text: string): string[] {
  return Array.from(text.normalize('NFC')).filter((ch) => ch.trim().length > 0);
}

/** Returns the canonical family base (optionally collapsing ሞክሼ homophones). */
export function canonicalBase(ch: string, foldHomophones: boolean): string {
  const info = lookupFidel(ch);
  if (!info) return ch;
  if (!foldHomophones) return info.family.base;
  return HOMOPHONE_CANONICAL_BASE[info.family.base] ?? info.family.base;
}

/** Returns a normalized Fidel for Wordle comparison (collapsing ሞክሼ homophones + ሀ/ሃ note if enabled). */
export function normalizeFidel(ch: string, foldHomophones: boolean): string {
  if (!foldHomophones) return ch;
  const info = lookupFidel(ch);
  if (!info) return ch;
  const foldedBase = HOMOPHONE_CANONICAL_BASE[info.family.base] ?? info.family.base;
  const targetFamily = getFamilyByBase(foldedBase);
  if (!targetFamily) return ch;
  if (info.order === 7 && targetFamily.wa) return targetFamily.wa;
  return targetFamily.forms[Math.min(info.order, 6)];
}

export function normalizeWord(word: string, foldHomophones: boolean): string {
  return splitFidels(word)
    .map((ch) => normalizeFidel(ch, foldHomophones))
    .join('');
}

/* -------------------------------------------------------------------------- */
/*                         Fyn Geez Phonetic Typing                           */
/* -------------------------------------------------------------------------- */

/** Single Latin key -> default 6th-order (ሳድስ) Fidel inserted when starting a new syllable. */
const PHONETIC_CONSONANTS: Record<string, string> = {
  h: 'ህ',
  H: 'ሕ',
  l: 'ል',
  m: 'ም',
  r: 'ር',
  s: 'ስ',
  S: 'ጽ',
  x: 'ሽ',
  q: 'ቅ',
  Q: 'ቋ',
  b: 'ብ',
  v: 'ቭ',
  t: 'ት',
  T: 'ጥ',
  c: 'ች',
  C: 'ጭ',
  n: 'ን',
  N: 'ኝ',
  k: 'ክ',
  K: 'ኽ',
  w: 'ው',
  z: 'ዝ',
  Z: 'ዥ',
  y: 'ይ',
  d: 'ድ',
  j: 'ጅ',
  g: 'ግ',
  G: 'ጓ',
  f: 'ፍ',
  p: 'ፕ',
  P: 'ጵ',
};

/** Standalone vowel keys when there is no preceding consonant to inflect. */
const STANDALONE_VOWELS: Record<string, string> = {
  e: 'እ',
  u: 'ኡ',
  i: 'ኢ',
  a: 'አ',
  E: 'ኤ',
  o: 'ኦ',
};

/** Digraph upgrades when typing a second consonant right after a 6th-order consonant (Fyn Geez style). */
const DIGRAPH_UPGRADES: Record<string, string> = {
  'ስ+h': 'ሽ',
  'ዝ+h': 'ዥ',
  'ን+y': 'ኝ',
  'ት+s': 'ጽ',
  'ክ+h': 'ኽ',
  'ፕ+h': 'ጵ',
  'ት+h': 'ጥ',
  'ች+h': 'ጭ',
};

/**
 * Applies a single Fyn Geez phonetic keystroke to the current Fidel buffer.
 * Supports:
 * - Consonant insertion (s → ስ, b → ብ)
 * - Vowel inflection on the last Fidel (ስ + a → ሳ, ሰ + e → ሴ, ብ + u → ቡ)
 * - Labialized -wa inflection (ቡ + a → ቧ, ቁ + a → ቋ, ጉ + a → ጓ)
 * - Digraph upgrades (ስ + h → ሽ, ን + y → ኝ, ዝ + h → ዥ, ት + s → ጽ)
 * - Caps ejectives (T → ጥ, C → ጭ, S → ጽ, P → ጵ, H → ሕ)
 */
export function applyPhoneticKey(
  current: string[],
  key: string,
  maxLength: number,
): string[] {
  const next = [...current];
  const last = next.length > 0 ? next[next.length - 1] : null;
  const lastInfo = last ? lookupFidel(last) : null;

  // 1. Digraph upgrades (e.g. s+h -> ሽ, n+y -> ኝ)
  if (last && lastInfo && lastInfo.order === 5) {
    const upgrade = DIGRAPH_UPGRADES[`${last}+${key}`];
    if (upgrade) {
      next[next.length - 1] = upgrade;
      return next;
    }
  }

  // 2. Vowel inflections on the preceding Fidel
  if (lastInfo && (key === 'e' || key === 'u' || key === 'i' || key === 'a' || key === 'o' || key === 'E')) {
    const fam = lastInfo.family;
    const isVowelStandalone = fam.base === 'አ' || fam.base === 'ዐ';

    // Handle -wa when pressing 'a' after 2nd-order (-u) e.g. b+u+a -> ቧ
    if (key === 'a' && lastInfo.order === 1 && fam.wa && !isVowelStandalone) {
      next[next.length - 1] = fam.wa;
      return next;
    }

    // Handle double 'e' -> 5th order (ኃምስ / -ie): e.g. s+e -> ሰ, +e -> ሴ
    if (key === 'e' && lastInfo.order === 0) {
      next[next.length - 1] = fam.forms[4];
      return next;
    }

    // Handle 'i'+'e' -> 5th order (ኃምስ / -ie): e.g. s+i -> ሲ, +e -> ሴ
    if (key === 'e' && lastInfo.order === 2) {
      next[next.length - 1] = fam.forms[4];
      return next;
    }

    // Standard vowel transformations from 6th order (ሳድስ) or changing vowel on same base
    if (lastInfo.order === 5 || (key !== 'e' && lastInfo.order !== 7 && !isVowelStandalone)) {
      if (key === 'e' && lastInfo.order === 5) {
        next[next.length - 1] = fam.forms[0];
        return next;
      }
      if (key === 'u') {
        next[next.length - 1] = fam.forms[1];
        return next;
      }
      if (key === 'i') {
        next[next.length - 1] = fam.forms[2];
        return next;
      }
      if (key === 'a') {
        next[next.length - 1] = fam.forms[3];
        return next;
      }
      if (key === 'E') {
        next[next.length - 1] = fam.forms[4];
        return next;
      }
      if (key === 'o') {
        next[next.length - 1] = fam.forms[6];
        return next;
      }
    }

    // Special: for standalone አ/እ sequence (a -> አ, e -> እ, u -> ኡ, i -> ኢ, E -> ኤ, o -> ኦ)
    if (isVowelStandalone && lastInfo.order === 5) {
      if (key === 'a') {
        next[next.length - 1] = fam.forms[0]; // አ
        return next;
      }
      if (key === 'e') {
        next[next.length - 1] = fam.forms[5]; // እ (already)
        return next;
      }
    }
  }

  // 3. Otherwise insert a fresh Fidel if room remains
  if (next.length >= maxLength) return next;

  const consonant = PHONETIC_CONSONANTS[key];
  if (consonant) {
    next.push(consonant);
    return next;
  }

  const standaloneVowel = STANDALONE_VOWELS[key];
  if (standaloneVowel) {
    next.push(standaloneVowel);
    return next;
  }

  return next;
}

/* -------------------------------------------------------------------------- */
/*                           Wordle Evaluation Logic                          */
/* -------------------------------------------------------------------------- */

export type TileStatus = 'empty' | 'tbd' | 'correct' | 'present' | 'absent';

export interface EvaluatedTile {
  char: string;
  status: TileStatus;
  /** True when the tile isn't exact/present, yet its consonant family appears in the target word. */
  familyHint: boolean;
}

const STATUS_PRIORITY: Record<TileStatus, number> = {
  empty: 0,
  tbd: 0,
  absent: 1,
  present: 2,
  correct: 3,
};

export function upgradeStatus(
  current: TileStatus | undefined,
  next: TileStatus,
): TileStatus {
  if (!current) return next;
  return STATUS_PRIORITY[next] > STATUS_PRIORITY[current] ? next : current;
}

/**
 * Evaluates a guess against the target word using classic two-pass Wordle rules:
 * Pass 1 marks exact matches; Pass 2 marks remaining present syllables up to
 * each syllable's frequency in the target. Also computes optional family hints.
 */
export function evaluateGuess(
  guessFidels: string[],
  targetFidels: string[],
  foldHomophones: boolean,
): EvaluatedTile[] {
  const n = targetFidels.length;
  const gNorm = guessFidels.map((c) => normalizeFidel(c, foldHomophones));
  const tNorm = targetFidels.map((c) => normalizeFidel(c, foldHomophones));

  const statuses: TileStatus[] = Array(n).fill('absent');
  const remaining = new Map<string, number>();

  // Pass 1: exact matches
  for (let i = 0; i < n; i++) {
    if (gNorm[i] === tNorm[i]) {
      statuses[i] = 'correct';
    } else {
      remaining.set(tNorm[i], (remaining.get(tNorm[i]) ?? 0) + 1);
    }
  }

  // Pass 2: present (wrong position)
  for (let i = 0; i < n; i++) {
    if (statuses[i] === 'correct') continue;
    const count = remaining.get(gNorm[i]) ?? 0;
    if (count > 0) {
      statuses[i] = 'present';
      remaining.set(gNorm[i], count - 1);
    }
  }

  // Optional family hint: does an unmatched consonant family exist in the target?
  const targetFamilies = new Set(
    tNorm.map((c) => canonicalBase(c, foldHomophones)),
  );

  return guessFidels.map((char, i) => ({
    char,
    status: statuses[i],
    familyHint:
      statuses[i] === 'absent' &&
      targetFamilies.has(canonicalBase(char, foldHomophones)),
  }));
}
