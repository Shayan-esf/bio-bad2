// A note on a day you did not train (#261): "Sick", "Travelling", a line of your own. A day that
// carries one is excused: the missed-day nudge (lib/app/nudge.js, and its server copy api/nudge.js)
// and the workout-day reminder leave it alone, and the calendar, the heatmap and the week strip
// show it instead of an empty planned day.
//
// Stored per day, the way a plate-loading choice is (lib/workout/plates.js):
//
//   S.dayNotes = { '2026-10-08': { tag: 'sick', text: 'Flu, back Monday', _ts }, … }
//
// Each day is one entry with the time it was last written, so two devices that each noted a
// different day keep both, and the same day keeps the later note (lib/sync/sync-merge.js
// mergeStampedMap). Taking a note away is a stamped empty entry (`{ _ts }`), not a deleted key:
// a delete would come straight back from the other device's copy on the next sync.
//
// Only today and the days before can take a note. A note on a future day reads as permission to
// skip it, and the issue asked for nothing that nudges towards procrastination.
import { NOTE_MAX } from './history/history.js'
import { todayISO } from '@shared/lib/i18n/format.js'

/** The quick picks, in the order the sheet shows them. Labels are English source strings. */
export const DAY_NOTE_TAGS = ['sick', 'travel', 'rest', 'injured']
export const DAY_NOTE_LABEL = { sick: 'Sick', travel: 'Travelling', rest: 'Rest day', injured: 'Injured' }
// Icons the set already has (shared/ui/Icon.jsx): under the weather, away, asleep, ouch.
export const DAY_NOTE_ICON = { sick: 'cloud', travel: 'globe', rest: 'batteryCharging', injured: 'warning' }

/** Energy levels for daily subjective biofeedback (1 to 5) */
export const ENERGY_LEVELS = [
  { val: 5, key: 'peak', label: 'عالی و پرانرژی', enLabel: 'Peak Energy', tone: 'emerald', icon: 'bolt' },
  { val: 4, key: 'high', label: 'باانرژی', enLabel: 'High', tone: 'mint', icon: 'flame' },
  { val: 3, key: 'normal', label: 'معمولی و متعادل', enLabel: 'Moderate', tone: 'blue', icon: 'sparkles' },
  { val: 2, key: 'tired', label: 'خسته', enLabel: 'Tired', tone: 'peach', icon: 'cloud' },
  { val: 1, key: 'drained', label: 'بی‌رمق و فرسوده', enLabel: 'Drained', tone: 'pink', icon: 'warning' },
]

/** Perceived workout quality & session difficulty */
export const WORKOUT_QUALITY_OPTIONS = [
  { id: 'excellent', label: 'فراتر از انتظار و پرقدرت', enLabel: 'Peak / Excellent', icon: 'dumbbell', tone: 'emerald' },
  { id: 'good', label: 'خوب و با تمرکز بالا', enLabel: 'Solid / Focused', icon: 'check', tone: 'blue' },
  { id: 'normal', label: 'معمولی و استاندارد', enLabel: 'Standard', icon: 'sparkles', tone: 'indigo' },
  { id: 'heavy', label: 'سنگین و پرفشار', enLabel: 'Tough / Heavy', icon: 'flame', tone: 'peach' },
  { id: 'pain_limited', label: 'افت توان یا احساس درد', enLabel: 'Pain / Limited', icon: 'warning', tone: 'pink' },
  { id: 'rest_day', label: 'استراحت و ریکاوری', enLabel: 'Rest & Recovery', icon: 'batteryCharging', tone: 'slate' },
]

/** Common muscle and joint soreness regions */
export const SORENESS_REGIONS = [
  { id: 'none', label: 'بدون کوفتگی خاص', enLabel: 'No soreness' },
  { id: 'neck', label: 'گردن', enLabel: 'Neck' },
  { id: 'shoulder', label: 'شانه', enLabel: 'Shoulders' },
  { id: 'chest', label: 'سینه', enLabel: 'Chest' },
  { id: 'back', label: 'کمر و ستون فقرات', enLabel: 'Lower / Mid Back' },
  { id: 'arms', label: 'بازو و دست', enLabel: 'Arms' },
  { id: 'legs', label: 'پا و همسترینگ', enLabel: 'Legs' },
  { id: 'knees', label: 'زانو', enLabel: 'Knees' },
  { id: 'wrists', label: 'مچ دست', enLabel: 'Wrists' },
]

/** Lifestyle and recovery context tags */
export const CONTEXT_TAGS = [
  { id: 'good_sleep', label: 'خواب باکیفیت', enLabel: 'Deep sleep', icon: 'moon' },
  { id: 'bad_sleep', label: 'کم‌خوابی', enLabel: 'Poor sleep', icon: 'cloud' },
  { id: 'good_food', label: 'تغذیه مناسب', enLabel: 'Well fueled', icon: 'check' },
  { id: 'high_stress', label: 'استرس کاری / روحی', enLabel: 'High stress', icon: 'warning' },
  { id: 'caffeine', label: 'کافئین / مکمل', enLabel: 'Pre-workout / Caffeine', icon: 'bolt' },
]

