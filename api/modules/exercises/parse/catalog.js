/* The catalogue in the shape the matcher reads, prepared once and kept for the life of the process.
 *
 * `library-data.js` holds an id, an English name and three taxonomy fields; `library-fa.js` holds
 * the Persian name of the same id and the Persian spelling of those fields. Matching a typed line
 * needs both spellings of both languages, and needs them without folding text again for each of the
 * 5,632 rows on every line — so a row is normalised once, split into the words a query can hit, and
 * posted into two inverted indexes (Persian words, English words) that turn a line into a few
 * hundred candidates instead of five thousand `includes` calls.
 *
 * Built lazily, not at import: the API boots for health checks and for `/api/data` alone, and a boot
 * that parses 5,632 names it may never use would slow down every instance for a feature most
 * requests do not touch. Measured on the catalogue as it stands: about 140ms and 20MB, once.
 *
 * Nothing here reaches outside the exercises capability, and nothing reads or writes a file.
 */
import { LIBRARY } from '../library.js';
import { BP_FA, CORE_IDS, EQ_FA, FA_NAMES, TG_FA } from '../library-fa.js';
import { isPersian, isNumeric, joinedOf, normalizeFa, splitWords } from './normalize.js';
import { PARTICLES, SEARCH_STOP, eqFamily } from './lexicon.js';

// The words of an already-folded string that carry meaning: no numbers, no one-letter connectors, no
// particles — and none of the words a line is not searched with either, which is what keeps the two
// sides symmetric. A name holding "حرکت" (Persian for "movement", a word 61 bank rows carry) would
// otherwise be charged a missing word against every line that left it out: that is how a person's own
// exercise lost to the bank lift one keystroke from a word of its name.
const words = folded => splitWords(folded).filter(w => !isNumeric(w) && w.length > 1 && !PARTICLES.has(w) && !SEARCH_STOP.has(w));
const wordListOf = text => words(normalizeFa(text));

/* The taxonomy vocabulary, memoised per distinct value.
 * There are eleven body parts, nineteen targets and thirty-three pieces of equipment in the bank, so
 * five thousand rows ask the same sixty-three questions — and building a row's word lists from
 * scratch is most of what preparing the catalogue costs (261ms against 25ms for folding every name).
 * Rows share these arrays and never write to them. */
const EQ_CACHE = new Map();
const BODY_CACHE = new Map();
const eqWordsOf = eq => {
  let v = EQ_CACHE.get(eq);
  if (!v) {
    v = [...new Set([...wordListOf(eq), ...wordListOf(EQ_FA[eq] || '')])];
    EQ_CACHE.set(eq, v);
  }
  return v;
};
const bodyWordsOf = (bp, tg) => {
  const key = bp + '|' + tg;
  let v = BODY_CACHE.get(key);
  if (!v) {
    v = [...new Set([
      ...wordListOf(bp), ...wordListOf(BP_FA[bp] || ''),
      ...wordListOf(tg), ...wordListOf(TG_FA[tg] || ''),
    ])];
    BODY_CACHE.set(key, v);
  }
  return v;
};
const CORE_SET = new Set(CORE_IDS);

/* One row, from whatever the caller has: a catalogue entry (whose Persian name comes from the
   generated asset) or a custom exercise the client sent. A custom is whatever its owner typed, so
   its single name is read as the Persian name when it is Persian and as the English one when it is
   not — and it has no taxonomy to agree or argue with unless they filled one in.
   Fields stay arrays of a handful of words rather than Sets: 5,632 rows times two Sets is most of
   this file's memory and its build time, and a lookup runs over six items. */
