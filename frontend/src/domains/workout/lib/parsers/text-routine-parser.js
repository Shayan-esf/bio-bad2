/**
 * Pure domain parser to convert raw unstructured Persian or English text
 * into structured workout routines.
 */

import { uid } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { EXIDX, CATALOGUE } from '@domains/exercises/lib/exercises.js'
import { findExerciseInText, EXERCISE_KEYWORD_MAP } from '@domains/assistant/lib/assistant-exercise-matcher.js'
import { STANDARD_EXERCISES_CATALOG } from '../plan-importer.js'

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
 * Extracts sets, reps, weight, and rest duration from a line of text.
 */
export function extractSetsRepsWeight(line, defaults = {}) {
  const norm = toEnglishDigits(line || '')
  const defaultSets = defaults.defaultSets ?? 3
  const defaultReps = defaults.defaultReps ?? 10
  const defaultWeight = defaults.defaultWeight ?? 0
  const defaultRestSec = defaults.defaultRestSec ?? 60

  let sets = defaultSets
  let reps = defaultReps
  let weight = defaultWeight
  let restSec = defaultRestSec

  // 1. Sets and Reps patterns
  // Pattern A: "4 ست 10 تایی" or "4 ست 10 تکرار" or "4 sets 10 reps"
  const setRepMatch = norm.match(/(\d+)\s*(?:ست|sets?)\s*(\d+)\s*(?:تایی|تکرار|reps?|تا)?/i)
  if (setRepMatch) {
    sets = parseInt(setRepMatch[1], 10)
    reps = parseInt(setRepMatch[2], 10)
  } else {
    // Pattern B: "4x10" or "4*10" or "4×10"
    const multMatch = norm.match(/(\d+)\s*(?:[xX*×])\s*(\d+)/)
    if (multMatch) {
      sets = parseInt(multMatch[1], 10)
      reps = parseInt(multMatch[2], 10)
    } else {
      // Pattern C: "3 تا 15"
      const taMatch = norm.match(/(\d+)\s*(?:تا)\s*(\d+)/)
      if (taMatch) {
        sets = parseInt(taMatch[1], 10)
        reps = parseInt(taMatch[2], 10)
      }
    }
  }

  // 2. Weight patterns
  // e.g. "با دمبل 20 کیلو" or "با وزنه 50 کیلو" or "60 کیلو" or "80kg" or "با دمبل 15"
  const weightMatch = norm.match(/(\d+(?:\.\d+)?)\s*(?:کیلو|کیلوگرم|kg|k\b)/i)
    || norm.match(/(?:با\s*وزنه\s*)(\d+(?:\.\d+)?)/i)
    || norm.match(/(?:با\s*دمبل\s*)(\d+(?:\.\d+)?)(?!\s*(?:ست|تکرار|تایی|[xX*×]))/i)
  if (weightMatch) {
    weight = parseFloat(weightMatch[1])
  }

  // 3. Rest patterns
  // e.g. "استراحت 90 ثانیه" or "60s rest" or "1 دقیقه استراحت"
  const restSecMatch = norm.match(/(?:استراحت\s*)?(\d+)\s*(?:ثانیه|sec|s\b)/i)
  if (restSecMatch) {
    restSec = parseInt(restSecMatch[1], 10)
  } else {
    const restMinMatch = norm.match(/(?:استراحت\s*)?(\d+)\s*(?:دقیقه|min)/i)
    if (restMinMatch) {
      restSec = parseInt(restMinMatch[1], 10) * 60
    }
  }

  return { sets, reps, weight, restSec }
}

/**
 * Resolves standard Persian display name for an exercise ID.
 */
export function getExerciseDisplayName(exId) {
  if (!exId) return ''
  const std = STANDARD_EXERCISES_CATALOG.find(c => c.id === exId)
  if (std?.nameFa) return std.nameFa
  const item = EXIDX[exId]
  if (item) return t(item.name) || item.name
  return ''
}

/**
 * Parses multiline raw text into a structured workout routine.
 */
export function parseTextToRoutine(rawText, options = {}) {
  if (!rawText || typeof rawText !== 'string' || !rawText.trim()) {
    return {
      routine: {
        id: uid(),
        name: 'روتین جدید',
        emoji: 'dumbbell',
        ex: []
      },
      unmatchedLines: [],
      stats: { total: 0, matched: 0 },
      error: 'متن تمرین خالی است'
    }
  }

  const rawLines = rawText
    .split(/\r?\n|;/g)
    .map(l => l.trim())
    .filter(Boolean)

  const parsedExercises = []
  const unmatchedLines = []
  let detectedTitle = ''

  for (const line of rawLines) {
    // Check if line looks like a title (e.g. "روز ۱: سینه و بازو" or "جلسه اول")
    if (/^(?:روز|جلسه|تمرین|day|session|routine)\s*[:\-\d]/i.test(line) && !line.match(/\d+\s*(?:ست|x|\*)/i)) {
      if (!detectedTitle) {
        detectedTitle = line.replace(/^[#\s*\-]+/, '').trim()
        continue
      }
    }

    // Try finding exercise
    const matchedEx = findExerciseInText(line)

    if (matchedEx) {
      const { sets, reps, weight, restSec } = extractSetsRepsWeight(line, options)
      const exName = getExerciseDisplayName(matchedEx.id) || matchedEx.name || 'حرکت ورزشی'

      parsedExercises.push({
        id: matchedEx.id,
        name: exName,
        sets,
        reps,
        weight,
        restSec,
        note: ''
      })
    } else {
      unmatchedLines.push(line)
    }
  }

  const routineName = detectedTitle || (parsedExercises.length > 0 ? 'روتین هوشمند' : 'روتین جدید')

  return {
    routine: {
      id: uid(),
      name: routineName,
      emoji: 'dumbbell',
      ex: parsedExercises
    },
    unmatchedLines,
    stats: {
      total: rawLines.length,
      matched: parsedExercises.length
    }
  }
}
