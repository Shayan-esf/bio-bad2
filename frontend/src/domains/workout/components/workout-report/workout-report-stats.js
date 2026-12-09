import { setsDone, sessionSections, workoutVolume } from '@domains/workout/lib/history/history.js'
import { durPart } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { glyphOf } from '@app/lib/glyphs.js'
import { loadOfWorkouts, MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { isWarmupRow } from '@domains/workout/lib/workout-model.js'
import { finishCompare } from '@domains/workout/lib/finish-compare.js'

/* All the read-only numbers the report page shows, computed the way the page always did:
   plainly, on every render (no memo, no store writes). Split out so the entry stops being a
   400-line derivation followed by 350 lines of JSX. */
export function computeWorkoutReportStats({ w, st, isFa }) {
  const dur = durPart(w.end - w.start)[0]
  const totalSets = setsDone(w)
  const routineObj = st.routines?.find(r => (w.routineIds && w.routineIds.includes(r.id)) || r.id === w.routineId)
  const routineGlyph = glyphOf(routineObj?.emoji)

  const tabOptions = [
    { value: 'summary', label: isFa ? 'خلاصه' : t('Overview') },
    { value: 'progression', label: isFa ? 'پیشرفت و رکوردها' : t('Progression') },
    { value: 'muscles', label: isFa ? 'نقشه بدنی' : t('Muscles') },
    { value: 'exercises', label: isFa ? 'حرکات' : t('Exercises') }
  ]

  // Top muscles for summary preview
  const loadMap = loadOfWorkouts([w])
  const topMuscleTags = Object.entries(loadMap || {})
    .filter(([, s]) => s > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([slug]) => t(MUSCLE_NAME[slug] || slug))

  // Progression summary for quick card
  const progRows = finishCompare(st, w)
  let weightUp = 0, repsUp = 0, prs = (w.prs || []).length
  progRows.forEach(row => {
    if (!row.last || !row.last.length) return
    const todayTopW = row.today.reduce((m, s) => Math.max(m, s.w || 0), 0)
    const lastTopW = row.last.reduce((m, s) => Math.max(m, s.w || 0), 0)
    const todayTotalReps = row.today.reduce((sum, s) => sum + (s.r || 0), 0)
    const lastTotalReps = row.last.reduce((sum, s) => sum + (s.r || 0), 0)
    if (todayTopW > lastTopW + 0.01) weightUp++
    else if (todayTotalReps > lastTotalReps) repsUp++
  })

  // Calculate AI/System Workout Score & Quality
  const debrief = (st.coach?.log || []).find(e =>
    e.kind === 'debrief' &&
    (e.workout?.id === w.id || e.proposalId === w.id || (e.workout && e.workout.d === w.d && e.workout.name === w.name))
  )

  const entries = (w.entries || []).map(en => ({ ...en, sets: en.sets || [] }))
  const done = entries.reduce((n, en) => n + en.sets.filter(s => s.done && !isWarmupRow(s)).length, 0)
  let planned = 0
  if (routineObj && Array.isArray(routineObj.ex)) {
    planned = routineObj.ex.reduce((n, e) => n + (e.sets?.length || 3), 0)
  } else {
    planned = entries.reduce((n, en) => n + en.sets.filter(s => !isWarmupRow(s)).length, 0)
  }

  const prCount = (w.prs || []).length
  const vol = Math.round(Number.isFinite(w.vol) ? w.vol : workoutVolume(w))
  const minutes = w.end && w.start && w.end > w.start ? Math.round((w.end - w.start) / 60000) : null
  const complete = planned > 0 ? done >= planned : done >= 6

  let scoreNum = debrief && Number.isFinite(debrief.score) ? debrief.score : null
  if (scoreNum == null) {
    let raw = 7.0
    if (complete) raw += 1.2
    else if (planned > 0 && done > 0) raw += (done / planned) * 0.8
    if (prCount > 0) raw += Math.min(1.5, prCount * 0.5)
    if (vol > 3000) raw += 0.4
    if (minutes && minutes >= 35 && minutes <= 75) raw += 0.4
    scoreNum = Math.min(10.0, Math.max(5.0, Number(raw.toFixed(1))))
  }

  const formattedScore = scoreNum.toFixed(1).replace('.0', '')
  const scoreFormatted = isFa ? toPersianDigits(formattedScore) : formattedScore

  // Groups for exercises
  const groups = sessionSections(w.entries)
  const grouped = groups.length > 1 || (groups[0] && groups[0].rid && (w.routineIds || []).length > 1)

  return { dur, loadMap, totalSets, routineObj, routineGlyph, tabOptions, topMuscleTags, weightUp, repsUp, prs, scoreFormatted, groups, grouped, done, planned, hasRoutine: Boolean(routineObj) }
}