export function prepareRow(e, i) {
  const id = String(e.id ?? '');
  const typed = String(e.n || '');
  const persian = isPersian(typed);
  const fa = e.fa != null ? String(e.fa) : (FA_NAMES[id] || (persian ? typed : ''));
  const en = e.en != null ? String(e.en) : (persian ? '' : typed);
  const faText = normalizeFa(fa);
  const enText = normalizeFa(en);
  const eq = String(e.eq || '');
  const bp = String(e.bp || '');
  const tg = String(e.tg || '');
  const faWords = words(faText);
  const enWords = words(enText);
  return {
    id, i, n: typed, fa, faText, enText, faWords, enWords,
    faJoined: joinedOf(faWords), enJoined: joinedOf(enWords),
    eq, bp, tg,
    // Where a lift is done, in both languages, as words — what the equipment and body-part
    // agreement is scored against. A translated value is a phrase ("سیم کش" for cable), so its
    // words are what a line can actually contain.
    eqWords: eqWordsOf(eq),
    bodyWords: bodyWordsOf(bp, tg),
    family: eqFamily(eq),
    core: e.core != null ? !!e.core : CORE_SET.has(id),
  };
}

export function buildCatalog(list = LIBRARY) {
  const started = performance.now();
  const rows = list.map((e, i) => prepareRow(e, i));
  const byId = new Map();
  const postFa = new Map();
  const postEn = new Map();
  const post = (map, list, i) => {
    for (const w of list) {
      const hit = map.get(w);
      if (hit) hit.push(i); else map.set(w, [i]);
    }
  };
  for (const r of rows) {
    byId.set(r.id, r.i);
    post(postFa, r.faWords, r.i);
    post(postEn, r.enWords, r.i);
  }
  return { rows, byId, postFa, postEn, builtIn: Math.round(performance.now() - started) };
}

let cache = null;
export const catalog = () => cache || (cache = buildCatalog());

/* The rows a set of needles could belong to, in catalogue order.
 *
 * A needle is one or more words that all have to be present: a word the line typed, or the words of
 * the name an abbreviation stands for ("فیس پول" is not in the Persian bank, but its alias reads
 * "face pull", and a row holding only one of the two words is not that exercise). Each needle is
 * answered by the intersection of its postings, and the pool is their union — in the order of the
 * rarest needle first, and capped.
 *
 * The cap is what keeps a twenty-line routine affordable: scoring five thousand rows costs 23ms and
 * scoring nine hundred costs about one. What a capped pool can miss is a match hiding behind a word
 * hundreds of names share, which is also the case where the answer was never going to be certain —
 * and the rows it keeps are the oldest and best-known ones, the same preference the scorer brings to
 * a tie. */
const CANDIDATE_STOP = 900;
export function candidates(needles) {
  const c = catalog();
  // The rows holding one word, in either language's index.
  const holding = w => {
    const a = c.postFa.get(w);
    const b = c.postEn.get(w);
    if (!a) return b || null;
    return b ? [...new Set([...a, ...b])] : a;
  };
  const postings = [];
  for (const needle of needles) {
    const lists = needle.map(holding).filter(Boolean);
    if (!lists.length) continue;
    if (lists.length === 1) { postings.push(lists[0]); continue; }
    // Several words of one needle: the shortest list decides, the rest only have to hold it.
    const sorted = [...lists].sort((x, y) => x.length - y.length);
    const rest = sorted.slice(1).map(l => new Set(l));
    postings.push(sorted[0].filter(i => rest.every(s => s.has(i))));
  }
  if (!postings.length) return [];
  postings.sort((x, y) => x.length - y.length);
  const found = new Set(postings[0]);
  for (let k = 1; k < postings.length && found.size < CANDIDATE_STOP; k++) {
    for (const i of postings[k]) found.add(i);
  }
  return [...found].sort((a, b) => a - b);
}

/* Custom exercises the client sent, prepared as rows that sit in front of the catalogue: someone who
   named their own exercise means that one, the way the app's own picker lists customs first. Their
   indexes are negative, so a tie keeps them ahead of every catalogue row. */
export function customRows(customs) {
  const list = (Array.isArray(customs) ? customs : [])
    .filter(c => c && typeof c === 'object' && c.id != null && String(c.n || '').trim())
    .slice(0, 200)
    .map((c, i) => ({
      id: String(c.id).slice(0, 24), n: String(c.n).slice(0, 80),
      fa: null, en: null, eq: String(c.eq || ''), bp: String(c.bp || ''), tg: String(c.tg || ''),
      core: false, i: -(i + 1),
    }));
  return list.map(c => prepareRow(c, c.i));
}
