// Reading another app’s CSV dialect: the header map, the name aliases and the exercise matcher.
// Lives behind import-csv.js, which keeps the row parsing and the public entry.

import { EXDB, EXIDX } from '../../../exercises/lib/exercises.js'
import { HEVY_TITLE_MAP } from './hevy-id-map.js'

/**
 * A real CSV reader: quoted fields, embedded commas and newlines, doubled quotes, BOM
 * and CRLF. Splitting on commas breaks on the first exercise named "Bench Press, Close
 * Grip" — and a whole history would import shifted by one column without ever erroring.
 */
export function parseCSV(text) {
  const rows = []
  let row = [], field = '', quoted = false
  const s = String(text).replace(/^﻿/, '')
  const sep = delimiterOf(s)
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (quoted) {
      if (c === '"') { if (s[i + 1] === '"') { field += '"'; i++ } else quoted = false }
      else field += c
    } else if (c === '"') quoted = true
    else if (c === sep) { row.push(field); field = '' }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++
      row.push(field); field = ''
      if (row.some(x => x !== '')) rows.push(row)
      row = []
    } else field += c
  }
  row.push(field)
  if (row.some(x => x !== '')) rows.push(row)
  return rows
}

// Strong's current export (and any spreadsheet saved in a comma-decimal locale) separates
// fields with ';'. The header line decides: it holds no numbers, so a ';' there is a separator.
function delimiterOf(s) {
  const nl = s.search(/[\r\n]/)
  const head = (nl < 0 ? s : s.slice(0, nl)).replace(/"[^"]*"/g, '')
  const count = ch => head.split(ch).length - 1
  return count(';') > count(',') ? ';' : ','
}

