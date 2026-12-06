/**
 * The note in the text box, read by the server's catalogue instead of by this app's table.
 *
 * The local parser matches against a keyword map of a few hundred names; the server matches every
 * line against all 5,632 catalogue exercises, keeps the person's own exercises in the running, and
 * says how sure it is. This file only carries the answer across and bends it into the shape
 * `S.routines` is stored in — no matching happens here.
 */
import { api } from '@shared/api/api.js'
import { exerciseNameText, uid } from '@shared/lib/i18n/format.js'

// The parse itself is a few milliseconds a line, so the 60 s api() allows a POST is much longer
// than this could ever need. A phone that lost its server mid-note should fall back to the local
// parser while the person is still looking at the screen, not after a minute.
const PARSE_TIMEOUT_MS = 20000

// Each of these is a different reason the server could not read the note, and the preview names
// which one it was: an offline phone and a locked budget both fall back, but they are not the same
// news to the person whose routine just changed shape.
const statusOf = err => {
  if (err?.code === 'not-paired') return 'not-paired'
  if (err?.code === 'timeout') return 'timeout'
  if (err?.code === 'bad-response') return 'bad-response'
  if (err?.status >= 500) return 'server'
  if (err?.status === 429) return 'locked'
  if (err?.status === 401) return 'signed-out'
  if (err?.status === 403) return 'forbidden'
  if (err?.status === 413) return 'too-large'
  return 'offline'
}

const num = value => (Number.isFinite(+value) && +value > 0 ? +value : null)

/**
 * One exercise of the answer.
 *
 * `confidence` and `alternatives` are the review screen's: the rows the engine is unsure about are
 * the rows a person must confirm, and the closest three names are what it offers them. `sequence`
 * and `weekday`, on the routine, say where the session belongs in the week. None of them is part
 * of a plan, so `storedRoutine` removes them before the store keeps any of this.
 */
function exOf(e) {
  const reps = num(e.reps)
  const ceiling = num(e.repsMax)
  const ex = {
    id: String(e.id ?? ''),
    name: e.nameFa || e.nameEn || '',
    sets: num(e.sets) || 1,
    weight: num(e.weight) || 0,
    note: e.note || '',
    confidence: e.confidence === 'low' ? 'low' : 'high',
    alternatives: (Array.isArray(e.alternatives) ? e.alternatives : []).map(a => ({ id: String(a.id), name: a.nameFa || '' })),
  }
  // A hold is seconds, not repetitions: the app's own shape is `mode: 'time'` with `sec`.
  if (e.mode === 'time') {
    ex.mode = 'time'
    ex.sec = num(e.sec) || 30
  } else if (reps != null) {
    // A written range comes back as its bottom and its top. The app keeps a range the other way
    // round — `reps` is the top it works toward, `repsMin` the bottom — and `repsMax` is left out
    // on purpose: there it means the ceiling of a bodyweight climb, which is a progression rule
    // and not what someone typed.
    ex.reps = ceiling != null && ceiling > reps ? ceiling : reps
    if (ceiling != null && ceiling > reps) ex.repsMin = reps
  }
  if (num(e.restSec) != null) ex.restSec = num(e.restSec)
  if (e.sg) ex.sg = String(e.sg)
  return ex
}

function routineOf(r) {
  return {
    id: uid(),
    name: r.name || '',
    emoji: 'dumbbell',
    sequence: num(r.sequence),
    weekday: num(r.weekday),
    ex: (Array.isArray(r.ex) ? r.ex : []).map(exOf),
  }
}

/** The answer, in the shapes this app stores and displays. */
export function mapBackendAnswer(data) {
  const routines = (Array.isArray(data?.routines) ? data.routines : []).map(routineOf)
  const unmatched = Array.isArray(data?.unmatchedLines) ? data.unmatchedLines : []
  return {
    ok: true,
    source: 'backend',
    engine: data?.engine || '',
    routines,
    // The preview lists what it could not match as plain lines; the chosen exercise for one of
    // them is picked from `unmatched`, which still holds the alternatives the server sent.
    unmatchedLines: unmatched.map(u => (typeof u === 'string' ? u : u?.line || '')),
    unmatched,
    stats: data?.stats || {},
    warnings: Array.isArray(data?.warnings) ? data.warnings : [],
  }
}

/* What an exercise of the plan starts at when the note said nothing about it — the same three the
   server fills a line with, and what the routine form begins with. */
const DEFAULTS = { sets: 3, reps: 10, restSec: 60 }

/**
 * The lift chosen by hand for a line the catalogue could not name.
 *
 * Only the name was missing: the numbers on that line were read the first time and come back with
 * it as `prescription`, so the row starts at «۴ ست ۱۲ با ۵۰ کیلو» rather than at the defaults, and
 * the person does not retype what they already wrote. The line itself is kept as the note — it is
 * the reason this row exists, and after the pick there is nowhere else it is still visible.
 */
export function pickedExercise(pick, read) {
  return exOf({
    ...(read?.prescription || DEFAULTS),
    id: pick?.id,
    nameFa: exerciseNameText(pick) || '',
    note: read?.line || '',
    confidence: 'high',
    alternatives: [],
  })
}

/**
 * Ask the server to read the note.
 *
 * Resolves `{ ok: false, status }` instead of throwing: every failure here means "use the parser
 * on this device", which is the normal path for a phone out of coverage and not an error to the
 * person. The empty answer is the same, because a server that answered with nothing matched
 * nothing, and the local parser at least knows the names it was taught.
 */
export async function parseTextWithBackend(text, { customs = [], equipment = [], defaults = {} } = {}) {
  let data
  try {
    data = await api('/api/exercises/parse-text', {
      method: 'POST',
      timeout: PARSE_TIMEOUT_MS,
      body: JSON.stringify({ text, customs, equipment, defaults }),
    })
  } catch (err) {
    return { ok: false, status: statusOf(err) }
  }
  const answer = mapBackendAnswer(data)
  if (!answer.routines.some(r => r.ex.length)) return { ok: false, status: 'empty' }
  return answer
}

/**
 * The routine as the plan keeps it: the numbers, the note, and nothing the review screen invented.
 * A range whose bottom was edited up past its top is no longer a range, so it goes — the same rule
 * the routine form applies when both boxes are typed in.
 */
export function storedRoutine(routine) {
  const { sequence, weekday, ...rest } = routine
  return {
    ...rest,
    ex: (routine.ex || []).map(({ confidence, alternatives, repsMin, ...ex }) => {
      const range = num(repsMin)
      return range != null && range < (num(ex.reps) || Infinity) ? { ...ex, repsMin: range } : ex
    }),
  }
}
