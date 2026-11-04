#!/usr/bin/env node
/* How much of a written note the reader actually answers — measured, and ratcheted.
 *
 * `test/fixtures/text-corpus.json` is the contract the unit test checks line by line; this is the
 * same corpus read as a number, because the feature's whole claim is a rate: how many lines come
 * back with a confident id, how many come back doubtful, and how many the bank could not answer.
 * Those three only mean anything across a change, so they are recorded and compared:
 *
 *   node scripts/measure-text-parse.mjs            # per-note table, totals, timings
 *   node scripts/measure-text-parse.mjs --json     # the same, machine-readable
 *   node scripts/measure-text-parse.mjs --check    # exit 1 if the corpus got worse than the record
 *   node scripts/measure-text-parse.mjs --update   # rewrite test/fixtures/text-parse-baseline.json
 *
 * `--check` fails on two things. A rate that fell (an unanswered line, or one that lost its
 * confidence) — and a *different* id for a line the record says it answered. The second is the one
 * that catches a real regression: the reader can keep answering every line and start naming the
 * wrong lift. It is also the one a deliberate improvement trips, which is the point — changing what
 * a note resolves to has to be an aware decision, recorded in the same commit.
 *
 * Timings are printed and never ratcheted: they move with the machine, the rates do not.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const API = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const CORPUS = path.join(API, 'test', 'fixtures', 'text-corpus.json');
const BASELINE = path.join(API, 'test', 'fixtures', 'text-parse-baseline.json');

const { parseRoutineText } = await import('../modules/exercises/parse/routine.js');
const { catalog } = await import('../modules/exercises/parse/catalog.js');

/* The corpus, measured. One pass to warm the index (lazy, and paid once per process rather than
 * counted in every note's time), then one timed pass per note. */
export function measure(corpus = JSON.parse(fs.readFileSync(CORPUS, 'utf8'))) {
  const built = performance.now();
  catalog();
  const buildMs = Math.round(performance.now() - built);
  const notes = corpus.notes.map(note => {
    const started = performance.now();
    const result = parseRoutineText(note.text, { customs: note.customs || [] });
    const ms = performance.now() - started;
    const lines = result.stats.lines;
    return {
      id: note.id,
      lines,
      high: result.stats.high,
      low: result.stats.low,
      none: result.stats.none,
      routines: result.routines.length,
      warnings: result.warnings.length,
      ids: result.routines.flatMap(r => r.ex.map(e => e.id)),
      ms: Math.round(ms),
      perLine: lines ? +(ms / lines).toFixed(1) : 0,
    };
  });
  const sum = key => notes.reduce((n, x) => n + x[key], 0);
  const lines = sum('lines');
  const reads = sum('high') + sum('low') + sum('none');
  return {
    notes,
    totals: {
      notes: notes.length,
      lines,
      high: sum('high'),
      low: sum('low'),
      none: sum('none'),
      warnings: sum('warnings'),
      ids: notes.flatMap(n => n.ids),
      // The rates are of the lines the reader was asked about, not of everything in the file: a day
      // heading is a line too, and counting it as an unanswered one would understate the feature.
      reads,
      buildMs,
      parseMs: Math.round(sum('ms')),
      perLine: lines ? +(sum('ms') / lines).toFixed(1) : 0,
      pctHigh: Math.round(1000 * sum('high') / reads) / 10,
      pctLow: Math.round(1000 * sum('low') / reads) / 10,
      pctNone: Math.round(1000 * sum('none') / reads) / 10,
    },
  };
}

const sameIds = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

/* The diff against the record. `worse` is what --check refuses; `changed` is what a scorer change
 * produces on a line that stayed answered, which is equally a decision but not a loss. */
