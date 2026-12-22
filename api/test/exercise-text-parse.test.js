/* Reading a written note into routines — the corpus, and the small sharp cases the corpus cannot
 * say anything about on its own.
 *
 * `fixtures/text-corpus.json` is the contract: a note goes in, exercises with their prescription
 * come out, and anything the bank cannot answer is returned as unanswered rather than guessed at.
 * The rest of the file is one case per rule this parser exists for — a time that is a hold and not a
 * rest, a bare number that is a weight and not reps, a name typed without its space, a line that
 * says دمبل refusing a barbell lift. Each of those was a measured failure of the regex parser it
 * replaces.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const corpus = JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures', 'text-corpus.json'), 'utf8'));
const { parseRoutineText, MAX_LINES, MAX_PER_ROUTINE, MAX_TEXT } = await import('../modules/exercises/parse/routine.js');
const { normalizeFa, foldText, nameTokens, editDistance, typosFor } = await import('../modules/exercises/parse/normalize.js');
const { prescription, headingOf, matchWords, splitLines } = await import('../modules/exercises/parse/line.js');
const { matchLine } = await import('../modules/exercises/parse/match.js');
const { catalog } = await import('../modules/exercises/parse/catalog.js');
const { eqFamily } = await import('../modules/exercises/parse/lexicon.js');

const line = text => ({ words: matchWords(text), signal: normalizeFa(text) });
const picked = text => matchLine(line(text));
const fieldsOf = p => Object.fromEntries(['sets', 'reps', 'repsMax', 'weight', 'unit', 'restSec', 'sec', 'mode']
  .filter(k => p[k] != null).map(k => [k, p[k]]));

// The line of the note an expectation is about, so a routine's order never has to be guessed at.
function lineIndex(text, wanted) {
  const at = splitLines(text).indexOf(wanted);
  assert.notEqual(at, -1, `the corpus names a line that is not in its own note: ${wanted}`);
  return at;
}

for (const note of corpus.notes) {
  test(`corpus: ${note.id}`, () => {
    const result = parseRoutineText(note.text, { customs: note.customs || [] });
    const all = result.routines.flatMap(r => r.ex);
    for (const want of note.expect) {
      const at = lineIndex(note.text, want.line);
      const item = all.find(x => x.sourceLine === at);
      assert.ok(item, `«${want.line}» answered nothing (the note produced: ${all.map(x => x.nameFa).join(', ') || 'nothing'})`);
      assert.ok(want.ids.includes(item.id), `«${want.line}» became ${item.id} ${item.nameFa}, wanted one of ${want.ids.join(' / ')}`);
      if (want.nameFa) assert.equal(item.nameFa, want.nameFa, `«${want.line}» named it differently`);
      if (want.confidence === 'high') assert.equal(item.confidence, 'high', `«${want.line}» was only ${item.confidence}`);
      for (const field of ['sets', 'reps', 'repsMax', 'weight', 'unit', 'restSec', 'sec', 'mode']) {
        if (want[field] !== undefined) assert.equal(item[field], want[field], `«${want.line}» .${field}`);
      }
      if (want.inRoutine !== undefined) {
        assert.equal(result.routines.findIndex(r => r.ex.includes(item)), want.inRoutine, `«${want.line}» landed in the wrong routine`);
      }
    }
    const left = result.unmatchedLines.map(u => u.line);
    for (const want of note.unmatched) {
      assert.ok(left.includes(want.line), `«${want.line}» should have stayed for the person to choose; answered: ${all.map(x => x.nameFa).join(', ')}`);
      const entry = result.unmatchedLines.find(u => u.line === want.line);
      if (want.reason) assert.equal(entry.reason, want.reason, `«${want.line}»`);
      if (want.alternatives) assert.ok(entry.alternatives.length, `«${want.line}» came back with nothing to choose from`);
    }
    const unexpected = left.filter(l => !note.unmatched.some(u => u.line === l));
    assert.deepEqual(unexpected, [], 'lines went unanswered that the corpus expected an answer for');
    if (note.routines !== undefined) assert.equal(result.routines.length, note.routines, 'how many routines the note split into');
    if (note.sequence) assert.deepEqual(result.routines.map(r => r.sequence), note.sequence, 'which session each routine was written as');
    if (note.weekday) assert.deepEqual(result.routines.map(r => r.weekday), note.weekday, 'which day of the week each names');
    assert.deepEqual(result.warnings, [], `a corpus note must not hit a limit: ${result.warnings.join(' | ')}`);
    assert.equal(result.stats.matched, all.length);
    for (const item of all) {
      assert.ok(item.id.length <= 24 && item.nameFa.length <= 80, 'a name or id longer than the app stores');
      assert.ok(item.note.length <= 240);
    }
  });
}

test('a name typed without its space still finds the lift', () => {
  // The bank spells these with the space in; a phone leaves it out. Both are read the same way, and
  // the fold is where the difference disappears rather than where a table has to know it.
  assert.equal(normalizeFa('سیم‌کش'), 'سیم کش');
  assert.equal(normalizeFa('سیمکش'), 'سیمکش');
  const pulldown = picked('زیربغل سیمکش دست باز ۳*۱۲');
  assert.ok(pulldown.row, 'the glued line matched nothing at all');
  assert.ok(pulldown.row.faWords.includes('سیم'), 'it never reached the two-word bank spelling');
  assert.ok(pulldown.row.faWords.includes('کش'));
  const incline = picked('پرس بالاسینه دمبل ۳*۱۲');
  assert.equal(incline.row.nameFa ?? incline.row.fa, 'پرس بالا سینه دمبل');
});

test('a duration without repetitions is the exercise, not the pause', () => {
  const plank = prescription('پلانک ۳ ست ۶۰ ثانیه');
  assert.equal(plank.mode, 'time');
  assert.equal(plank.sec, 60);
  assert.equal(plank.reps, null, 'sixty seconds of plank is not sixty repetitions');
  assert.equal(plank.restSec, null);

  const rest = prescription('پرس سینه ۳ ست ۱۲ تایی ۹۰ ثانیه استراحت');
  assert.equal(rest.mode, 'reps');
  assert.equal(rest.restSec, 90);
  assert.equal(rest.reps, 12);

  assert.equal(prescription('کرانچ ۲ ست ۱ دقیقه').sec, 60, 'a minute is sixty seconds');
});

test('a bare number is never repetitions', () => {
  const weight = prescription('ددلیفت ۱۳۰ کیلو');
  assert.deepEqual(fieldsOf(weight), { weight: 130, unit: 'kg', mode: 'reps' });
  assert.deepEqual(fieldsOf(prescription('پرس پا ۱۰۰')), { mode: 'reps' }, 'a number nobody named stays unassigned');
  // Only "1x1" was ever tested before; these are the spellings people actually write.
  assert.deepEqual(fieldsOf(prescription('پرس سینه ۴ ست ۱۰ تایی')), { sets: 4, reps: 10, mode: 'reps' });
  assert.deepEqual(fieldsOf(prescription('پرس سینه 4x10')), { sets: 4, reps: 10, mode: 'reps' });
  assert.deepEqual(fieldsOf(prescription('پرس سینه ۳*۱۲')), { sets: 3, reps: 12, mode: 'reps' });
  assert.deepEqual(fieldsOf(prescription('پرس سینه ۳ تا ۱۲')), { sets: 3, reps: 12, mode: 'reps' });
  assert.deepEqual(fieldsOf(prescription('پرس سینه ۸ تا ۱۲ تکرار')), { reps: 8, repsMax: 12, mode: 'reps' });
  assert.deepEqual(fieldsOf(prescription('ست ۳ تکرار ۱۰')), { sets: 3, reps: 10, mode: 'reps' });
  assert.equal(prescription('اسکوات ۲٫۵ کیلو').weight, 2.5, 'a decimal weight survives the fold');
});

test('a heading is a heading and an exercise is an exercise', () => {
  const first = headingOf('روز اول: سینه و جلو بازو');
  assert.equal(first.sequence, 1);
  assert.equal(first.title, 'سینه و جلو بازو');
  assert.equal(headingOf('جلسه سوم').sequence, 3);
  assert.equal(headingOf('۲. پایین تنه').sequence, 2);
  assert.equal(headingOf('شنبه — زیربغل').weekday, 1, 'Saturday is the first day of the app week');
  assert.equal(headingOf('جمعه').weekday, 7);
  assert.equal(headingOf('پرس سینه ۴*۱۰'), null, 'a line that prescribes is not a heading');
  assert.equal(headingOf('۲. پرس سینه ۴*۱۲'), null, 'a numbered exercise is the second exercise, not the second day');
});

test('equipment and position are refusals, not low scores', () => {
  assert.equal(picked('پرس سینه با هالتر ۳*۱۲').row.eq, 'barbell');
  assert.equal(picked('پرس سینه دمبل ۳*۱۲').row.eq, 'dumbbell');
  const legPress = picked('پرس پا دستگاه ۳*۱۲');
  assert.equal(legPress.row.fa, 'پرس پا');
  assert.equal(eqFamily(legPress.row.eq), 'machine', 'a line that says دستگاه is a machine lift');

  assert.ok(picked('پشت بازو هالتر خوابیده ۳*۱۰').row.fa.includes('خوابیده'), 'the lying extension, not the plain one');
  assert.ok(!picked('پشت بازو نشسته هالتر ۳*۱۰').row.fa.includes('خوابیده'), 'a seated line never lands on a lying name');
});

test('two exercises of the same name are not a doubtful answer', () => {
  // 1,092 Persian names are duplicates: the twin is the same lift in another variant, and marking
  // every one of them low would make the whole feature read as unsure of itself.
  const hit = picked('ساق پا ایستاده ۴ ست ۱۵ تایی');
  assert.equal(hit.confidence, 'high');
  assert.equal(hit.row.fa, 'ساق پا ایستاده');
});

test('nothing is invented, and nothing is dropped', () => {
  const result = parseRoutineText('حرکت ناشناخته‌ی فلانی ۳*۱۲');
  assert.equal(result.routines.length, 0);
  assert.deepEqual(result.unmatchedLines.map(u => u.reason), ['not-found']);
  assert.ok(result.stats.none === 1 && result.stats.matched === 0);
  // The name was missing, the numbers were not: whoever chooses the lift by hand keeps what the
  // line said instead of retyping it.
  assert.deepEqual(result.unmatchedLines[0].prescription, {
    sets: 3, reps: 12, repsMax: null, weight: null, unit: null, restSec: 60, sec: null, mode: 'reps',
  });
  assert.equal(parseRoutineText('حرکت ناشناخته‌ی فلانی ۴ ست ۸ تایی با ۶۰ کیلو').unmatchedLines[0].prescription.weight, 60);
});

test('a limit answers with a warning, not a lost line', () => {
  // Every name carries a prescription, so none of them is read as a day heading and the routine the
  // cap lands in is the one that was being filled.
  const overload = catalog().rows.slice(0, MAX_PER_ROUTINE * 3).map(r => `${r.fa} ۳*۱۲`);
  const capped = parseRoutineText(overload.join('\n'));
  assert.ok(capped.warnings.some(w => w.includes(String(MAX_PER_ROUTINE))), capped.warnings.join(' | '));
  assert.equal(capped.routines[0].ex.length, MAX_PER_ROUTINE, 'the routine stops at the cap instead of overflowing');

  assert.ok(parseRoutineText('پرس سینه ۳*۱۲\n'.repeat(MAX_LINES + 5)).warnings.some(w => w.includes(String(MAX_LINES))));
  assert.ok(parseRoutineText('پ'.repeat(MAX_TEXT + 10)).warnings.some(w => w.includes(String(MAX_TEXT))));

  // The same lift twice in one session is a slip; twice in a week is a plan.
  const twice = parseRoutineText('شنبه: پشت\nددلیفت ۳*۵\nیکشنبه: پا\nددلیفت ۳*۵');
  assert.equal(twice.stats.matched, 2, 'a lift on two different days is two days of training');
  assert.equal(parseRoutineText('ددلیفت ۳*۵\nددلیفت ۴*۶').stats.matched, 1);
});

test('Persian folds to one spelling, both ways round', () => {
  const pairs = [
    ['سیم‌کش', 'سیم کش'],
    ['حلقه‌ها', 'حلقه ها'],
    ['دَدلیفت', 'ددلیفت'],
    ['كشل', 'کشل'],
    ['زنـدگی', 'زندگی'],
    ['مرد', 'مرد'],
    ['Ampul', 'ampul'],
    ['ئمن', 'یمن'],
    ['۴ ست', '4 ست'],
    ['الهی', 'الهی'],
  ];
  for (const [typed, wanted] of pairs) assert.equal(normalizeFa(typed), wanted, `fold ${typed}`);
  assert.equal(foldText('۲٫۵ کیلو'), '2.5 کیلو', 'foldText keeps the decimal point the prescription reads');
  assert.deepEqual(nameTokens('پرس سینه با هالتر ۴*۱۰'), ['پرس', 'سینه', 'با', 'هالتر'], 'numbers drop out, particles stay');
});

test('the edit distance abandons early and counts a swap as one', () => {
  assert.equal(editDistance('سینه', 'سینه', 2), 0);
  assert.equal(editDistance('سینه', 'سنیه', 2), 1, 'two neighbours swapped is one edit');
  assert.equal(editDistance('اسکوات', 'اقت', 2), 3, 'reported as beyond the ceiling, not as a distance');
  assert.equal(typosFor('کش'), 0);
  assert.equal(typosFor('ددلیفت'), 1);
});

test('the index agrees with the bank it was built from', () => {
  const c = catalog();
  assert.equal(c.rows.length, 5632);
  assert.ok(c.rows.every((r, i) => r.i === i), 'every row is posted at its own index');
  assert.ok(c.rows.every(r => r.fa || r.n), 'a row with no name in either language could match nothing');
  assert.ok(c.rows.every(r => !!r.id && r.faWords.length + r.enWords.length > 0), 'a nameless row is dead weight in the index');
  assert.equal(c.rows.filter(r => r.core).length, 1324, 'the core prior is the catalogue the app shipped with');
});

test('the corpus answers exactly what the recorded baseline says it answers', async () => {
  // The per-line expectations above say what a note must resolve to; this says the whole corpus has
  // not moved since the number was recorded. A scorer change that answers *better* fails here too,
  // which is the point: what a note resolves to is only allowed to change knowingly.
  const { measure, compare } = await import('../scripts/measure-text-parse.mjs');
  const recorded = JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures', 'text-parse-baseline.json'), 'utf8'));
  const { worse, changed } = compare(measure(), recorded);
  assert.deepEqual([...worse, ...changed], [],
    'node scripts/measure-text-parse.mjs --update records the new answer');
});

test('real-world Persian gym notes: glued digits, ranges, pyramids, supersets, emojis and aliases', () => {
  // Glued list number + glued Persian units
  const glued = parseRoutineText('1پرس سینه هالتر 4ست 12تایی 50کیلو');
  assert.equal(glued.routines[0].ex[0].sets, 4);
  assert.equal(glued.routines[0].ex[0].reps, 12);
  assert.equal(glued.routines[0].ex[0].weight, 50);
  assert.ok(glued.routines[0].ex[0].nameFa.includes('پرس سینه'));

  // Sets x rep-range (3x10-12 and ۴ ست ۸ تا ۱۲)
  assert.deepEqual(fieldsOf(prescription('پرس سینه 3x10-12')), { sets: 3, reps: 10, repsMax: 12, mode: 'reps' });
  assert.deepEqual(fieldsOf(prescription('پرس سینه ۴ ست ۸ تا ۱۲ تکرار')), { sets: 4, reps: 8, repsMax: 12, mode: 'reps' });
  assert.deepEqual(fieldsOf(prescription('پرس سینه ۴ در ۱۲ با وزنه ۶۰')), { sets: 4, reps: 12, weight: 60, unit: 'kg', mode: 'reps' });

  // Pyramid & bare star & مین duration
  const pyr = prescription('بالا سینه اسمیت 20-15-12-10');
  assert.equal(pyr.sets, 4);
  assert.equal(pyr.reps, 20);
  assert.ok(pyr.notes.some(n => n.includes('20-15-12-10')));
  assert.equal(prescription('پرس سینه دستگاه تا حد ناتوانی *3').sets, 3);
  assert.deepEqual(fieldsOf(prescription('۲۰ مین تردمیل')), { sec: 1200, mode: 'time' });

  // Emojis & colloquial aliases
  const emojiPlan = parseRoutineText('🔥 روز اول: پا\n✅ اسکات هالتر 4*8 با 80kg\n• هیپ تراست 3*12\n- فیله کمر 3*15');
  assert.equal(emojiPlan.routines.length, 1);
  assert.equal(emojiPlan.routines[0].ex.length, 3);

  // Superset line with + and rep halves
  const ss = parseRoutineText('پرس سینه هالتر + قفسه سینه دمبل (4*)12+10');
  assert.equal(ss.routines[0].ex.length, 2);
  assert.ok(ss.routines[0].ex[0].sg);
  assert.equal(ss.routines[0].ex[0].sg, ss.routines[0].ex[1].sg);
  assert.equal(ss.routines[0].ex[0].sets, 4);
  assert.equal(ss.routines[0].ex[0].reps, 12);
  assert.equal(ss.routines[0].ex[1].reps, 10);

  // Timed cardio line without explicit sets defaults to 1 set, not 3
  const cardio = parseRoutineText('۲۰ دقیقه تردمیل');
  assert.equal(cardio.routines[0].ex[0].sets, 1);
  assert.equal(cardio.routines[0].ex[0].sec, 1200);
  assert.equal(cardio.routines[0].ex[0].mode, 'time');

  // Unmatched lines in multi-day notes carry the owning sessionIndex
  const multi = parseRoutineText('روز اول: سینه\nپرس سینه هالتر 4*10\nروز دوم: پا\nاسکوات هالتر 4*10\nحرکت ویژه ی من 3*12');
  assert.equal(multi.routines.length, 2);
  assert.equal(multi.unmatchedLines.length, 1);
  assert.equal(multi.unmatchedLines[0].sessionIndex, 1);
});

