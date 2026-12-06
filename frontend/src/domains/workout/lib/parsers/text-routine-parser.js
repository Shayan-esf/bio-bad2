/**
 * Pure domain parser to convert raw unstructured Persian or English text
 * into structured workout routines.
 */

import { uid } from '@shared/lib/i18n/format.js'
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js'
import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { findExerciseInText } from '@domains/assistant/lib/assistant-exercise-matcher.js'
import { STANDARD_EXERCISES_CATALOG, resolveCanonicalExerciseId } from '../plan-importer.js'

// The importer's rule table answers with an id; a row needs the catalogue entry behind it.
const resolveExerciseName = text => {
  const id = text ? resolveCanonicalExerciseId(text) : null
  return id ? EXIDX[id] || null : null
}

/**
 * Normalizes Persian and Arabic numerals to English digits (0-9).
 */
export function toEnglishDigits(str) {
  if (!str || typeof str !== 'string') return ''
  return str
    .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
}

/**
 * One spelling for the words people actually type: ي/ى for ی, ك for ک, ة/ۀ for ه, and the
 * zero-width non-joiner written as a space, so «سیم‌کش», «سیم کش» and «سيم كش» are one word.
 * The form is for matching only — notes keep the person's own writing.
 */
const LEADING_DECOR_RE = /^[\s•●▪▫▸▹►➤➜➔✓✔✅🔥💪🏋️‍♂️🏋️‍♀️🏋️⚡⭐🔹🔸📌🎯📋🗓️📅👉👈\-–—]+/u