export function compare(current, baseline) {
  const worse = [];
  const changed = [];
  if (current.totals.high < baseline.totals.high) worse.push(`confident lines ${baseline.totals.high} → ${current.totals.high}`);
  if (current.totals.low > baseline.totals.low) worse.push(`doubtful lines ${baseline.totals.low} → ${current.totals.low}`);
  if (current.totals.none > baseline.totals.none) worse.push(`unanswered lines ${baseline.totals.none} → ${current.totals.none}`);
  if (current.totals.warnings > baseline.totals.warnings) worse.push(`limit warnings ${baseline.totals.warnings} → ${current.totals.warnings}`);
  for (const note of current.notes) {
    const was = baseline.notes.find(n => n.id === note.id);
    if (!was) { worse.push(`note «${note.id}» is new, so nothing records what it used to answer`); continue; }
    if (!sameIds(was.ids, note.ids)) changed.push(`«${note.id}» answers ${was.ids.join(' ')} → ${note.ids.join(' ')}`);
  }
  if (!sameIds(baseline.totals.ids, current.totals.ids)) changed.push('the ids the corpus resolves to moved');
  return { worse, changed };
}

function table(current, baseline) {
  const head = ['note'.padEnd(22), 'lines'.padStart(5), 'high'.padStart(5), 'low'.padStart(5), 'none'.padStart(6), 'ids'.padStart(5), 'ms/line'.padStart(9)].join('');
  const out = [head];
  for (const n of current.notes) {
    out.push([
      n.id.padEnd(22),
      String(n.lines).padStart(5),
      String(n.high).padStart(5),
      String(n.low).padStart(5),
      String(n.none).padStart(6),
      String(n.ids.length).padStart(5),
      String(n.perLine).padStart(9),
    ].join(''));
  }
  const t = current.totals;
  out.push('');
  out.push(`total: ${t.lines} lines, ${t.reads} of them exercise lines — ${t.high} high (${t.pctHigh}%), ${t.low} doubtful (${t.pctLow}%), ${t.none} unanswered (${t.pctNone}%)`);
  out.push(`index built in ${t.buildMs}ms, ${t.parseMs}ms of parsing, ${t.perLine}ms a line`);
  if (baseline) {
    const b = baseline.totals;
    out.push(`record: ${b.reads} lines read — ${b.pctHigh}% high, ${b.pctLow}% doubtful, ${b.pctNone}% unanswered`);
    const { worse, changed } = compare(current, baseline);
    for (const w of worse) out.push(`  WORSE: ${w}`);
    for (const c of changed) out.push(`  changed: ${c}`);
    if (!worse.length && !changed.length) out.push('  matches the record');
  }
  return out.join('\n');
}

function main(argv) {
  const args = new Set(argv);
  const known = ['--json', '--check', '--update', '--help'];
  if (argv.some(a => !known.includes(a))) {
    console.error(`usage: node scripts/measure-text-parse.mjs ${known.join(' | ')}`);
    return args.has('--help') ? 0 : 1;
  }

  const current = measure();
  const recorded = fs.existsSync(BASELINE) ? JSON.parse(fs.readFileSync(BASELINE, 'utf8')) : null;

  if (args.has('--update')) {
    fs.writeFileSync(BASELINE, JSON.stringify(current, null, 2) + '\n');
    console.log(`recorded ${current.totals.lines} lines across ${current.totals.notes} notes → ${path.relative(API, BASELINE)}`);
    console.log(table(current));
    return 0;
  }

  if (args.has('--json')) {
    console.log(JSON.stringify(args.has('--check') && recorded ? { ...current, diff: compare(current, recorded) } : current, null, 2));
  } else {
    console.log(table(current, args.has('--check') ? recorded : null));
  }

  if (!args.has('--check')) return 0;
  if (!recorded) {
    console.error(`${path.relative(API, BASELINE)} does not exist — run the script with --update to record a baseline.`);
    return 1;
  }
  const { worse, changed } = compare(current, recorded);
  if (worse.length) console.error(`the corpus answers worse than the record:\n  ${worse.join('\n  ')}`);
  if (changed.length) console.error(`the corpus answers differently than the record:\n  ${changed.join('\n  ')}`);
  if (worse.length || changed.length) {
    console.error('review the change, then run node scripts/measure-text-parse.mjs --update');
    return 1;
  }
  return 0;
}

const invokedDirectly = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) process.exitCode = main(process.argv.slice(2));
