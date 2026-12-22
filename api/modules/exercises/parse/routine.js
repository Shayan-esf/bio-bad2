/* A whole note, turned into routines.
 *
 * What a person writes in the plan sheet is not a list of exercises — it is a *note*: day
 * headings, shorthand, a weight here, a rest there, a line that turned out to name a muscle rather
 * than a lift. This walks the lines in the order they were written, keeps the headings as the
 * boundaries between routines, and hands every other line to the matcher.
 *
 * Three rules hold it together.
 *
 * Nothing is invented. A line the bank cannot answer is returned as an unanswered line with the
 * closest exercises attached, and the person chooses. It is never dropped, and never quietly
 * replaced by a lift that merely shares a word with it.
 *
 * Nothing is thrown away either. The limits below cut a request short with a warning rather than
 * dropping lines silently, because a routine that lost its fifth exercise without saying so is a
 * routine someone trains wrong.
 *
 * And what comes back is shaped the way the app already stores a plan: `sets`, `reps`, `weight`,
 * `restSec`, and `mode: 'time'` with `sec` for a hold — the fields `coach/core/payload.js` hashes a
 * plan by, so a parsed routine and a trained one are the same kind of object.
 */
import { customRows } from './catalog.js';
import { headingOf, matchWords, prescription, splitLines } from './line.js';
import { matchLine } from './match.js';
import { eqFamily } from './lexicon.js';
import { foldText, normalizeFa, splitWords } from './normalize.js';

// "پرس سینه دستگاه + پرس نیمه پایین (4*)12+10" is one line and two lifts. Split only where what
// follows the plus is a name (not a number like "+10" at the end of a prescription).
function splitSupersetParts(raw) {
  const s = String(raw || '').trim();
  if (!/[+＋]/.test(s)) return [s];
  const parts = s.split(/\s*[+＋]\s*(?=[^\d\s۰-۹٠-٩])/).map(p => p.trim()).filter(Boolean);
  return parts.length > 1 ? parts : [s];
}

// The bounds of one request. Generous against a hand-written note — forty exercises is a lot of a
// day — and they exist because the work is per line: a megabyte pasted into the box would otherwise
// be a minute of CPU inside a request handler.
export const MAX_TEXT = 40000;
export const MAX_LINES = 200;
export const MAX_PER_ROUTINE = 40;
export const MAX_ROUTINES = 7;

const ID_MAX = 24;
const NAME_MAX = 80;
const NOTE_MAX = 240;
const DEFAULTS = { sets: 3, reps: 10, restSec: 60 };

const cut = (value, max) => (typeof value === 'string' ? value.slice(0, max) : value);

// Whether the line prescribed anything at all. Checked on the read prescription rather than on a
// digit in the text, because a note written with Persian digits has no ASCII digit in it to find.
const prescribed = p => p.sets != null || p.reps != null || p.repsMax != null || p.weight != null || p.restSec != null || p.sec != null;

// What the line said, with what the caller's defaults say about what it did not. A hold keeps its
// seconds and loses a rep count: the app's own plan shape is `mode: 'time'` with `sec`.
function fill(p, defaults) {
  const timed = p.mode === 'time';
  return {
    sets: p.sets ?? (timed ? 1 : (defaults.sets ?? DEFAULTS.sets)),
    reps: timed ? null : (p.reps ?? defaults.reps ?? DEFAULTS.reps),
    repsMax: timed ? null : p.repsMax,
    weight: p.weight ?? null,
    unit: p.weight != null ? (p.unit ?? 'kg') : null,
    restSec: timed ? (p.restSec ?? null) : (p.restSec ?? defaults.restSec ?? DEFAULTS.restSec),
    sec: timed ? (p.sec ?? defaults.sec ?? null) : null,
  };
}

/* The note the person left on the line: the words that are neither the lift's name nor its
   prescription. The matcher knows which words the matched name explains — including the bank's own
   spelling of a shorthand ("لانگز" for "لانژ") — so the note repeats nothing the exercise is already
   called, and keeps what was qualified: "هر پا", "نیمکت", "تا ناتمام". */
function noteOf(p, found) {
  return [...(p.notes || []), ...(found.unexplained || [])].join(' ').trim();
}

/* The note, parsed.
 *
 * `customs` are the person's own exercises — the client sends what it holds, so this stays a read of
 * text and not a read of their state — and `equipment` is the kit they said they have, worth a few
 * points of preference and never a filter: a lift they wrote down is a lift they meant.
 */