export function normalizeFa(text) {
  return toEnglishDigits(String(text || '').replace(LEADING_DECOR_RE, ''))
    .replace(/[يىئ]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[أإٱآ]/g, 'ا')
    .replace(/[ةۀ]/g, 'ه')
    .replace(/[٫٬]/g, '.')
    .replace(/[\u200b-\u200d\u200e\u200f\u0640]/g, ' ')
    .replace(/[«»"'“”]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * The words of a line with every number and punctuation mark taken out: how a name is matched.
 * Stripping the numbers is what makes «1پرس سینه دستگاه» and «20 .10مین الپتیکال» readable —
 * the list marker, the set count and the item number are all noise in front of the name.
 */
export function nameOnly(text) {
  return normalizeFa(text)
    .replace(/[0-9]+/g, ' ')
    .replace(/[()[\]{}.,،:;*+\-/\\|–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

// "پرس سینه دستگاه + پرس نیمه پایین (4*)12+10" is one line and two lifts. Split only where what
// follows the plus is a name: the "+10" at the end is the second half of the prescription.
function splitSupersetParts(line) {
  const norm = normalizeFa(line)
  if (!/[+＋]/.test(norm)) return [norm]
  const parts = norm.split(/\s*[+＋]\s*(?=[^\d\s])/).filter(Boolean)
  return parts.length > 1 ? parts : [norm]
}

const LADDER_RE = /(?:^|\s)(\d{1,3}\s*-\s*\d{1,3}\s*-\s*\d{1,3}(?:\s*-\s*\d{1,3})?)(?:\s|$)/
const RANGE_RE = /(\d{1,3})\s*[-–—]\s*(\d{1,3})/
const MINUTES_DOTTED_RE = /(\d{1,3})\s*\.\s*\d{1,2}\s*(?:مین(?:یوت)?|دقیقه|\bmin\b)/i
const MINUTES_RE = /(\d{1,3})\s*(?:مین(?:یوت)?|دقیقه|\bmin\b)/i

/**
 * Extracts sets, reps, weight, and rest duration from a line of text.
 *
 * Beyond the plain «۴ ست ۱۰ تایی» it reads what people actually write: «(4*)12» with the
 * bracket and star, «*3» as a bare set count, a pyramid «20-15-12-10», a range «10-12», and the
 * minutes of a cardio line. A single number after a star is a set count, not a rep count.
 */
export function extractSetsRepsWeight(line, defaults = {}) {
  const norm = normalizeFa(line)
  const flat = norm.replace(/[()[\]]/g, ' ')
  const defaultSets = defaults.defaultSets ?? 3
  const defaultReps = defaults.defaultReps ?? 10
  const defaultWeight = defaults.defaultWeight ?? 0
  const defaultRestSec = defaults.defaultRestSec ?? 60

  let sets = defaultSets
  let reps = defaultReps
  let weight = defaultWeight
  let restSec = defaultRestSec
  let out = {}

  // 1. Sets and reps
  const ladder = flat.match(LADDER_RE)
  const multRangeMatch = flat.match(/(\d+)\s*(?:[xX*×/]|در)\s*(\d+)\s*[-–—]\s*(\d+)/)
  const multMatch = !multRangeMatch && flat.match(/(\d+)\s*(?:[xX*×/]|در)\s*(\d+)/)
  const setRangeMatch = norm.match(/(\d+)\s*(?:ست|sets?|راند)\s*(\d+)\s*(?:[-–—]|تا)\s*(\d+)\s*(?:تایی|تکرار|reps?)?/i)
  const setTimeOnlyMatch = norm.match(/(\d+)\s*(?:ست|sets?|راند)\s*(\d+)\s*(?:ثانیه|دقیقه|مین|sec|min)/i)
  const setRepMatch = !setRangeMatch && !setTimeOnlyMatch && norm.match(/(\d+)\s*(?:ست|sets?|راند)\s*(\d+)\s*(?:تایی|تکرار|reps?|تا)?/i)
  const setsOnlyMatch = norm.match(/(\d+)\s*(?:ست|sets?|راند)(?!\s*\d)/i)
  const taMatch = !setRangeMatch && norm.match(/(\d+)\s*(?:تا)\s*(\d+)/)
  const bareSets = flat.match(/(?:^|\s)[*×]\s*(\d{1,2})(?:\s|$)/)
  let hasExplicitReps = false

  if (ladder) {
    // A ladder is its own prescription: every rung is a set.
    const rungs = ladder[1].split(/\s*-\s*/).map(Number)
    sets = rungs.length
    reps = rungs[0]
    hasExplicitReps = true
    out = { ladder: rungs }
  } else if (setRangeMatch) {
    sets = parseInt(setRangeMatch[1], 10)
    const low = parseInt(setRangeMatch[2], 10)
    const high = parseInt(setRangeMatch[3], 10)
    reps = high > low ? high : low
    if (high > low) out = { ...out, repsMin: low }
    hasExplicitReps = true
  } else if (multRangeMatch) {
    sets = parseInt(multRangeMatch[1], 10)
    const low = parseInt(multRangeMatch[2], 10)
    const high = parseInt(multRangeMatch[3], 10)
    reps = high > low ? high : low
    if (high > low) out = { ...out, repsMin: low }
    hasExplicitReps = true
  } else if (setTimeOnlyMatch) {
    sets = parseInt(setTimeOnlyMatch[1], 10)
  } else if (setRepMatch) {
    sets = parseInt(setRepMatch[1], 10)
    reps = parseInt(setRepMatch[2], 10)
    hasExplicitReps = true
  } else if (multMatch) {
    sets = parseInt(multMatch[1], 10)
    reps = parseInt(multMatch[2], 10)
    hasExplicitReps = true
  } else if (taMatch) {
    sets = parseInt(taMatch[1], 10)
    reps = parseInt(taMatch[2], 10)
    hasExplicitReps = true
  } else if (setsOnlyMatch) {
    sets = parseInt(setsOnlyMatch[1], 10)
  } else if (bareSets) {
    sets = parseInt(bareSets[1], 10)
    out = { repsUnknown: true }
  }

  // A range is the bottom and the top of what the person works toward.
  const range = !ladder && !setRangeMatch && !multRangeMatch && flat.match(RANGE_RE)
  if (range && !multMatch?.slice(1).includes(range[1])) {
    const low = parseInt(range[1], 10)
    const high = parseInt(range[2], 10)
    if (low > 0 && high > low) {
      reps = high
      out = { ...out, repsMin: low }
      hasExplicitReps = true
    }
  }

  // 2. Weight
  const weightMatch = norm.match(/(\d+(?:\.\d+)?)\s*(?:کیلو|کیلوگرم|kg|k\b)/i)
    || norm.match(/(?:با\s*)?وزنه\s*(\d+(?:\.\d+)?)/i)
    || norm.match(/(?:با\s*دمبل\s*)(\d+(?:\.\d+)?)(?!\s*(?:ست|تکرار|تایی|[xX*×]))/i)
  if (weightMatch) weight = parseFloat(weightMatch[1])

  // 3. Rest vs Hold duration: a time without "استراحت" and without reps is a hold (e.g. "پلانک ۳ ست ۶۰ ثانیه").
  const explicitRestSec = norm.match(/(?:استراحت|rest)\s*(\d+)\s*(?:ثانیه|sec|s\b)?/i)
    || norm.match(/(\d+)\s*(?:ثانیه|sec|s\b)\s*(?:استراحت|rest)/i)
  const explicitRestMin = norm.match(/(?:استراحت|rest)\s*(\d+)\s*(?:دقیقه|min)/i)
    || norm.match(/(\d+)\s*(?:دقیقه|min)\s*(?:استراحت|rest)/i)
  const anySecMatch = norm.match(/(\d+)\s*(?:ثانیه|sec|s\b)/i)

  if (explicitRestSec) {
    restSec = parseInt(explicitRestSec[1], 10)
  } else if (explicitRestMin) {
    restSec = parseInt(explicitRestMin[1], 10) * 60
  } else if (anySecMatch) {
    const secVal = parseInt(anySecMatch[1], 10)
    if (!hasExplicitReps) {
      out = { ...out, holdSec: secVal }
    } else {
      restSec = secVal
    }
  }

  // 4. Cardio time: «۲۰ مین الپتیکال», and the item-number-first spelling «20 .10مین الپتیکال»
  //    where the duration is written before the list marker.
  const dotted = norm.match(MINUTES_DOTTED_RE)
  const minutes = dotted ? parseInt(dotted[1], 10) : (!explicitRestMin && norm.match(MINUTES_RE) ? parseInt(norm.match(MINUTES_RE)[1], 10) : null)
  if (minutes) out = { ...out, minutes }
  if (/ناتوانی|failure|to failure/i.test(norm)) out = { ...out, failure: true }

  return { sets, reps, weight, restSec, ...out }
}

/**
 * Resolves standard Persian display name for an exercise ID.
 */
export function getExerciseDisplayName(exId) {
  if (!exId) return ''
  const std = STANDARD_EXERCISES_CATALOG.find(c => c.id === exId)
  if (std?.nameFa) return std.nameFa
  const item = EXIDX[exId]
  if (!item) return ''
  // The catalogue stores the English title as `n`; `name` only exists on user-made exercises.
  return exerciseNameFor(item) || item.n || item.name || ''
}

/**
 * Finds the catalogue name this line is probably about, for the lines no rule could name.
 * Scores the words the person wrote against the curated Persian/English names, and returns the
 * closest few so the review can offer them instead of a dead end.
 */
export function suggestClosestExercises(text, limit = 3) {
  const query = nameOnly(text)
  const words = query.split(' ').filter(w => w.length >= 2)
  if (!words.length) return []
  const scored = []
  for (const c of STANDARD_EXERCISES_CATALOG) {
    if (!EXIDX[c.id]) continue
    const hay = normalizeFa(`${c.nameFa || ''} ${c.nameEn || ''}`).toLowerCase()
    let score = 0
    for (const w of words) if (hay.includes(w.toLowerCase())) score++
    if (score) scored.push({ score: score + (query && hay.includes(query) ? 3 : 0), c })
  }
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    // `n` rides along because a name is rendered through the language pack, and that needs the
    // English title too.
    .map(({ c }) => ({ id: c.id, name: c.nameFa || c.nameEn || '', n: c.nameEn || '' }))
}

// A heading that names its day answers in the catalogue's own numbering, 1 = شنبه … 7 = جمعه,
// which is what the plan's schedule reads (`week-schedule.dayOf`). The zero-width non-joiner is a
// space by now, so «سه‌شنبه» and «سه شنبه» reach the same rule.
const WEEKDAY_RULES = [
  { re: /^یک\s*شنبه/, name: 'یکشنبه', index: 2 },
  { re: /^دوشنبه/, name: 'دوشنبه', index: 3 },
  { re: /^سه\s*شنبه/, name: 'سه شنبه', index: 4 },
  { re: /^چهار\s*شنبه/, name: 'چهارشنبه', index: 5 },
  { re: /^پنج\s*شنبه/, name: 'پنجشنبه', index: 6 },
  { re: /^جمعه/, name: 'جمعه', index: 7 },
  { re: /^شنبه/, name: 'شنبه', index: 1 },
]
const ORDINALS = ['اول', 'دوم', 'سوم', 'چهارم', 'پنجم', 'ششم', 'هفتم', 'هشتم', 'نهم', 'دهم']

// A heading is the line that opens a session: «روز اول», «روز دوم: زیربغل», «جلسه ۳», «Day 2»,
// or a bare weekday. It is never a lift line, so a line carrying a set count is never a heading.
function matchSessionHeading(line) {
  const norm = normalizeFa(line)
  if (!norm || /\d+\s*(?:ست|sets?)\s*\d+|\d+\s*[*x×]\s*\d+|\*\s*\d/i.test(norm)) return null

  const named = norm.match(/^(?:روز|جلسه|تمرین|برنامه|هفته|day|session|workout|routine)(?:\s|$|[:.-])/i)
  const ordinal = norm.match(new RegExp(`^(?:${ORDINALS.join('|')})(?:\\s|$|[:.-])`))
  const day = WEEKDAY_RULES.find(w => w.re.test(norm))
  if (!named && !ordinal && !day) return null

  return {
    name: norm.replace(/^[#\s*\-–—]+/, '').trim(),
    weekday: day ? day.index : null,
  }
}

function newSession(name, weekday, sequence) {
  return {
    id: uid(),
    name: name || `جلسه ${sequence}`,
    emoji: 'dumbbell',
    sequence,
    weekday,
    ex: [],
  }
}

function itemOf(line, matched, options) {
  const numbers = extractSetsRepsWeight(line, options)
  const def = EXIDX[matched.id]
  const item = {
    id: matched.id,
    name: getExerciseDisplayName(matched.id) || matched.name || matched.n || '',
    sets: numbers.sets,
    reps: numbers.reps,
    weight: numbers.weight,
    restSec: numbers.restSec,
    note: '',
    confidence: 'low',
    alternatives: [],
  }
  if (numbers.repsMin != null) item.repsMin = numbers.repsMin
  // A hold (e.g. "پلانک ۳ ست ۶۰ ثانیه") or cardio bout (e.g. "۲۰ مین تردمیل") is timed, not reps.
  if (numbers.holdSec) {
    item.mode = 'time'
    item.sec = numbers.holdSec
    delete item.reps
  } else if (def?.bp === 'cardio' && numbers.minutes) {
    item.mode = 'time'
    item.sets = 1
    item.sec = numbers.minutes * 60
    delete item.reps
  }
  if (numbers.ladder) item.note = `هرم ${numbers.ladder.join('-')}`
  if (numbers.failure) item.note = item.note ? `${item.note} · تا ناتوانی` : 'تا ناتوانی'
  return item
}

/**
 * Parses multiline raw text into structured workout routines.
 *
 * The note is read session by session, because a written plan is a week and not a list: every
 * «روز اول / روز دوم / جلسه ۳ / شنبه» line opens a new one, and the lifts after it belong to it.
 * A note with no heading at all is one session.
 */
export function parseTextToRoutine(rawText, options = {}) {
  if (!rawText || typeof rawText !== 'string' || !rawText.trim()) {
    const empty = newSession('', null, 1)
    return {
      routine: empty,
      routines: [empty],
      unmatchedLines: [],
      unmatched: [],
      stats: { total: 0, matched: 0, sessions: 1 },
      error: 'متن تمرین خالی است'
    }
  }

  const rawLines = rawText
    .split(/\r?\n|;/g)
    .map(l => l.trim())
    .filter(Boolean)

  const sessions = []
  const unmatchedLines = []
  const unmatched = []
  let current = null

  const openSession = heading => {
    current = newSession(heading?.name, heading?.weekday ?? null, sessions.length + 1)
    sessions.push(current)
  }

  for (const line of rawLines) {
    const heading = matchSessionHeading(line)
    if (heading) {
      // A heading right before any lift is the first session; one after lifts opens the next.
      openSession(heading)
      continue
    }

    if (!current) openSession(null)

    const parts = splitSupersetParts(line)
    const whole = extractSetsRepsWeight(line, options)
    // A superset writes its reps once, as «12+10»: the halves take them in order.
    const repHallves = parts.length > 1
      ? (normalizeFa(line).match(/(\d{1,3})\s*\+\s*(\d{1,3})(?!\s*\d)/) || []).slice(1).map(Number)
      : []

    const added = []
    const missed = []
    parts.forEach((part, pi) => {
      const matched = resolveExerciseName(nameOnly(part)) || findExerciseInText(nameOnly(part))
      if (!matched) {
        missed.push(part)
        return
      }
      const item = itemOf(part, matched, options)
      // The prescription belongs to the line, so a half that carried none inherits it.
      if (parts.length > 1) {
        item.sets = whole.sets
        item.weight = whole.weight
        item.restSec = whole.restSec
        if (repHallves.length === parts.length) item.reps = repHallves[pi]
      }
      added.push(item)
    })

    // The numbers were read off the line even when its name was not, so a lift chosen for it later
    // starts at what the person wrote rather than at the defaults.
    const prescription = {
      sets: whole.sets,
      reps: whole.reps,
      weight: whole.weight,
      restSec: whole.restSec,
    }
    if (whole.minutes) {
      prescription.mode = 'time'
      prescription.sec = whole.minutes * 60
    }

    // A line with two halves can be read halfway: the half the table knows is kept, the other is not
    // thrown away with the line — it keeps its own row in the unmatched box.
    for (const part of missed) {
      // The person's own line, not the normalized copy, is what the box below shows.
      const text = parts.length > 1 ? part : line
      unmatchedLines.push(text)
      unmatched.push({
        line: text,
        reason: 'not-found',
        sessionIndex: Math.max(0, sessions.length - 1),
        prescription,
        alternatives: suggestClosestExercises(part),
      })
    }
    if (!added.length) continue

    const startAt = current.ex.length
    if (added.length > 1) {
      // Both halves share one group id: two adjacent entries with the same `sg` is how the app
      // already draws a pair, so the workout screen shows them as one unit.
      const sg = `sg-${startAt}-${startAt + 1}`
      added.forEach(e => { e.sg = sg })
      const names = added.map(e => e.name)
      added.forEach((e, i) => {
        const partner = names[i === 0 ? 1 : 0]
        e.note = e.note || (partner ? `سوپرست با ${partner}` : 'سوپرست')
      })
    }
    current.ex.push(...added)
  }

  const cleaned = sessions.length ? sessions : [newSession('', null, 1)]
  const routineName = cleaned.length === 1 && !cleaned[0].name
    ? (cleaned[0].ex.length ? 'روتین هوشمند' : 'روتین جدید')
    : cleaned[0].name
  cleaned[0].name = routineName

  return {
    routine: cleaned[0],
    routines: cleaned,
    unmatchedLines,
    unmatched,
    stats: {
      total: rawLines.length,
      matched: cleaned.reduce((n, s) => n + s.ex.length, 0),
      sessions: cleaned.length,
    }
  }
}
