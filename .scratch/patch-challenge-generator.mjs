import { readFileSync, writeFileSync } from 'node:fs'

const file = 'frontend/src/domains/challenges/lib/challenge-day-generator.js'
let text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n')

const oldText = `/**
 * Generates initial day plan for any day from 1 to 30 based on intensity
 */
export function generateChallengeDayPlan(challenge, dayNum = 1, intensity = 'normal') {
  const category = challenge?.category || 'core'
`

const newText = `/**
 * Builds a day from the coach-authored weekly programme. The template repeats across the
 * challenge duration (or maps 1:1 when the coach supplied one entry per day).
 */
function buildCoachProgramDay(challenge, days, dayNum, intensity) {
  const duration = Math.max(1, Number(challenge?.durationDays) || 30)
  const template = days.length === duration
    ? days[Math.min(dayNum, duration) - 1]
    : days[(dayNum - 1) % days.length]

  const quote = template?.note || challenge?.program?.notes || 'برنامه اختصاصی مربی'
  const base = {
    dayNum,
    challengeId: challenge?.id || 'ch_default',
    challengeTitle: challenge?.title || 'چالش ۳۰ روزه',
    categoryLabel: challenge?.categoryLabel || 'چالش ۳۰ روزه تحول بدنی',
    quote,
    intensity,
    dayTitle: template?.title || '',
    dayFocus: template?.targetMuscles || ''
  }

  if (!template || template.rest) {
    return {
      ...base,
      isRestDay: true,
      roundsCount: 1,
      warmupEnabled: false,
      cooldownEnabled: true,
      warmupExercises: [],
      mainExercises: [],
      cooldownExercises: JSON.parse(JSON.stringify(CATALOGUE_COOLDOWNS))
    }
  }

  const multiplier = intensity === 'lighter' ? 0.8 : intensity === 'harder' ? 1.25 : 1
  const mainExercises = (template.exercises || []).map((exercise, index) => ({
    id: \`\${exercise.exId}_coach_d\${dayNum}_\${index}\`,
    exId: exercise.exId,
    name: exercise.name,
    type: exercise.type === 'time' ? 'time' : 'reps',
    difficulty: 'medium',
    difficultyLabel: 'برنامه مربی',
    calories: Math.max(8, Math.round(22 * multiplier)),
    timeSec: exercise.type === 'time'
      ? Math.max(10, Math.round(((Number(exercise.timeSec) || 30) * multiplier) / 5) * 5)
      : undefined,
    reps: exercise.type === 'time'
      ? undefined
      : Math.max(4, Math.round((Number(exercise.reps) || 10) * multiplier))
  }))

  return {
    ...base,
    isRestDay: false,
    roundsCount: Math.max(1, Math.min(6, Number(template.rounds) || 1)),
    warmupEnabled: true,
    cooldownEnabled: true,
    warmupExercises: CATALOGUE_WARMUPS.map(item => ({ ...item })),
    mainExercises,
    cooldownExercises: JSON.parse(JSON.stringify(CATALOGUE_COOLDOWNS))
  }
}

/**
 * Generates initial day plan for any day from 1 to 30 based on intensity
 */
export function generateChallengeDayPlan(challenge, dayNum = 1, intensity = 'normal') {
  const category = challenge?.category || 'core'
  const programDays = Array.isArray(challenge?.program?.days) ? challenge.program.days : []
  if (programDays.length > 0) {
    return buildCoachProgramDay(challenge, programDays, dayNum, intensity)
  }
`

const hits = text.split(oldText).length - 1
if (hits !== 1) throw new Error(`expected 1 hit, got ${hits}`)
text = text.replace(oldText, newText)
writeFileSync(file, text.replace(/\n/g, '\r\n'), 'utf8')
console.log('patched generator')
