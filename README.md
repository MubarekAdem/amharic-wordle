# ቃል ጨዋታ · Amharic Wordle

A clean, Soft Editorial **Amharic Wordle** built with **Next.js (App Router + TypeScript + Tailwind CSS)** featuring a built-in **Fyn Geez-style phonetic & 7-order Fidel keyboard**.

## Features

- **Authentic Fidel Syllabic Wordle** — Guess everyday **3-, 4-, or 5-Fidel** Amharic words in 6 tries.
- **Built-in Fyn Geez Phonetic Keyboard** — Type phonetically (`s e → ሰ`, `l a → ላ`, `m → ም`, `s h → ሽ`, `n y → ኝ`, `b u a → ቧ`) on either the on-screen keyboard or your physical desktop keyboard.
- **Live 7-Order Vowel Bar** — Transform the active Fidel in place across all 7 orders (`ግዕዝ, ካዕብ, ሣልስ, ራብዕ, ኃምስ, ሳድስ, ሳብዕ` + `-wa` forms), each colored with its exact Wordle clue.
- **ፊደል Grid Mode** — One-tap toggle to a full 28-family Amharic syllable keyboard (with optional `ሐ ሠ ኀ ዐ ፀ ኸ` homophone families).
- **Daily (`የዕለቱ`) & Practice (`ልምምድ`) Modes** — Daily puzzles roll over at midnight **Addis Ababa (`Africa/Addis_Ababa`)** time.
- **Amharic-Aware Matching Rules**:
  - Optional **ሞክሼ ቀላል (Easy Homophones)** treating `ሀ/ሐ/ኀ`, `ሰ/ሠ`, `አ/ዐ`, and `ጸ/ፀ` as equivalent.
  - Optional **ቤተሰብ ፍንጭ (Family Hint)** dot marking absent tiles whose base consonant family appears in the target word.
- **Stats, Streaks & Share** — Saved locally with `localStorage`, complete with guess distribution chart, English meanings & transliterations after each round, and emoji share grid.
- **Soft Editorial Design** — Warm parchment light mode (`#FAF8F2`), charcoal-pine dark mode (`#161A18`), evergreen exact matches (`#304F3B`), amber wrong-position hints (`#B86B1D`), and `Noto Sans Ethiopic` + `DM Sans` + `Source Serif 4`.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Production build
- `npm run lint` — ESLint checks
