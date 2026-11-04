/* The generated Persian asset against the bank it was generated from.
 *
 * Nothing in the parser is a bigger single point of failure than `library-fa.js`: it is committed, it
 * is not reviewed, and if it drifts from `library-data.js` every routine silently starts pointing at
 * the wrong exercise ids. So the pairing is asserted here rather than trusted — the same rows, in the
 * same order, with a Persian name for each — and the hand-written dictionary in `parse/lexicon.js` is
 * checked to reach something real, because an alias that matches no name is a wrong answer waiting to
 * be typed.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LIBRARY } from '../modules/exercises/library.js';
import { BP_FA, COUNT, CORE_IDS, EQ_FA, FA_NAMES, GENERATED_FROM, TG_FA } from '../modules/exercises/library-fa.js';
import { ALIASES, SHORTFORMS } from '../modules/exercises/parse/lexicon.js';
import { catalog, candidates } from '../modules/exercises/parse/catalog.js';
import { isPersian } from '../modules/exercises/parse/normalize.js';

const PERSIAN_NAME = Object.entries(FA_NAMES);

test('the Persian names cover the catalogue, id for id', () => {
  assert.equal(COUNT, LIBRARY.length, 'the asset says how many rows it holds; the bank has to agree');
  assert.equal(PERSIAN_NAME.length, LIBRARY.length);
  assert.equal(new Set(LIBRARY.map(e => e.id)).size, LIBRARY.length, 'the bank repeats an id, so a name could belong to two rows');
  for (const e of LIBRARY) assert.ok(FA_NAMES[e.id], `row ${e.id} (${e.n}) arrived with no Persian name`);
  const bank = new Set(LIBRARY.map(e => e.id));
  for (const [id] of PERSIAN_NAME) assert.ok(bank.has(id), `the asset names ${id}, which the bank does not hold`);
  assert.ok(GENERATED_FROM.startsWith('frontend/'), 'the asset claims a source the build cannot have read');
  // An id that reads as a number is reordered by the object it lives in, so the asset's own key order
  // means nothing. What has to stay in bank order is the index the matcher scores against, because
  // that order is the tie-break for the names the bank repeats.
  assert.equal(catalog().rows[0].id, LIBRARY[0].id, 'the index is not in bank order');
});

test('every name is a Persian name', () => {
  // A Latin value here means the frontend i18n fell through to the English key, and the matcher would
  // read it as an English name — which it is, but not as one a Persian line can be searched with.
  for (const [id, name] of PERSIAN_NAME) {
    assert.ok(String(name).trim(), `row ${id} has an empty name`);
    assert.ok(isPersian(name), `row ${id} is not Persian: ${name}`);
    assert.ok(!/[A-Za-z]/.test(name), `row ${id} mixes scripts: ${name}`);
  }
});

test('the taxonomy is translated, not just listed', () => {
  // A value missing from the map means a word a line can say is never scored, and a value equal to its
  // own English key means the locale fell through. Both are tested against the bank's own values, so a
  // new body part in the catalogue fails here rather than matching nothing at runtime.
  for (const [field, table] of [['bp', BP_FA], ['tg', TG_FA], ['eq', EQ_FA]]) {
    const used = [...new Set(LIBRARY.map(e => e[field]).filter(Boolean))];
    for (const value of used) {
      assert.ok(table[value], `a ${field} the bank uses has no Persian spelling: ${value}`);
      assert.ok(isPersian(table[value]), `the Persian spelling of ${value} is not Persian: ${table[value]}`);
    }
    for (const value of Object.keys(table)) {
      assert.ok(used.includes(value), `${field} table carries ${value}, which no row has`);
    }
  }
});

test('the core prior is a subset of the bank', () => {
  // 1,324 ids is what the app shipped as its own catalogue; the rest of the bank is translations of a
  // wider set. The prior decides ties, so an id outside the bank would be one nothing can look up.
  assert.equal(new Set(CORE_IDS).size, CORE_IDS.length, 'the core list repeats an id');
  assert.equal(CORE_IDS.length, 1324);
  for (const id of CORE_IDS) assert.ok(FA_NAMES[id], `core id ${id} is not in the bank`);
});

test('nothing in the hand-written dictionary points at a name that does not exist', () => {
  catalog();
  // The vocabulary the matcher can reach: a name in either language, or a taxonomy value in either
  // spelling. An entry whose every expansion reaches neither is a promise the bank cannot keep.
  const taxonomy = new Set();
  for (const table of [BP_FA, TG_FA, EQ_FA]) {
    for (const [key, value] of Object.entries(table)) for (const w of `${key} ${value}`.split(' ')) if (w.length > 1) taxonomy.add(w);
  }
  const reaches = phrase => {
    const words = phrase.split(' ').filter(w => w.length > 1);
    return words.length > 0 && (candidates([words]).length > 0 || words.every(w => taxonomy.has(w)));
  };
  for (const [typed, expansion] of Object.entries({ ...ALIASES, ...SHORTFORMS })) {
    const list = Array.isArray(expansion) ? expansion : [expansion];
    assert.ok(list.some(reaches), `«${typed}» expands to ${JSON.stringify(expansion)}, which is in no name and no taxonomy value`);
  }
});
