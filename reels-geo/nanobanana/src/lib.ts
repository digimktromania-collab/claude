import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import timeline from "./data/timeline.json";

/* ------------------------------------------------------------------ fonts (local, work offline) */
const LATIN = "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";
const LATIN_EXT = "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1E00-1E9F, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF";
export const SANS = "Inter";
export const SERIF = "Instrument Serif";
for (const [file, range] of [["inter-latin", LATIN], ["inter-latinext", LATIN_EXT]] as const) {
  loadFont({ family: SANS, url: staticFile(`fonts/${file}.woff2`), weight: "100 900", unicodeRange: range });
}
for (const [file, range] of [["serif-latin", LATIN], ["serif-latinext", LATIN_EXT]] as const) {
  loadFont({ family: SERIF, url: staticFile(`fonts/${file}.woff2`), style: "italic", weight: "400", unicodeRange: range });
}

/* ------------------------------------------------------------------ Geo brand palette */
export const BEIGE = "#F3ECE0"; // panel background
export const SAND = "#E6D9C4"; // lines, secondary cards
export const ORANGE = "#D97757"; // accent: spoken word, highlights
export const GREEN = "#1F9D55"; // success, "✓", positive
export const INK = "#1F1E1D"; // text, dark pills
export const GOLD = "#C6A15B"; // premium touches, thin rules, stars
export const PAPER = "#FFFDF8"; // cards on the beige panel
export const GREY = "#8A8478"; // secondary text
export const ACCENT = ORANGE;

export const cardShadow = "0 30px 70px rgba(31,30,29,0.28), 0 8px 20px rgba(31,30,29,0.14)";

/* ------------------------------------------------------------------ timeline */
export const TL = timeline;
export const FPS = timeline.fps;
/** seconds -> frames */
export const f = (s: number) => Math.round(s * FPS);

type W = { text: string; start: number; end: number; block: string };
const WORDS = timeline.words as W[];
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}-]/gu, "");

/**
 * Output time (s) where a spoken phrase starts. Anchor graphics and sounds to words, never to
 * hand-typed seconds: T("două aplicații"), T("Install App", 1) for the 2nd occurrence.
 * Throws during render if the phrase is not in the transcript, so typos are caught at once.
 */
export const T = (phrase: string, nth = 0): number => wordAt(phrase, nth).start;
/** output time (s) where a spoken phrase ends */
export const TE = (phrase: string, nth = 0): number => wordAt(phrase, nth, true).end;

const wordAt = (phrase: string, nth: number, last = false): W => {
  const toks = phrase.split(/\s+/).map(norm).filter(Boolean);
  let seen = 0;
  for (let i = 0; i + toks.length <= WORDS.length; i++) {
    if (toks.every((t, k) => norm(WORDS[i + k].text) === t)) {
      if (seen === nth) return WORDS[last ? i + toks.length - 1 : i];
      seen++;
    }
  }
  throw new Error(`Phrase not found in transcript: "${phrase}" (#${nth})`);
};

/** a block of the edit (see edit.json) by name */
export const B = (name: string) => {
  const b = (timeline.blocks as { name: string; start: number; end: number }[]).find((x) => x.name === name);
  if (!b) throw new Error(`Unknown block "${name}"`);
  return b;
};