const isMap = v => !!v && typeof v === 'object' && !Array.isArray(v)
const ISO = /^\d{4}-\d{2}-\d{2}$/

/** A stored entry read back: clean structured object with the junk left out, or null for none or a cleared one. */
export function readDayNote(entry) {
  if (!isMap(entry)) return null
  const tag = DAY_NOTE_TAGS.includes(entry.tag) ? entry.tag : null
  const text = typeof entry.text === 'string' ? entry.text.trim().slice(0, NOTE_MAX) : ''
  const energy = Number.isInteger(entry.energy) && entry.energy >= 1 && entry.energy <= 5 ? entry.energy : null
  const mood = Number.isInteger(entry.mood) && entry.mood >= 1 && entry.mood <= 5 ? entry.mood : null
  const quality = typeof entry.quality === 'string' && entry.quality.trim() ? entry.quality.trim() : null
  const soreness = Array.isArray(entry.soreness) ? entry.soreness.filter(s => typeof s === 'string' && s.trim()) : []
  const sorenessLevel = typeof entry.sorenessLevel === 'string' ? entry.sorenessLevel : null
  const contextTags = Array.isArray(entry.contextTags) ? entry.contextTags.filter(c => typeof c === 'string' && c.trim()) : []

  const hasContent = Boolean(
    tag ||
    text ||
    energy != null ||
    mood != null ||
    quality != null ||
    soreness.length > 0 ||
    contextTags.length > 0
  )

  if (!hasContent) return null

  return {
    tag,
    text,
    ...(energy != null ? { energy } : {}),
    ...(mood != null ? { mood } : {}),
    ...(quality != null ? { quality } : {}),
    ...(soreness.length > 0 ? { soreness } : {}),
    ...(sorenessLevel ? { sorenessLevel } : {}),
    ...(contextTags.length > 0 ? { contextTags } : {}),
  }
}

/** The note on `iso`, or null. */
export const dayNoteOf = (S, iso) => readDayNote(isMap(S?.dayNotes) ? S.dayNotes[iso] : null)

/** Whether `iso` is excused: it carries a note. The nudge and the reminder skip such a day. */
export const excusedOn = (S, iso) => dayNoteOf(S, iso) != null

/** Whether `iso` can take a note at all: a real date, today or earlier. */
export const canNoteDay = (iso, today = todayISO()) => ISO.test(String(iso || '')) && iso <= today

/**
 * S.dayNotes with `iso` set to `note`, stamped `now`. An empty note is written as a cleared entry,
 * so the removal syncs (see the top of this file).
 */
export function withDayNote(map, iso, note, now = Date.now()) {
  const clean = readDayNote(note)
  const entry = clean ? { ...clean, _ts: now } : { _ts: now }
  return { ...(isMap(map) ? map : {}), [iso]: entry }
}

/** The label a note reads as in a list or a tooltip: its quick pick, its text, or both. */
export function dayNoteLine(note, tr = s => s) {
  if (!note) return ''
  const label = note.tag ? tr(DAY_NOTE_LABEL[note.tag]) : ''
  return label && note.text ? `${label} · ${note.text}` : label || note.text
}

/**
 * Categorize subjective biofeedback of a note for visual color-coding in calendar, week-strip and cards
 */
