/* Persian text folded to one spelling, so a line a person typed and a catalogue name written by a
 * translator meet as the same characters.
 *
 * The catalogue's Persian names come out of a machine translation (catalogue/i18n/fa.json), and the
 * lines people type come out of a phone keyboard. Neither respects the other's choices: the same
 * word arrives with ي or ی, ك or ک, آ or ا, with or without a zer, with a ZWNJ in the middle or a
 * space. A matcher that compares those byte for byte reports "no such exercise" for a name that is
 * in the bank several times over.
 *
 * Two forms, because two things are read out of a line:
 *   foldText     — letters and digits only, punctuation left alone. The parameter reader needs it:
 *                  "4*12" and "۲٫۵ کیلو" are punctuation, and flattening it there would turn a
 *                  prescription into two unrelated numbers.
 *   normalizeFa  — foldText with every separator turned into a space. Names and query strings,
 *                  where "(دمبل)" and "با دمبل" hold the same words.
 *
 * `nameTokens`, `joinedOf` and `editDistance` are the pieces the matcher scores with, kept here so
 * the spelling rule is written once. The frontend search engine has the same shape for English
 * (domains/exercises/lib/exercises.js); this is the Persian half of it, and it cannot import that
 * file because the server does not read Vite modules.
 */

// Zero-width space and the bidi marks an RTL editor sprinkles through a sentence: neither a letter
// nor a word boundary, so deleted rather than spaced. ZWNJ is a word joiner and every comparison
// here is word-based, so it becomes a space: the bank's "سیم‌کش" and the typed "سیم کش" then hold
// the same two tokens.
const INVISIBLE = /[\u200b\u200e\u200f\u00ad\u0640]/g;
// ي/ى/ئ to ی, ك to ک, the four alifs to ا, ة to ه, ؤ to و, and a bare hamza to nothing: the Arabic
// spellings of words Persian writes its own way, all of them present in the translated catalogue.
const LETTERS = [[/[يىئ]/g, 'ی'], [/[ك]/g, 'ک'], [/[أإٱآ]/g, 'ا'], [/ة/g, 'ه'], [/ؤ/g, 'و'], [/ء/g, '']];
// Harakat, tanwin, sukun, madda, superscript alif and the small marks: a machine translation adds
// them, a phone keyboard does not, and they never change which exercise a line names.
const DIACRITICS = /[\u064b-\u065f\u0610-\u061a\u0670]/g;
const PERSIAN_DIGITS = /[۰-۹]/g;
const ARABIC_DIGITS = /[٠-٩]/g;
// Separators in both scripts. '*' is deliberately absent: "3*12" is a prescription, and folding it
// to "3 12" would leave a bare number next to another bare number, which is how 12 becomes reps.
const SEPARATORS = /[.,;:!?'"`|_\/\\()\[\]{}<>«»#&+=@~^%\s\-‐-―×–—،؛؟]+/g;

/* Letters, digits and case only. Reads as "the same sentence however it was typed" and still shows
   where one number ends and the next begins. */
export function foldText(value) {
  let s = String(value || '').toLowerCase().replace(INVISIBLE, '').replace(/\u200c/g, ' ');
  for (const [re, to] of LETTERS) s = s.replace(re, to);
  s = s.replace(DIACRITICS, '').replace(/×/g, '*');
  return s
    .replace(PERSIAN_DIGITS, d => String(d.charCodeAt(0) - 0x06f0))
    .replace(ARABIC_DIGITS, d => String(d.charCodeAt(0) - 0x0660))
    .replace(/[٫٬]/g, '.')
    .replace(/\s+/g, ' ')
    .trim();
}

/* foldText with the punctuation flattened out: the string a name or a query word is looked for in. */
export function normalizeFa(value) {
  return foldText(value).replace(SEPARATORS, ' ').replace(/\s+/g, ' ').trim();
}

const WORD = /[\p{L}\p{N}]+/gu;
// The words of a line or a name. A numeric token stays — "ez barbell" is a name with a number in
// it — and `isNumeric` is where the two kinds are told apart.
export const tokensOf = value => normalizeFa(value).match(WORD) || [];
// Same split, for text already folded by `normalizeFa` — a row's fields are folded once and their
// words read out of that, rather than folding "بارbell" twice over to get the same answer.
export const splitWords = text => String(text || '').match(WORD) || [];
export const isNumeric = token => /^\d+(?:\.\d+)?$/.test(token);
// Name words: what a query token is compared against. Numbers carry no meaning a person types on
// purpose, and the one-letter connectors ("و", "ی", "ب") only ever blur a name.
export const nameTokens = value => tokensOf(value).filter(t => !isNumeric(t) && t.length > 1);

// Anything written in the Arabic script block, which is what a custom exercise's name is judged by:
// one that is Persian is searched among the Persian names, one that is not among the English.
const PERSIAN_SCRIPT = /[\u0600-\u06ff\u0750-\u077f\u0870-\u08ff\ufb50-\ufeff]/;
export const isPersian = value => PERSIAN_SCRIPT.test(String(value || ''));

// Minimum number of single-character edits (insert, delete, substitute, swap two neighbours) that
// turns one word into the other, or `max + 1` as soon as it is clear they are further apart than
// that. Banded because the whole vocabulary is walked once per search and a 3-letter query word
// against a 12-letter name word should cost a row of four, not a row of twelve.
export function editDistance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2 = null;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (prev2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur.push(v);
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    prev2 = prev;
    prev = cur;
  }
  return prev[b.length];
}

// None below four letters ("کش" and "کشش" are two different words, and a short one is too common
// for a neighbour to mean a slip), one up to seven, two from eight.
export const typosFor = word => (word.length < 4 ? 0 : word.length <= 7 ? 1 : 2);

// The words run together, and where each of them starts inside that, so "پرس سینه" also reads as
// "پرس‌سینه" or "پرس  سینه". Without the offsets "اقت" would find "اسکوات" through letters the
// query never typed, since the joined form holds the whole name as one string.
export function joinedOf(words) {
  let joined = '';
  const starts = new Set();
  for (const word of words) {
    if (!word) continue;
    starts.add(joined.length);
    joined += word;
  }
  return { joined, starts };
}

// Does `needle` sit in `hay` starting where one of its words starts?
export function joinedHit(hay, needle) {
  if (!needle) return false;
  for (let at = hay.joined.indexOf(needle); at !== -1; at = hay.joined.indexOf(needle, at + 1)) {
    if (hay.starts.has(at)) return true;
  }
  return false;
}
