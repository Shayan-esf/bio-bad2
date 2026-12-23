/* The public exercise library, and the reader that turns a written note into routines.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */
import { createWindow } from '../../rate-limit.js';
import { parseRoutineText } from './parse/routine.js';

const PARSE_BODY_MAX = 64 * 1024;
// A budget per signed-in profile rather than per address: parsing a note is the one route here that
// costs the server real work (a few milliseconds a line), and one household of phones shares an
// address behind a proxy. Same reasoning as the media upload budget.
const PARSE_BUDGET = createWindow({ max: 30, windowMs: 60000 });

// Only strings of a sane length reach the parser and only objects reach the matcher: this is a
// boundary, and a client that sends `customs: "yes"` is answered with a 400 rather than with a
// TypeError from inside a route.
const str = value => (typeof value === 'string' ? value : '');
const objects = value => (Array.isArray(value) ? value.filter(x => x && typeof x === 'object') : []);
const words = value => (Array.isArray(value) ? value.map(str).map(x => x.slice(0, 40)).filter(Boolean).slice(0, 40) : []);
const count = value => (Number.isFinite(+value) && +value > 0 ? +value : null);
const seconds = value => (Number.isFinite(+value) && +value >= 0 ? +value : null);

export function exerciseRoutes({
  antiCrawl, db, json, readBody, readSession, notSignedIn, tooMany
}) {
  return {
    'GET /api/exercises': async (req, res) => {
      db.exercises = db.exercises || [];
      const exercises = antiCrawl?.signExercises ? antiCrawl.signExercises(db.exercises) : db.exercises;
      json(res, 200, { exercises });
    },

    /* A note in Persian, an answer in exercise ids.
     *
     * Signed in, and only signed in: the origin check alone would leave this a public endpoint on
     * any instance that forgot to set ORIGIN, and this one does work for whoever asks.
     *
     * The client sends its own customs with the text, so nothing is read from state — what a person
     * wrote and what their plan already holds come in together and go back out together. And the
     * result never picks a lift it is unsure of quietly: an item comes back with an id and a
     * confidence, or with no id and the closest three names to choose from.
     */
    'POST /api/exercises/parse-text': async (req, res) => {
      const user = readSession ? readSession(req) : null;
      if (!user || !user.id) return notSignedIn(res);
      const wait = PARSE_BUDGET.take(String(user.id));
      if (wait) return tooMany(res, wait);
      const body = await readBody(req, PARSE_BODY_MAX);
      const text = str(body.text);
      if (!text.trim()) return json(res, 400, { error: 'متن تمرین خالی است.', code: 'empty_text' });
      const d = body.defaults && typeof body.defaults === 'object' ? body.defaults : {};
      const parsed = parseRoutineText(text, {
        customs: objects(body.customs),
        equipment: words(body.equipment),
        defaults: { sets: count(d.sets), reps: count(d.reps), restSec: seconds(d.restSec), sec: seconds(d.sec) },
      });
      json(res, 200, { ok: true, engine: 'catalog-v1', ...parsed }, { 'Cache-Control': 'no-store' });
    },
  };
}
