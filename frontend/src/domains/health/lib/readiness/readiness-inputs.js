// What the user (or a health source) says about a day.
//
// The four answer tables the readiness form is built from, and readinessOf() — the merge of a
// day's own readiness record with the day note that predates it. Scores and tones live with the
// labels here, so a pillar can grade an answer without knowing anything about the store.

import { dayNoteOf } from '../../../workout/lib/day-notes.js'
import { todayISO } from '@shared/lib/i18n/format.js'

/**
 * Stress levels (1 to 5)
 */
export const STRESS_LEVELS = [
  { val: 1, key: 'very_low', labelFa: 'خیلی آرام و ریلکس', enLabel: 'Very Low', score: 100, tone: '#10B981', icon: 'sparkles' },
  { val: 2, key: 'low', labelFa: 'آرام و کنترل‌شده', enLabel: 'Low', score: 90, tone: '#0284C7', icon: 'check' },
  { val: 3, key: 'moderate', labelFa: 'استرس متوسط / روزمره', enLabel: 'Moderate', score: 72, tone: '#F59E0B', icon: 'cloud' },
  { val: 4, key: 'high', labelFa: 'پرفشار و خسته‌کننده', enLabel: 'High', score: 48, tone: '#F97316', icon: 'flame' },
  { val: 5, key: 'extreme', labelFa: 'استرس شدید و فرساینده', enLabel: 'Extreme', score: 25, tone: '#EF4444', icon: 'warning' },
]

/**
 * Mood ratings (1 to 5)
 */
export const MOOD_LEVELS = [
  { val: 5, key: 'pumped', labelFa: 'باانگیزه و مشتاق', enLabel: 'Motivated', score: 100, icon: 'bolt' },
  { val: 4, key: 'good', labelFa: 'خوب و مثبت', enLabel: 'Good', score: 88, icon: 'check' },
  { val: 3, key: 'neutral', labelFa: 'عادی و بی‌تفاوت', enLabel: 'Neutral', score: 70, icon: 'sparkles' },
  { val: 2, key: 'unmotivated', labelFa: 'بی‌حوصله', enLabel: 'Low', score: 50, icon: 'cloud' },
  { val: 1, key: 'frustrated', labelFa: 'کلافه و خسته', enLabel: 'Frustrated', score: 30, icon: 'warning' },
]

/**
 * Soreness / DOMS options
 */
export const SORENESS_LEVELS = [
  { id: 'none', labelFa: 'بدون کوفتگی خاص', enLabel: 'None', score: 100, tone: '#10B981' },
  { id: 'mild', labelFa: 'کوفتگی خفیف و لذت‌بخش', enLabel: 'Mild', score: 85, tone: '#0284C7' },
  { id: 'moderate', labelFa: 'کوفتگی متوسط عضلات', enLabel: 'Moderate', score: 65, tone: '#F59E0B' },
  { id: 'severe', labelFa: 'درد و کوفتگی شدید (افت دامنه حرکتی)', enLabel: 'Severe', score: 40, tone: '#EF4444' },
]

/**
 * Energy levels (1 to 5)
 */
export const ENERGY_RATINGS = [
  { val: 5, labelFa: 'عالی و سرشار از انرژی', enLabel: 'High Energy', score: 100, tone: '#10B981' },
  { val: 4, labelFa: 'باانرژی و متمرکز', enLabel: 'Energized & Focused', score: 88, tone: '#0284C7' },
  { val: 3, labelFa: 'انرژی متوسط', enLabel: 'Moderate Energy', score: 70, tone: '#0EA5E9' },
  { val: 2, labelFa: 'کم‌انرژی و خسته', enLabel: 'Low Energy', score: 50, tone: '#F59E0B' },
  { val: 1, labelFa: 'بی‌رمق و فرسوده', enLabel: 'Exhausted', score: 25, tone: '#EF4444' },
]

/**
 * Read readiness subjective entry for a given day
 */
export function readinessOf(S, iso = todayISO()) {
  const custom = S?.readiness?.[iso] || {}
  const note = dayNoteOf(S, iso)

  // Merge readiness-specific fields with any pre-existing dayNotes
  const stress = Number.isInteger(custom.stress) && custom.stress >= 1 && custom.stress <= 5
    ? custom.stress
    : (note?.contextTags?.includes('high_stress') ? 4 : (custom.stress || 2))

  const mood = Number.isInteger(custom.mood) && custom.mood >= 1 && custom.mood <= 5
    ? custom.mood
    : (Number.isInteger(note?.mood) ? note.mood : (custom.mood || 4))

  const energy = Number.isInteger(custom.energy) && custom.energy >= 1 && custom.energy <= 5
    ? custom.energy
    : (Number.isInteger(note?.energy) ? note.energy : (custom.energy || 4))

  const soreness = custom.soreness || note?.sorenessLevel || (note?.soreness?.length > 0 ? 'moderate' : 'none')

  const hrvRmssd = Number(custom.hrvRmssd) || Number(custom.hrv) || null
  const restingHeartRate = Number(custom.restingHeartRate) || Number(custom.rhr) || null
  const source = custom.source || (hrvRmssd || restingHeartRate ? 'health_connect' : 'manual')

  const recorded = Boolean(custom.loggedFields?.length || custom.stress != null || custom.mood != null || custom.energy != null || custom.soreness != null || note?.energy || note?.mood || note?.sorenessLevel || note?.soreness?.length || note?.contextTags?.includes('high_stress'))

  return {
    stress,
    mood,
    energy,
    soreness,
    hrvRmssd,
    restingHeartRate,
    source,
    recorded,
    _ts: custom._ts || null,
  }
}