// '#' reads as "no": Strong's "Workout #" is the session number, and stripped to "workout" it
// took the place of the workout's name.
const norm = h => h.toLowerCase().replace(/#/g, ' no ').replace(/[^a-z0-9]+/g, ' ').trim()

// header text -> the field we care about. Specific names first; first match wins.
const COLUMNS = [
  ['exercise', ['exercise', 'exercise name', 'exercise title']],
  ['date', ['date', 'workout date']],
  ['startTime', ['start time', 'start date']],
  ['endTime', ['end time']],
  ['workoutNo', ['workout no']],
  ['workoutName', ['workout name', 'title', 'workout']],
  ['category', ['category', 'body part', 'muscle group']],
  ['weightKg', ['weight kg']],
  ['weightLb', ['weight lbs', 'weight lb']],
  ['weight', ['weight']],
  ['weightUnit', ['weight unit', 'unit']],
  ['reps', ['reps', 'repetitions']],
  // Hevy and Strong both write an RPE per set. Nothing mainstream exports RIR, but read it
  // when it is there rather than dropping the column on the floor.
  ['rpe', ['rpe', 'rpe rating']],
  ['rir', ['rir', 'reps in reserve']],
  ['distanceKm', ['distance km']],
  ['distanceMi', ['distance miles', 'distance mi']],
  ['distanceM', ['distance meters', 'distance m', 'distance metres']],
  ['distance', ['distance']],
  ['distanceUnit', ['distance unit']],
  // gravl writes a treadmill's grade per set; "Incline (%)" normalises to the same name.
  ['incline', ['incline', 'incline percent']],
  ['seconds', ['seconds', 'duration seconds', 'set duration sec']],
  ['time', ['time', 'duration']],
  // Strong's current export: the whole workout's length, in seconds, on every row.
  ['durationSec', ['duration sec', 'duration secs']],
  ['setType', ['set type']],
  // Hevy numbers the supersets of a workout; rows sharing a number were done as one.
  ['superset', ['superset id']],
  // The session's note, before the per-set one: Strong writes both, "Notes" first, and a
  // shared alias list handed the session note's column to nobody. Hevy calls it the workout's
  // description.
  ['workoutNote', ['workout notes', 'workout note', 'description']],
  ['note', ['comment', 'comments', 'notes', 'note', 'exercise notes']],
]

export function mapHeader(header) {
  const map = {}
  header.forEach((h, i) => {
    const n = norm(h)
    for (const [field, names] of COLUMNS) {
      if (map[field] === undefined && names.includes(n)) { map[field] = i; return }
    }
  })
  return map
}

/** Name of the app a header looks like — shown back to the user so they can sanity-check. */
export function detectSource(header) {
  const h = header.map(norm)
  if (h.includes('exercise title') && h.includes('set index')) return 'Hevy'
  if (h.includes('exercise name') && h.includes('set order')) return 'Strong'
  if (h.includes('exercise') && h.includes('kind')) return 'FitNotes (iOS)'
  if (h.includes('exercise') && h.includes('weight unit')) return 'FitNotes'
  if (h.includes('exercise') && h.includes('category')) return 'FitNotes'
  return null
}

// Other apps bolt qualifiers onto names — Hevy writes "Leg Press (Machine)", Strong
// "Snatch (Barbell)", FitNotes "Lat Pulldown (Pulley)" — while the dataset writes
// "barbell snatch". Strip the parentheses, expand the shorthand, then compare as a
// sorted bag of words so word order stops mattering.
const SYN = [
  [/\bbb\b/g, 'barbell'], [/\bdb\b/g, 'dumbbell'], [/\bkb\b/g, 'kettlebell'],
  [/\bohp\b/g, 'overhead press'], [/\bbw\b/g, 'body weight'], [/\bbodyweight\b/g, 'body weight'],
  // 'smith machine' first: the generic machine->lever rule would otherwise eat the word
  // and leave 'smith lever', which matches no entry in the dataset.
  [/\bsmith machine\b/g, 'smith'], [/\bmachine\b/g, 'lever'], [/\bez bar\b/g, 'ez barbell'],
  [/\bpull ups?\b/g, 'pull up'], [/\bchin ups?\b/g, 'chin up'], [/\bpush ups?\b/g, 'push up'],
  [/\bsit ups?\b/g, 'sit up'], [/\bdips?\b/g, 'dip'], [/\braises?\b/g, 'raise'],
  [/\bcurls?\b/g, 'curl'], [/\bpresses\b/g, 'press'], [/\bextensions?\b/g, 'extension'],
  [/\bcables?\b/g, 'cable'], [/\bseated\b/g, 'seated'], [/\bassisted\b/g, 'assisted'],
]

// Words that say nothing about which exercise this is, so they shouldn't stop a match.
const FILLER = new Set(['the', 'a', 'with', 'and', 'v', 'variation', 'version', 'pulley', 'weighted'])

function wordsOf(name) {
  // Parentheses are unwrapped rather than dropped: "Bench Press (Barbell)" carries its
  // equipment in there, and the dataset writes that as "barbell bench press".
  let k = String(name || '').toLowerCase()
    .replace(/[()[\]]/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
  SYN.forEach(([re, to]) => { k = k.replace(re, to) })
  return k.split(' ').filter(w => w && !FILLER.has(w))
}

export const keyOf = name => wordsOf(name).sort().join(' ')

let INDEX = null

function buildIndex() {
  if (INDEX) return INDEX
  INDEX = { exact: new Map(), all: [] }
  EXDB.forEach(e => {
    const w = wordsOf(e.n)
    const k = w.slice().sort().join(' ')
    if (!INDEX.exact.has(k)) INDEX.exact.set(k, e.id)
    INDEX.all.push({ id: e.id, set: new Set(w), n: w.length })
  })
  return INDEX
}

// Curated: the names people actually log, mapped by hand to the dataset id they mean.
//
// Other apps let you name a lift "Bench Press"; the dataset only has qualified names
// like "barbell bench press". Word-overlap alone can't resolve that — "bench press" sits
// inside thirty-three entries — and where it *is* unique it tends to be wrong, happily
// resolving "Squat" to "weighted squat" and "Leg Press" to "smith leg press". So the
// common vocabulary is spelled out. The convention is that an unqualified name means the
// canonical barbell version, which is what these apps assume when they show it to you.
// Extending this table is the intended way to improve import accuracy.
const ALIAS_EX = {
  'bench press': '0025', 'barbell bench press': '0025', 'flat bench press': '0025', 'flat barbell bench press': '0025',
  'incline bench press': '0047', 'decline bench press': '0033',
  'close grip bench press': '0030', 'close-grip bench press': '0030',
  squat: '0043', 'back squat': '0043', 'barbell squat': '0043', 'front squat': '0042',
  deadlift: '0032', 'romanian deadlift': '0085', rdl: '0085', 'sumo deadlift': '0117',
  'lat pulldown': '2330', 'lat pull down': '2330', pulldown: '2330',
  shrug: '0095', shrugs: '0095',
  'overhead press': '0091', 'military press': '0091', 'shoulder press': '0091', ohp: '0091',
  'barbell row': '0027', 'bent over row': '0027', 'bent-over row': '0027',
  'dumbbell row': '0292', 'one arm dumbbell row': '0292',
  'leg curl': '0586', 'lying leg curl': '0586', 'seated leg curl': '0586',
  'leg press': '0739', 'leg extension': '0585',
  'calf raise': '1372', 'standing calf raise': '1372', 'seated calf raise': '0088',
  'lateral raise': '0334', 'side raise': '0334', 'reverse fly': '0348', 'rear delt fly': '0348',
  'bicep curl': '0294', 'biceps curl': '0294', 'dumbbell curl': '0294',
  'preacher curl': '0070', 'barbell curl': '0031',
  'tricep pushdown': '0241', 'triceps pushdown': '0241', pushdown: '0241',
  skullcrusher: '0060', 'skull crusher': '0060', 'lying triceps extension': '0061',
  lunge: '0054', lunges: '0054', 'cable crossover': '1269', 'cable cross over': '1269',
  'goblet squat': '1760', 'dumbbell goblet squat': '1760', 'kettlebell goblet squat': '0534',
  // Reported in issue #74: these come out of Hevy under names no word-overlap can reach, so
  // they landed as custom exercises. The catalogue's cardio vocabulary is thin (29 of 1,324
  // entries), so each of these is the *only* candidate rather than the best of several.
  treadmill: '3666', 'treadmill walk': '3666', 'treadmill run': '3666',
  cycling: '2331', 'cross trainer': '2331', elliptical: '2141',
  'stationary bike': '2138', 'exercise bike': '2138', 'stepmill': '2311',
  // The catalogue has only band Pallof presses, so a cable one resolves to the band entry:
  // same movement, wrong equipment label, which beats leaving it uncategorised.
  'pallof press': '0979', 'cable pallof press': '0979', 'vertical pallof press': '1015',
  'cable core pallof press': '0979', 'core pallof press': '0979',
  // Hevy's own vocabulary, from a real export. Hevy writes the equipment in parentheses
  // and uses "bicep"/"chest fly"/"reverse fly" where the dataset says "biceps"/"fly"/
  // "reverse fly", so these are near-misses the word-bag cannot close on its own.
  'bicep curl (dumbbell)': '0294', 'bicep curl (cable)': '0868', 'bicep curl (barbell)': '0031',
  'chest fly (dumbbell)': '0308', 'chest fly (machine)': '0596', 'butterfly (pec deck)': '0596',
  'incline chest fly (dumbbell)': '0319', 'cable fly crossovers': '1269',
  'rear delt reverse fly (dumbbell)': '0383', 'rear delt reverse fly (machine)': '0602',
  'chest supported reverse fly (dumbbell)': '0383',
  'bench press (smith machine)': '0748', 'overhead press (smith machine)': '0766',
  'hack squat (machine)': '0743', 'iso-lateral row (machine)': '0571',
  'seated cable row - bar grip': '0218', 'reverse grip lat pulldown (cable)': '0673',
  'single arm lateral raise (cable)': '0192', 'plate front raise': '0310',
  'back extension (weighted hyperextension)': '0573',
  'behind the back bicep wrist curl (barbell)': '0104',
  // A face pull is a rope rear-delt row; the dataset has no entry under that name.
  'face pull': '0203',
  // Cardio again: the only candidates in a 29-entry cardio vocabulary.
  'jumping jack': '3220', 'jumping jacks': '3220', 'battle ropes': '0128',
  'stair machine (steps)': '2311', 'stair machine': '2311',
}

let ALIAS_IDX = null

const aliasIndex = () => {
  if (!ALIAS_IDX) {
    ALIAS_IDX = new Map()
    for (const k in ALIAS_EX) ALIAS_IDX.set(wordsOf(k).sort().join(' '), ALIAS_EX[k])
  }
  return ALIAS_IDX
}

/**
 * Find the dataset exercise a foreign name refers to, or null.
 *
 * Curated alias first, then an exact word-bag match, then entries that contain every
 * word of the query — but only when exactly one candidate is that close. Guessing
 * between "barbell bench press" and "dumbbell bench press" would file years of training
 * under the wrong lift, which is worse than leaving it as a custom exercise the user can
 * see and fix.
 */
export function matchExercise(name) {
  const idx = buildIndex()
  const w = wordsOf(name)
  if (!w.length) return null
  // Compared as a sorted bag of words, so "Squat (Barbell)" finds the 'barbell squat'
  // alias — the exporters disagree about whether the equipment leads or trails.
  const sorted = w.slice().sort().join(' ')
  const aliased = aliasIndex().get(sorted)
  if (aliased && EXIDX[aliased]) return aliased
  const exact = idx.exact.get(sorted)
  if (exact) return exact
  const q = new Set(w)
  let best = null, bestExtra = Infinity, ties = 0
  for (const c of idx.all) {
    let ok = true
    for (const word of q) if (!c.set.has(word)) { ok = false; break }
    if (!ok) continue
    const extra = c.n - q.size
    if (extra > 2) continue
    if (extra < bestExtra) { best = c.id; bestExtra = extra; ties = 1 }
    else if (extra === bestExtra) ties++
  }
  return ties === 1 ? best : null
}

/**
 * Exact Hevy English title → catalogue id (from the generated title map).
 * Used when a CSV is detected as Hevy: same deterministic table as the API import,
 * keyed by title because Hevy's CSV has no template id column.
 */
export function matchHevyTitle(name) {
  const id = HEVY_TITLE_MAP[String(name || '').trim().toLowerCase()]
  return id && EXIDX[id] ? id : null
}

// Hevy exports no category column, so every invented exercise fell through to the
// 'upper legs' default and a third of an imported history was attributed to the legs in
// the muscle map. When there is no category, read the body part off the name instead.
// Order is the rule: the first match wins, so the specific word has to come before the broad one.
// A grip is a modifier on a row or a pulldown, never the movement ("Chest Supported T Row Neutral
// Grip" is a back exercise); a wrist or reverse curl is a forearm exercise that happens to say
// "curl"; a leg curl is not an arm curl; and a Romanian or stiff-leg deadlift trains the legs where
// the conventional pull is filed under the back. "grip" alone still reads as forearms — last.
const NAME_BP = [
  [/\b(wrist|forearm|forearms|reverse curl)\b/, 'lower arms'],
  [/\b(leg curl|leg curls|hamstring curl|nordic)\b/, 'upper legs'],
  [/\b(romanian|rdl|stiff leg|stiff legged|straight leg)\b.*\bdeadlifts?\b|\brdl\b/, 'upper legs'],
  [/\b(curl|curls|bicep|biceps|tricep|triceps|skullcrusher|pushdown)\b/, 'upper arms'],
  [/\bchest supported\b/, 'back'],   // where the chest rests, not what it trains
  [/\b(bench|chest|pec|fly|flye|crossover|crossovers|dip)\b/, 'chest'],
  [/\b(row|rows|pulldown|pullup|pull up|chin up|lat|lats|back|deadlift|deadlifts|shrug)\b/, 'back'],
  [/\b(shoulder|delt|delts|overhead|lateral raise|front raise|face pull|press up)\b/, 'shoulders'],
  [/\b(calf|calves)\b/, 'lower legs'],
  [/\b(squat|lunge|leg|glute|hamstring|quad|hip thrust)\b/, 'upper legs'],
  [/\b(ab|abs|core|plank|crunch|sit up|oblique|russian twist)\b/, 'waist'],
  [/\b(run|running|jog|bike|cycling|rope|ropes|jump|jacks|burpee|sprint|treadmill|stair)\b/, 'cardio'],
  [/\bneck\b/, 'neck'],
  [/\bgrip\b/, 'lower arms'],
]

// Hyphens, underscores and slashes read as spaces first: "Stiff-Legged Deadlift" and
// "Chest-Supported Row" are the same names the rules above spell with a space, and the
// matcher (wordsOf) already treats the two spellings as one exercise — the body part has to agree.
export const bpFromName = name => {
  const n = String(name || '').toLowerCase().replace(/[-_/]+/g, ' ').replace(/\s+/g, ' ').trim()
  return (NAME_BP.find(([re]) => re.test(n)) || [])[1] || null
}

// Categories the exporters use -> the dataset's body parts, for exercises we invent.
// Indexed straight from a cell of the file, so it has no prototype: a plain object answers
// "constructor" and "__proto__" with Object's own machinery, and a function or Object.prototype
// would then ride into the store as an exercise's body part.
export const CATEGORY_BP = Object.assign(Object.create(null), {
  chest: 'chest', back: 'back', lats: 'back', shoulders: 'shoulders', delts: 'shoulders',
  legs: 'upper legs', quads: 'upper legs', hamstrings: 'upper legs', glutes: 'upper legs',
  calves: 'lower legs', abs: 'waist', core: 'waist', obliques: 'waist',
  arms: 'upper arms', biceps: 'upper arms', triceps: 'upper arms', forearms: 'lower arms',
  cardio: 'cardio', 'full body': 'upper legs', olympic: 'upper legs', neck: 'neck',
})
