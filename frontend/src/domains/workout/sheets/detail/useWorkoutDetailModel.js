import { useMemo } from 'react'
import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { durPart } from '@shared/lib/i18n/format.js'
import { setsDone, sessionSections } from '@domains/workout/lib/history/history.js'
import { exerciseNameFor, getLang, baseLang, t } from '@shared/lib/i18n/i18n.js'
import { glyphOf } from '@app/lib/glyphs.js'
import { loadOfWorkouts, MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'
import { finishCompare } from '@domains/workout/lib/finish-compare.js'
import { evaluateWorkoutQuality } from './workout-detail-quality.js'

/* Everything the detail sheet reads about a workout that is derived rather than typed: the
   exercise name, the per-routine grouping, the header tiles' numbers, the tab labels and the
   summary cards' stats. Pure functions of (w, st), so a split keeps the memo deps as they were. */
export function useWorkoutDetailModel({ w, st }) {
  const nameOf = e => (EXIDX[e.id] ? exerciseNameFor(EXIDX[e.id]) : (e.n || e.id))
  // A combined session's entries carry a `rid`; group them into per-routine sections in merge
  // order, with each section's supersets paired inside it (sessionSections, which "Copy as text"
  // reads the workout through too). A legacy single-routine workout (one routineIds, or no rid
  // anywhere) renders flat.
  const groups = sessionSections(w.entries)
  const grouped = groups.length > 1 || (groups[0] && groups[0].rid && (w.routineIds || []).length > 1)
  const dur = durPart(w.end - w.start)[0]
  const totalSets = setsDone(w)
  const routineObj = st.routines.find(r => (w.routineIds && w.routineIds.includes(r.id)) || r.id === w.routineId)
  const routineGlyph = glyphOf(routineObj?.emoji)
  const isFa = baseLang(getLang()) === 'fa'

  // Tab Options
  const tabOptions = useMemo(() => [
    { value: 'summary', label: isFa ? 'خلاصه' : t('Overview') },
    { value: 'progression', label: isFa ? 'پیشرفت و رکوردها' : t('Progression') },
    { value: 'muscles', label: isFa ? 'نقشه بدنی' : t('Muscles') },
    { value: 'exercises', label: isFa ? 'حرکات' : t('Exercises') },
  ], [isFa])

  // Top muscles for summary preview
  const loadMap = useMemo(() => loadOfWorkouts([w]), [w])
  const topMuscleTags = useMemo(() => {
    return Object.entries(loadMap || {})
      .filter(([, s]) => s > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([slug]) => t(MUSCLE_NAME[slug] || slug))
  }, [loadMap])

  // Progression summary for quick card
  const progRows = useMemo(() => finishCompare(st, w), [st, w])
  const progStats = useMemo(() => {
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
    return { weightUp, repsUp, prs }
  }, [progRows, w.prs])

  // Calculate AI/System Workout Score & Quality
  const qualityEval = useMemo(() => evaluateWorkoutQuality({ w, st, routineObj, isFa }), [w, st, routineObj, isFa])

  return { nameOf, groups, grouped, dur, totalSets, routineGlyph, isFa, tabOptions, topMuscleTags, progStats, qualityEval }
}
