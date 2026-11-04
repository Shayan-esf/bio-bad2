/* The parse route as a boundary, not as a parser.
 *
 * `exercise-text-parse.test.js` proves what a note turns into. This proves the four things a client
 * depends on and the matcher knows nothing about: that it answers only a signed-in profile, only when
 * the text is worth reading, with the body shape the app imports, and with a 429 rather than a slower
 * answer once a profile has spent its budget. A malformed body is part of that — a client that sends
 * `customs: "yes"` is answered, not crashed.
 */
import test from 'node:test';
import assert from 'node:assert/strict';

const { exerciseRoutes } = await import('../modules/exercises/routes.js');

const NOTE = 'جلسه اول\nپرس سینه با هالتر ۴*۱۰\nددلیفت ۵*۵ با ۱۰۰ کیلو\nحرکت ناشناخته‌ی فلانی';

function harness(user = { id: 'u1' }) {
  const routes = exerciseRoutes({
    db: { exercises: [{ id: '0001', name: 'from the library route' }] },
    json: (res, status, body) => { res.status = status; res.body = body; },
    readBody: async req => req.body || {},
    readSession: () => user,
    notSignedIn: res => { res.status = 401; res.body = { error: 'not signed in' }; },
    tooMany: (res, secs) => { res.status = 429; res.body = { error: 'too many attempts, try again later', code: 'locked', retryAfter: secs }; },
  });
  const call = async (key, body) => {
    const res = {};
    await routes[key]({ body }, res);
    return res;
  };
  return { call, routes };
}

test('GET /api/exercises still answers from the library', async () => {
  const { call } = harness();
  const r = await call('GET /api/exercises');
  assert.equal(r.status, 200);
  assert.deepEqual(r.body.exercises, [{ id: '0001', name: 'from the library route' }]);
});

test('a note is read only for someone signed in', async () => {
  const { call } = harness(null);
  const r = await call('POST /api/exercises/parse-text', { text: NOTE });
  assert.equal(r.status, 401);
  assert.equal(r.body.engine, undefined, 'the answer must not be built for a caller nobody knows');
});

test('an empty note is refused, not parsed into nothing', async () => {
  for (const text of ['', '   ', '\n\n', undefined, 42, { text: 1 }]) {
    const { call } = harness({ id: 'empty-' + JSON.stringify(text) });
    const r = await call('POST /api/exercises/parse-text', { text });
    assert.equal(r.status, 400, `«${text}»`);
    assert.equal(r.body.code, 'empty_text', `«${text}»`);
  }
});

test('a signed-in note comes back in the shape the app imports', async () => {
  const { call } = harness({ id: 'shape' });
  const r = await call('POST /api/exercises/parse-text', { text: NOTE });
  assert.equal(r.status, 200);
  assert.equal(r.body.ok, true);
  assert.equal(r.body.engine, 'catalog-v1');
  assert.equal(r.body.routines.length, 1);
  const [routine] = r.body.routines;
  assert.equal(routine.sequence, 1);
  assert.equal(routine.ex.length, 2, 'the two lifts the note named');
  for (const item of routine.ex) {
    for (const field of ['id', 'nameFa', 'confidence', 'sets', 'reps', 'repsMax', 'weight', 'unit', 'restSec', 'sec', 'mode', 'note', 'sourceLine']) {
      assert.ok(field in item, `an exercise came back without .${field}`);
    }
    assert.ok(['high', 'low'].includes(item.confidence));
  }
  assert.deepEqual(routine.ex.map(e => e.id), ['0025', '0578']);
  // What the bank could not answer is handed back for a person to choose, never dropped.
  assert.equal(r.body.unmatchedLines.length, 1);
  assert.equal(r.body.unmatchedLines[0].reason, 'not-found');
  assert.ok(r.body.unmatchedLines[0].line.includes('ناشناخته'));
  assert.equal(r.body.stats.matched, 2);
  assert.equal(r.body.stats.none, 1);
});

test('what the client sends alongside the note is respected', async () => {
  const { call } = harness({ id: 'client' });
  const r = await call('POST /api/exercises/parse-text', {
    text: 'ددلیفت ۳*۱۰\nفلان حرکت من',
    customs: [{ id: 'my-1', n: 'فلان حرکت من' }],
    equipment: ['دستگاه', 'دمبل'],
    defaults: { sets: 4, reps: 8, restSec: 90 },
  });
  assert.equal(r.status, 200);
  const ex = r.body.routines.flatMap(x => x.ex);
  assert.deepEqual(ex.map(e => e.id), ['0578', 'my-1'], 'a lift the person named themselves is answered from their own list');
  assert.equal(ex[0].sets, 3, 'a note that says its own sets is not re-filled with the defaults');
  assert.equal(ex[1].sets, 4, 'a line that says nothing takes the caller defaults');
  assert.equal(ex[1].restSec, 90);
});

test('a body that is not what was promised is answered, not crashed', async () => {
  const { call } = harness({ id: 'garbage' });
  const r = await call('POST /api/exercises/parse-text', {
    text: 'پرس سینه ۳*۱۲', customs: 'yes', equipment: { a: 1 }, defaults: 'no',
  });
  assert.equal(r.status, 200);
  assert.equal(r.body.routines.flatMap(x => x.ex).length, 1);
});

test('a spent budget answers 429 instead of a slower parse', async () => {
  const { call } = harness({ id: 'budgeted' });
  const body = { text: 'پرس سینه ۳*۱۲' };
  let last;
  for (let n = 0; n < 30; n++) last = await call('POST /api/exercises/parse-text', body);
  assert.equal(last.status, 200, 'the budget is thirty notes a minute, so the thirtieth still parses');
  const over = await call('POST /api/exercises/parse-text', body);
  assert.equal(over.status, 429);
  assert.ok(over.body.retryAfter >= 1, 'the caller is told how long to wait, in seconds');

  const other = await harness({ id: 'another-profile' }).call('POST /api/exercises/parse-text', body);
  assert.equal(other.status, 200, 'one profile spending its budget does not close the route');
});
