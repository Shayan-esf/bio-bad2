/* One line of what a person wrote, read as far as it goes before any exercise is looked up.
 *
 * Three things come out of a line: whether it is a heading or a workout, what the line asks for
 * (the prescription: sets, reps, load, a time), and the words the matcher will search with. The
 * exercise itself is not decided here, because deciding it needs the catalogue.
 *
 * Two spellings of the same line are kept, and the difference is the whole point:
 *   `folded`  — foldText, punctuation intact, because "4*12" and "2.5 کیلو" are a prescription and
 *               flattening them into "4 12" and "2 5" leaves two bare numbers, which is how the old
 *               parser read "۱۰۰ کیلو" as a hundred repetitions.
 *   `signal`  — normalizeFa, every separator gone, which is the shape a catalogue name is stored in
 *               and the string the matcher looks inside.
 *
 * The two rules this file exists to enforce are both measured failures of the parser it replaces: a
 * unit of time is a *hold* when the line holds no rep count ("پلانک ۳ ست ۶۰ ثانیه" came out as ten
 * reps and sixty seconds of rest), and a number is never taken for repetitions unless a word in the
 * line says repetitions. So the reader walks tokens and assigns a number only to a field whose word
 * it saw; an unassigned number stays in `leftover` and means nothing.
 */
import { foldText, isNumeric, normalizeFa, splitWords } from './normalize.js';
import { MINUTE_WORDS, NUMBER_WORDS, NOTE_WORDS, ORDINALS, PARTICLES, REP_WORDS, REST_WORDS, SEARCH_STOP, SECOND_WORDS, SET_WORDS, TITLE_WORDS, WEIGHT_WORDS, WEEKDAYS } from './lexicon.js';

export function splitLines(text) {
  return String(text || '').replace(/\r\n?/g, '\n').split('\n').map(line => line.trim()).filter(Boolean);
}

const escapeRe = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const TIME_WORDS = new Set([...SECOND_WORDS, ...MINUTE_WORDS]);
const isRepWord = t => REP_WORDS.has(t);
const isSetWord = t => SET_WORDS.has(t);
const isTimeWord = t => TIME_WORDS.has(t);
const isWeightWord = t => WEIGHT_WORDS.has(t);

// Strip decorative bullets/emojis that people copy from Telegram/WhatsApp workout lists.
const LEADING_DECOR = /^[\s•●▪▫▸▹►➤➜➔✓✔✅🔥💪🏋️‍♂️🏋️‍♀️🏋️⚡⭐🔹🔸📌🎯📋🗓️📅👉👈\-–—]+/u;
const CLEAN_GLUED_DIGITS_FA = /(\d)([\u0600-\u06ff])/g;
const CLEAN_GLUED_UNITS_EN = /(\d)(kg|kgs|kilo|kilos|lb|lbs|sec|secs|min|mins|sets?|reps?|s)\b/gi;