export function getDayBiofeedbackTone(note) {
  if (!note) return null

  // 1. Injury or severe pain / limited
  const hasSoreness = Array.isArray(note.soreness) && note.soreness.length > 0 && !note.soreness.includes('none')
  if (note.tag === 'injured' || note.quality === 'pain_limited' || (hasSoreness && note.sorenessLevel === 'severe')) {
    return {
      type: 'injured',
      tone: 'pink',
      color: '#f43f5e',
      border: 'border-rose-500/40',
      bg: 'bg-rose-500/15',
      badgeBg: 'bg-rose-500 text-white',
      dot: 'bg-rose-500',
      label: 'آسیب یا درد شدید',
      enLabel: 'Injured / Severe',
      icon: 'warning',
    }
  }

  // 2. Rest day
  if (note.tag === 'rest' || note.quality === 'rest_day') {
    return {
      type: 'rest',
      tone: 'slate',
      color: '#64748b',
      border: 'border-slate-500/40',
      bg: 'bg-slate-500/15',
      badgeBg: 'bg-slate-600 text-white',
      dot: 'bg-slate-500',
      label: 'روز استراحت',
      enLabel: 'Rest Day',
      icon: 'batteryCharging',
    }
  }

  // 3. Energy rating (1 to 5)
  if (note.energy != null) {
    if (note.energy >= 5) {
      return {
        type: 'peak',
        tone: 'emerald',
        color: '#10b981',
        border: 'border-emerald-500/40',
        bg: 'bg-emerald-500/15',
        badgeBg: 'bg-emerald-500 text-white',
        dot: 'bg-emerald-500',
        label: 'عالی و پرانرژی',
        enLabel: 'Peak Energy',
        icon: 'bolt',
      }
    }
    if (note.energy === 4) {
      return {
        type: 'high',
        tone: 'mint',
        color: '#14b8a6',
        border: 'border-teal-500/40',
        bg: 'bg-teal-500/15',
        badgeBg: 'bg-teal-500 text-white',
        dot: 'bg-teal-500',
        label: 'باانرژی',
        enLabel: 'High Energy',
        icon: 'flame',
      }
    }
    if (note.energy === 3) {
      return {
        type: 'normal',
        tone: 'blue',
        color: '#3b82f6',
        border: 'border-blue-500/40',
        bg: 'bg-blue-500/15',
        badgeBg: 'bg-blue-500 text-white',
        dot: 'bg-blue-500',
        label: 'معمولی و متعادل',
        enLabel: 'Moderate',
        icon: 'sparkles',
      }
    }
    if (note.energy === 2) {
      return {
        type: 'tired',
        tone: 'peach',
        color: '#f59e0b',
        border: 'border-amber-500/40',
        bg: 'bg-amber-500/15',
        badgeBg: 'bg-amber-500 text-white',
        dot: 'bg-amber-500',
        label: 'خسته',
        enLabel: 'Tired',
        icon: 'cloud',
      }
    }
    if (note.energy <= 1) {
      return {
        type: 'drained',
        tone: 'pink',
        color: '#f43f5e',
        border: 'border-rose-500/40',
        bg: 'bg-rose-500/15',
        badgeBg: 'bg-rose-500 text-white',
        dot: 'bg-rose-500',
        label: 'بی‌رمق و فرسوده',
        enLabel: 'Drained',
        icon: 'warning',
      }
    }
  }

  // 4. Workout quality fallback
  if (note.quality === 'excellent') {
    return {
      type: 'peak',
      tone: 'emerald',
      color: '#10b981',
      border: 'border-emerald-500/40',
      bg: 'bg-emerald-500/15',
      badgeBg: 'bg-emerald-500 text-white',
      dot: 'bg-emerald-500',
      label: 'فراتر از انتظار',
      enLabel: 'Peak / Excellent',
      icon: 'dumbbell',
    }
  }
  if (note.quality === 'good') {
    return {
      type: 'high',
      tone: 'mint',
      color: '#14b8a6',
      border: 'border-teal-500/40',
      bg: 'bg-teal-500/15',
      badgeBg: 'bg-teal-500 text-white',
      dot: 'bg-teal-500',
      label: 'خوب و با تمرکز',
      enLabel: 'Solid / Good',
      icon: 'check',
    }
  }
  if (note.quality === 'heavy') {
    return {
      type: 'tired',
      tone: 'peach',
      color: '#f59e0b',
      border: 'border-amber-500/40',
      bg: 'bg-amber-500/15',
      badgeBg: 'bg-amber-500 text-white',
      dot: 'bg-amber-500',
      label: 'سنگین و پرفشار',
      enLabel: 'Heavy Session',
      icon: 'flame',
    }
  }

  // 5. Active soreness (moderate/mild)
  if (hasSoreness) {
    return {
      type: 'soreness',
      tone: 'peach',
      color: '#f97316',
      border: 'border-orange-500/40',
      bg: 'bg-orange-500/15',
      badgeBg: 'bg-orange-500 text-white',
      dot: 'bg-orange-500',
      label: 'کوفتگی عضلانی',
      enLabel: 'Muscle Soreness',
      icon: 'warning',
    }
  }

  // 6. Generic tags
  if (note.tag === 'sick') {
    return {
      type: 'sick',
      tone: 'peach',
      color: '#f59e0b',
      border: 'border-amber-500/40',
      bg: 'bg-amber-500/15',
      badgeBg: 'bg-amber-500 text-white',
      dot: 'bg-amber-500',
      label: 'بیماری',
      enLabel: 'Sick',
      icon: 'cloud',
    }
  }
  if (note.tag === 'travel') {
    return {
      type: 'travel',
      tone: 'blue',
      color: '#3b82f6',
      border: 'border-blue-500/40',
      bg: 'bg-blue-500/15',
      badgeBg: 'bg-blue-500 text-white',
      dot: 'bg-blue-500',
      label: 'سفر',
      enLabel: 'Travelling',
      icon: 'globe',
    }
  }

  // 7. Generic note
  return {
    type: 'note',
    tone: 'purple',
    color: '#8b5cf6',
    border: 'border-purple-500/40',
    bg: 'bg-purple-500/15',
    badgeBg: 'bg-purple-500 text-white',
    dot: 'bg-purple-500',
    label: 'یادداشت روز',
    enLabel: 'Day Note',
    icon: 'note',
  }
}