export function parseRoutineText(text, { customs = [], equipment = [], defaults = {} } = {}) {
  const warnings = [];
  let src = String(text || '');
  if (src.length > MAX_TEXT) {
    src = src.slice(0, MAX_TEXT);
    warnings.push(`متن بیش از ${MAX_TEXT} نویسه بود و ادامه‌اش خوانده نشد.`);
  }
  let lines = splitLines(src);
  if (lines.length > MAX_LINES) {
    lines = lines.slice(0, MAX_LINES);
    warnings.push(`بیش از ${MAX_LINES} خط بود و ادامه‌اش خوانده نشد.`);
  }

  const rows = customRows(customs);
  const kit = new Set((Array.isArray(equipment) ? equipment : []).map(item => eqFamily(item)));
  const groups = [];
  const unmatched = [];
  const stats = { lines: lines.length, high: 0, low: 0, none: 0 };

  const open = head => {
    const group = {
      key: `r${groups.length + 1}`,
      title: head ? cut(head.title, NAME_MAX) : '',
      sequence: head?.sequence ?? null,
      weekday: head?.weekday ?? null,
      ex: [],
      seen: new Set(),
    };
    groups.push(group);
    if (groups.length > MAX_ROUTINES) {
      const last = groups[MAX_ROUTINES - 1];
      const extra = groups.pop();
      last.ex.push(...extra.ex);
      warnings.push(`«${extra.title || 'جلسه‌ی اضافی'}» به جلسه‌ی پیشین افزوده شد (سقف ${MAX_ROUTINES} جلسه).`);
      return last;
    }
    return group;
  };
  let current = open(null);

  lines.forEach((raw, index) => {
    const head = headingOf(raw);
    let cachedMatch = null;
    if (head) {
      // A bare numbered line like "1. پرس سینه هالتر" (no "روز/جلسه" and no prescription) could be
      // an exercise rather than a day heading. Only open a new session if it is NOT a known lift.
      let treatAsHeading = true;
      if (head.numberOnly) {
        const probeWords = matchWords(raw);
        if (probeWords.length) {
          const probe = matchLine({ words: probeWords, signal: normalizeFa(raw) }, rows, kit);
          if (probe.row && (probe.tier === 'A' || probe.confidence === 'high')) {
            treatAsHeading = false;
            cachedMatch = { words: probeWords, found: probe };
          }
        }
      }
      if (treatAsHeading) { current = open(head); return; }
    }

    const parts = splitSupersetParts(raw);
    if (parts.length > 1) {
      const wholeP = prescription(raw);
      const repHalves = (foldText(raw).match(/(\d{1,3})\s*\+\s*(\d{1,3})(?!\s*\d)/) || []).slice(1).map(Number);
      const added = [];
      parts.forEach((part, pi) => {
        const pWords = matchWords(part);
        if (!pWords.length) return;
        const found = matchLine({ words: pWords, signal: normalizeFa(part) }, rows, kit);
        const partP = prescription(part);
        const mergedP = {
          ...wholeP,
          reps: repHalves.length === parts.length ? repHalves[pi] : (partP.reps ?? wholeP.reps),
          repsMax: repHalves.length === parts.length ? null : (partP.repsMax ?? wholeP.repsMax),
          sets: partP.sets ?? wholeP.sets,
          weight: partP.weight ?? wholeP.weight,
          unit: partP.unit ?? wholeP.unit,
          restSec: partP.restSec ?? wholeP.restSec,
          sec: partP.sec ?? wholeP.sec,
          mode: partP.mode === 'time' ? 'time' : wholeP.mode,
          notes: [...new Set([...(wholeP.notes || []), ...(partP.notes || [])])],
        };
        if (!found.row) {
          unmatched.push({
            line: cut(part, NOTE_MAX),
            index,
            _group: current,
            reason: found.tier === 'C' ? 'body-part-only' : 'not-found',
            prescription: { ...fill(mergedP, defaults), mode: mergedP.mode },
            alternatives: found.alternatives.map(a => ({ id: cut(a.id, ID_MAX), nameFa: cut(a.nameFa, NAME_MAX), score: a.score })),
          });
          stats.none++;
          return;
        }
        stats[found.confidence]++;
        const row = found.row;
        if (current.seen.has(row.id)) {
          warnings.push(`«${cut(row.fa || row.n, NAME_MAX)}» دو بار در یک جلسه نوشته شده بود و دومی شمار نشد.`);
          return;
        }
        current.seen.add(row.id);
        if (current.ex.length >= MAX_PER_ROUTINE) return;
        const note = cut(noteOf(mergedP, found), NOTE_MAX);
        added.push({
          id: cut(row.id, ID_MAX),
          nameFa: cut(row.fa || row.n, NAME_MAX),
          nameEn: cut(row.n || row.fa, NAME_MAX),
          ...fill(mergedP, defaults),
          mode: mergedP.mode,
          note,
          confidence: found.confidence,
          sourceLine: index,
          alternatives: found.alternatives
            .filter(a => a.id !== row.id)
            .slice(0, 3)
            .map(a => ({ id: cut(a.id, ID_MAX), nameFa: cut(a.nameFa, NAME_MAX), score: a.score })),
        });
      });
      if (added.length > 1) {
        const sg = `sg-${index}`;
        const names = added.map(e => e.nameFa);
        added.forEach((e, i) => {
          e.sg = sg;
          const partner = names[i === 0 ? 1 : 0];
          if (!e.note) e.note = partner ? `سوپرست با ${partner}` : 'سوپرست';
        });
      }
      current.ex.push(...added);
      return;
    }

    const words = cachedMatch ? cachedMatch.words : matchWords(raw);
    // A line with no words at all is a rule drawn under a heading or a stray sign, not a mistake.
    if (!words.length) {
      if (splitWords(normalizeFa(raw)).length) {
        unmatched.push({ line: cut(raw, NOTE_MAX), index, _group: current, reason: 'no-name', alternatives: [] });
        stats.none++;
      }
      return;
    }
    const found = cachedMatch ? cachedMatch.found : matchLine({ words, signal: normalizeFa(raw) }, rows, kit);
    const p = prescription(raw);
    if (!found.row) {
      /* Two short words that name a muscle and no lift are a heading written without the word "روز":
         "سینه" above six exercises is chest day, and the note is not wrong to say it that way. The
         test stays narrow — nothing was matched, no number in the line, and an exercise below it. */
      if (words.length <= 3 && !prescribed(p) && index < lines.length - 1) {
        const next = lines.slice(index + 1).find(l => !headingOf(l));
        if (next && matchWords(next).length) {
          current = open({ sequence: null, weekday: null, title: normalizeFa(raw) });
          return;
        }
      }
      unmatched.push({
        line: cut(raw, NOTE_MAX),
        index,
        _group: current,
        reason: found.tier === 'C' ? 'body-part-only' : 'not-found',
        /* What the line prescribed, even though its name was not in the bank. A person who chooses
           the lift by hand should not have to retype «۴ ست ۱۲ با ۵۰ کیلو»: the numbers were read
           correctly the first time and only the name was missing. */
        prescription: { ...fill(p, defaults), mode: p.mode },
        alternatives: found.alternatives.map(a => ({ id: cut(a.id, ID_MAX), nameFa: cut(a.nameFa, NAME_MAX), score: a.score })),
      });
      stats.none++;
      return;
    }
    stats[found.confidence]++;
    const row = found.row;
    // Twice in one session is a slip; twice in a week is a plan, so the check is per routine.
    if (current.seen.has(row.id)) {
      warnings.push(`«${cut(row.fa || row.n, NAME_MAX)}» دو بار در یک جلسه نوشته شده بود و دومی شمار نشد.`);
      return;
    }
    current.seen.add(row.id);
    if (current.ex.length >= MAX_PER_ROUTINE) {
      if (groups.length === 1) {
        warnings.push(`جلسه بیش از ${MAX_PER_ROUTINE} حرکت داشت و ادامه‌اش افزوده نشد.`);
        return;
      }
      current = open({ sequence: null, weekday: null, title: '' });
    }
    const note = cut(noteOf(p, found), NOTE_MAX);
    current.ex.push({
      id: cut(row.id, ID_MAX),
      nameFa: cut(row.fa || row.n, NAME_MAX),
      nameEn: cut(row.n || row.fa, NAME_MAX),
      ...fill(p, defaults),
      mode: p.mode,
      note,
      confidence: found.confidence,
      sourceLine: index,
      alternatives: found.alternatives
        .filter(a => a.id !== row.id)
        .slice(0, 3)
        .map(a => ({ id: cut(a.id, ID_MAX), nameFa: cut(a.nameFa, NAME_MAX), score: a.score })),
    });
  });

  const kept = groups.filter(g => g.ex.length);
  const keptIndex = new Map(kept.map((g, i) => [g, i]));
  const unmatchedLines = unmatched.map(({ _group, ...rest }) => (
    keptIndex.has(_group) ? { ...rest, sessionIndex: keptIndex.get(_group) } : rest
  ));
  if (!kept.length) warnings.push('هیچ حرکتی از متن تشخیص داده نشد.');
  return {
    routines: kept.map((g, i) => ({
      key: `r${i + 1}`,
      name: g.title || `جلسه ${i + 1}`,
      sequence: g.sequence,
      weekday: g.weekday,
      ex: g.ex,
    })),
    unmatchedLines,
    stats: { ...stats, routines: kept.length, matched: kept.reduce((n, g) => n + g.ex.length, 0) },
    warnings,
  };
}