// A glued "4*12", "(4*)12", "4ست", "50کیلو" or "10-12" becomes clean tokens, and a spelled count
// ("سه ست") becomes its number. Nothing is dropped: an unassigned number stays visible so the
// reader can refuse it.
function scan(raw) {
  const folded = foldText(String(raw || '').replace(LEADING_DECOR, ''))
    .replace(/\(\s*(\d{1,2})\s*\*\s*\)\s*(\d{1,3})/g, '$1 * $2')
    .replace(/[()[\]]/g, ' ')
    .replace(/(\d)\s*[x*×/]\s*(\d)/g, '$1 * $2')
    .replace(/(\d)\s*[+＋]\s*(\d)/g, '$1 + $2')
    .replace(/(^|\s)\*\s*(\d{1,2})(?=\s|$)/g, '$1* $2')
    .replace(/(\d)\s*[-‐-―]\s*(\d)/g, '$1 - $2')
    .replace(CLEAN_GLUED_DIGITS_FA, '$1 $2')
    .replace(CLEAN_GLUED_UNITS_EN, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();
  return folded.split(' ').filter(Boolean).map(t => {
    if (isNumeric(t)) return { t, n: Number(t) };
    const word = NUMBER_WORDS[t];
    return word != null ? { t, n: word } : { t, n: null };
  });
}

const isNum = token => token && token.n != null;

/* The prescription of one line, read from its tokens.
 *
 * A number is claimed by the word beside it — "۱۲ تایی" is repetitions, "۴۰ کیلو" is load, "۶۰
 * ثانیه" is time — and the glued forms ("۴*۱۲") carry their own pair. Times are collected and only
 * settled at the end, because a line may name its repetitions after the time or not at all, and
 * which of the two it is decides whether sixty seconds is a hold or a rest.
 */
export function prescription(raw) {
  const tokens = scan(raw);
  const used = tokens.map(() => false);
  const at = i => (i >= 0 && i < tokens.length ? tokens[i] : null);
  const take = i => (isNum(at(i)) && !used[i] ? (used[i] = true, tokens[i].n) : null);
  const claim = (i, pred) => (at(i) && !used[i] && pred(tokens[i].t) ? (used[i] = true, tokens[i].t) : null);
  const later = (from, pred) => { for (let k = from; k < tokens.length; k++) if (pred(tokens[k].t)) return true; return false; };

  const out = { sets: null, reps: null, repsMax: null, weight: null, unit: null, restSec: null, sec: null, mode: 'reps' };
  const times = [];
  const extraNotes = [];

  for (let i = 0; i < tokens.length; i++) {
    // Bare star set count: "*3" or "*4" (e.g. "پرس سینه دستگاه تا حد ناتوانی *3").
    if (tokens[i].t === '*' && !used[i] && isNum(at(i + 1)) && !isNum(at(i - 1))) {
      claim(i, t => t === '*');
      out.sets = out.sets ?? take(i + 1);
      continue;
    }
    if (!isNum(at(i))) continue;
    const value = tokens[i].n;
    const next = at(i + 1)?.t;
    const after = at(i + 2)?.t;

    // Pyramid / ladder: "20-15-12-10" or "12-10-8" (3+ dash-separated rungs).
    if (next === '-' && isNum(at(i + 2)) && at(i + 3)?.t === '-' && isNum(at(i + 4))) {
      const rungs = [take(i)];
      let k = i + 1;
      while (at(k)?.t === '-' && isNum(at(k + 1))) {
        claim(k, t => t === '-');
        rungs.push(take(k + 1));
        k += 2;
      }
      out.sets = out.sets ?? rungs.length;
      out.reps = out.reps ?? rungs[0];
      extraNotes.push(`هرم ${rungs.join('-')}`);
      i = k - 1;
      continue;
    }

    // "4 * 12", "4 * 10 - 12" (sets x rep-range), "4 در 12", and "10 - 12" (rep range).
    if (next === '*' || next === '-' || (next === 'در' && isNum(at(i + 2)))) {
      const second = take(i + 2);
      if (second != null) {
        take(i); claim(i + 1, t => t === '*' || t === '-' || t === 'در');
        if (next === '*' || next === 'در') {
          out.sets = out.sets ?? value;
          // Check for sets x rep-range: "3x10-12" or "4*8-12"
          if (at(i + 3)?.t === '-' && isNum(at(i + 4))) {
            claim(i + 3, t => t === '-');
            const ceiling = take(i + 4);
            out.reps = out.reps ?? second;
            if (ceiling != null && ceiling > second) out.repsMax = out.repsMax ?? ceiling;
          } else {
            out.reps = out.reps ?? second;
          }
        } else if (isRepWord(after)) {
          out.reps = out.reps ?? value; out.repsMax = second;
        } else {
          out.reps = out.reps ?? value; out.repsMax = out.repsMax ?? second;
        }
        continue;
      }
    }
    // "۳ ست ۱۲ تایی", "۳ ست ۸-۱۲", "۳ ست ۸ تا ۱۲" and "۳ ست ۱۲". A number after the set word is
    // repetitions only when the word after *that* does not make it a load or a time: "۳ ست ۶۰ ثانیه"
    // is three holds of a minute, and reading its 60 as a rep count is the mistake this file was
    // written to stop repeating.
    if (isSetWord(next)) {
      out.sets = out.sets ?? take(i);
      claim(i + 1, isSetWord);
      const third = at(i + 2);
      const fourth = at(i + 3)?.t;
      if (isNum(third) && !isTimeWord(fourth) && !isWeightWord(fourth) && !REST_WORDS.has(fourth)) {
        const repLow = take(i + 2);
        if ((fourth === '-' || fourth === 'تا') && isNum(at(i + 4))) {
          claim(i + 3, t => t === '-' || t === 'تا');
          const repHigh = take(i + 4);
          out.reps = out.reps ?? repLow;
          if (repHigh != null && repHigh > repLow) out.repsMax = out.repsMax ?? repHigh;
          claim(i + 5, isRepWord);
        } else {
          out.reps = out.reps ?? repLow;
          claim(i + 3, isRepWord);
        }
      }
      continue;
    }
    // "ست ۱۲", "تکرار ۱۰" and "وزنه ۵۰", where the word comes first. Only while the field is still
    // empty: a line that opened with "۳ ست" has already said what its sets are.
    if (isSetWord(at(i - 1)?.t) && out.sets == null) { out.sets = take(i); continue; }
    if (isRepWord(at(i - 1)?.t) && out.reps == null) { out.reps = take(i); continue; }
    if (at(i - 1)?.t === 'وزنه' && out.weight == null) { out.weight = take(i); out.unit = 'kg'; continue; }
    if (isRepWord(next)) { out.reps = out.reps ?? take(i); claim(i + 1, isRepWord); continue; }
    if (isWeightWord(next)) {
      out.weight = out.weight ?? take(i);
      out.unit = /پوند|^l?b/.test(next) ? 'lb' : 'kg';
      claim(i + 1, isWeightWord);
      continue;
    }
    if (isTimeWord(next)) {
      const seconds = MINUTE_WORDS.has(next) ? take(i) * 60 : take(i);
      claim(i + 1, isTimeWord);
      const restMarked = [i - 1, i - 2, i - 3].some(k => at(k) && REST_WORDS.has(at(k).t)) || later(i + 2, t => REST_WORDS.has(t));
      times.push({ seconds, restMarked });
      continue;
    }
    // "۳ تا ۱۲": a rep range when the line says repetitions somewhere else, sets and repetitions
    // when it says nothing — which is what "۳ تا ۱۲" alone after an exercise name means in a gym.
    if (next === 'تا') {
      const second = take(i + 2);
      if (second != null) {
        take(i); claim(i + 1, t => t === 'تا');
        if (later(i + 2, isRepWord)) { out.reps = out.reps ?? value; out.repsMax = second; }
        else { out.sets = out.sets ?? value; out.reps = out.reps ?? second; }
      }
      continue;
    }
    if (next === '%' || next === '٪' || next === 'درصد') { take(i); claim(i + 1, t => t === '%' || t === '٪' || t === 'درصد'); continue; }
    // "استراحت ۹۰", where the word comes first and the unit is left out: seconds, the way the app
    // counts rest everywhere else.
    if (REST_WORDS.has(at(i - 1)?.t)) { out.restSec = out.restSec ?? take(i); continue; }
  }

  // A time is rest when the line called it rest, and a hold when the line never counted
  // repetitions. Only a line with both a rep count and an unmarked time reads as rest, the way the
  // app's own text parser read it — that one is a judgement, and it is the one people argued about.
  for (const t of times) {
    if (t.restMarked) out.restSec = out.restSec ?? t.seconds;
    else if (out.reps == null && out.repsMax == null) { out.sec = out.sec ?? t.seconds; out.mode = 'time'; }
    else out.restSec = out.restSec ?? t.seconds;
  }
  const notes = [...extraNotes, ...tokens.filter(x => NOTE_WORDS.has(x.t)).map(x => x.t)];
  const leftover = tokens.filter((x, i) => !used[i] && !NOTE_WORDS.has(x.t)).map(x => x.t).join(' ').trim();
  return { ...out, notes, leftover };
}

/* Whether a line is a day heading, and which day.
 *
 * "روز اول: سینه و بازو", "۱. سینه", "جلسه ۲" and "شنبه — پایین تنه" all start a routine and none
 * names an exercise. The old parser recognised a fixed list of words ("روز", "جلسه", …), so "اول"
 * and "۱." never split a text and a five-day plan arrived as one routine.
 *
 * A heading prescribes nothing: a line with sets and reps in it is an exercise even when it begins
 * with a number ("۲. پرس سینه ۴*۱۲" is the second exercise, not the second day), so the two signals
 * are checked against each other rather than in order.
 */
export function headingOf(raw) {
  const cleaned = String(raw || '').replace(LEADING_DECOR, '');
  const folded = foldText(cleaned);
  const words = splitWords(folded);
  const signal = normalizeFa(cleaned);
  // A heading word has to *lead* the line. "اسپلیت" is a word the bank uses inside names
  // ("اسپلیت اسکوات"), and a line that reads "اسپلیت اسکوات ۳*۱۰" is a lunge with a prescription on
  // it, not the name of a day.
  const titled = words.length > 0 && TITLE_WORDS.has(words[0]);
  const ordinal = words.map(w => ORDINALS[w]).find(v => v != null) ?? null;
  const leadNumber = Number(folded.match(/^(\d{1,2})\s*[.)\-–:]/)?.[1] ?? '') || null;
  const weekday = WEEKDAYS.findIndex(d => signal === normalizeFa(d) || signal.startsWith(normalizeFa(d) + ' ')) + 1;
  if (!titled && ordinal == null && leadNumber == null && weekday <= 0) return null;
  // Nothing that prescribes is a heading, however it begins: losing a real exercise line to a day
  // split is the worse of the two mistakes, and a person who writes "روز ۱: پرس سینه ۴*۱۰" on one
  // line gets the exercise and loses only the label. The test is a read prescription, not a substring:
  // "دست" (arm) carries "ست" (set) inside it, and the word list threw away every heading that named
  // the arms — "یکشنبه — سرشانه و دست" among them.
  const claimed = prescription(cleaned);
  if (['sets', 'reps', 'repsMax', 'weight', 'restSec', 'sec'].some(k => claimed[k] != null)) return null;
  const head = words[0];
  const title = (titled
    ? signal.replace(new RegExp(`^\\s*(?:${[...TITLE_WORDS].map(escapeRe).join('|')})(?:\\s+\\S+)?[.)\\-–:]?\\s*`), '')
    : signal.replace(new RegExp(`^\\s*${escapeRe(head)}[.)\\-–:]?\\s*`), '')
  ).trim();
  // Which day of the week and which session in order are two different things: "شنبه" says
  // Saturday, "جلسه سوم" says third, and "۲." says second without saying anything about the
  // calendar. Both are handed on and the assembler decides what a slot means.
  return {
    sequence: ordinal ?? leadNumber,
    weekday: weekday > 0 ? weekday : null,
    title: title || signal,
    numberOnly: !titled && ordinal == null && weekday <= 0 && leadNumber != null,
  };
}

/* The words a line is searched with: content words, without the units and counts that say how much
 * of a lift to do rather than which one. "ست", "تایی" and "کیلو" appear in no exercise's name, and
 * leaving them in turns a twenty-token prescription into a twenty-token query. Glued list markers
 * like "1پرس" or ".2بالا" are separated first so the leading word is never lost.
 */
const MATCH_JUNK = new Set([...SET_WORDS, ...REP_WORDS, ...WEIGHT_WORDS, ...TIME_WORDS, ...REST_WORDS, ...NOTE_WORDS, ...SEARCH_STOP]);
export function matchWords(raw) {
  const unglued = normalizeFa(String(raw || '').replace(LEADING_DECOR, ''))
    .replace(CLEAN_GLUED_DIGITS_FA, '$1 $2');
  return splitWords(unglued)
    .filter(w => !isNumeric(w) && !/\d/.test(w) && w.length > 1 && !PARTICLES.has(w) && !MATCH_JUNK.has(w));
}
