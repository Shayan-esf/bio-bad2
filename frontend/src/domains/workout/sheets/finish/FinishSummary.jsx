import { useMemo, useRef } from 'react'
import { closeThenNav } from '@app/lib/nav.js'
import { exerciseNameFor, t } from '@shared/lib/i18n/i18n.js'
import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { finishCompare } from '@domains/workout/lib/finish-compare.js'
import { workoutDay } from '@domains/workout/lib/history/history.js'
import { WorkoutMediaSection } from '@domains/media/index.js'
import { WorkoutVisionSummaryCard } from './celebration.jsx'
import { LastAndNext, CardioDone } from './progression-cards.jsx'
import { useFinishSummaryStats } from './finish-summary/useFinishSummaryStats.js'
import { useFinishFeel } from './finish-summary/useFinishFeel.js'
import { FinishHero, FinishTopBar } from './finish-summary/FinishHero.jsx'
import { FinishMetricsGrid } from './finish-summary/FinishMetricsGrid.jsx'
import { FinishFeelCard } from './finish-summary/FinishFeelCard.jsx'
import { FinishPrCard } from './finish-summary/FinishPrCard.jsx'
import { FinishMusclesCard } from './finish-summary/FinishMusclesCard.jsx'
import { FinishExercisesList } from './finish-summary/FinishExercisesList.jsx'
import { FinishInsightsCard } from './finish-summary/FinishInsightsCard.jsx'
import { FinishActions } from './finish-summary/FinishActions.jsx'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { computeWorkoutReportStats } from '../../components/workout-report/workout-report-stats.js'
import WorkoutReportHealth from '../../components/workout-report/WorkoutReportHealth.jsx'
import WorkoutCalorieBurnCard from '../../components/workout-report/WorkoutCalorieBurnCard.jsx'
import { WorkoutMuscleFeedback, WorkoutVolumeComparison } from '../../components/workout-report/WorkoutReportFeedback.jsx'
import { dayNoteOf } from '../../lib/day-notes.js'

// Two regions: the close bar stays put while the sheet body scrolls under it. A close button
// placed inside the scroller (as it was) left the sheet with no visible way out once the user
// scrolled down a long session.
export function FinishSummary({ w, prs, e1prs = [], close }) {
  const scrollRef = useRef(null)
  const onTopBarWheel = e => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop += e.deltaY
    }
  }

  const {
    st,
    isFa,
    doneSets,
    prCount,
    loadMap,
    topMuscles,
  } = useFinishSummaryStats({ w, prs, e1prs })
  const { feel, selectFeel, FEEL_ITEMS } = useFinishFeel({ w, isFa })
  const rows = useMemo(() => finishCompare(st, w), [st, w])
  const comparisons = rows.filter(row => row.last?.length)
  const reportStats = useMemo(() => computeWorkoutReportStats({ w, st, isFa }), [w, st, isFa])

  function analyze() {
    const sets = list => list.map(set => `${set.r}×${set.w}`).join(', ')
    const evidence = comparisons.slice(0, 5).map(row =>
      `${exerciseNameFor(EXIDX[row.id]) || row.id}: ${sets(row.last)} → ${sets(row.today)}`).join('\n')
    const assistantQuestion = isFa
      ? `تمرین ${workoutDay(w)} را مرور کن و حرکت‌های قابل‌مقایسه را با جلسهٔ قبلی مقایسه کن. قالب ردیف‌ها تکرار×وزنه است و واحد وزنه ${st.unit} است.\n${evidence}`
      : `Review my ${workoutDay(w)} workout against my previous comparable sets. Rows use reps×weight in ${st.unit}.\n${evidence}`
    closeThenNav(close, '/assistant', { state: { assistantQuestion } })
  }

  return (
    <div className="workout-finish-modal" role="dialog" aria-modal="true" aria-label={t('Workout complete!')}>
      <FinishTopBar isFa={isFa} close={close} onWheel={onTopBarWheel} />

      <div className="finish-scroll-body" ref={scrollRef}>
        <FinishHero
          isFa={isFa}
          w={w}
          prCount={prCount}
          routineGlyph={reportStats.routineGlyph}
          scoreFormatted={reportStats.scoreFormatted}
        />
        <FinishMetricsGrid isFa={isFa} w={w} unit={st.unit} doneSets={doneSets} />
        <WorkoutCalorieBurnCard workout={w} st={st} isFa={isFa} />
        <FinishInsightsCard
          isFa={isFa}
          done={reportStats.done}
          planned={reportStats.planned}
          hasRoutine={reportStats.hasRoutine}
          weightUp={reportStats.weightUp}
          repsUp={reportStats.repsUp}
          topMuscles={topMuscles}
        />
        <FinishPrCard isFa={isFa} prs={prs} e1prs={e1prs} prCount={prCount} st={st} />
        <WorkoutVolumeComparison w={w} st={st} isFa={isFa} />
        <WorkoutReportHealth workout={w} isFa={isFa} energy={dayNoteOf(st, workoutDay(w))?.energy} />
        <FinishExercisesList isFa={isFa} w={w} prs={prs} st={st} />
        <CardioDone st={st} w={w} />
        <LastAndNext st={st} rows={rows} onAnalyze={analyze} />
        <FinishMusclesCard loadMap={loadMap} topMuscles={topMuscles} st={st} />
        <WorkoutVisionSummaryCard w={w} isFa={isFa} />
        <FinishFeelCard isFa={isFa} FEEL_ITEMS={FEEL_ITEMS} feel={feel} selectFeel={selectFeel} />
        <WorkoutMuscleFeedback workout={w} loadMap={loadMap} isFa={isFa} />
        <WorkoutMediaSection w={w} hint recap />
        {w.id != null && (
          <button
            type="button"
            className="workout-recap-card finish-full-report-card"
            onClick={() => closeThenNav(close, '/workout/report/' + encodeURIComponent(w.id))}
          >
            <CardIcon name="chartLine" tone="blue" size="sm" />
            <span className="finish-full-report-copy">
              <strong>{isFa ? 'گزارش کامل تمرین' : 'Full workout report'}</strong>
              <small>{isFa ? 'نمودار پیشرفت، نقشه عضلات و جزئیات بیشتر' : 'Progression charts, muscle map & more details'}</small>
            </span>
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} className="finish-full-report-arrow" aria-hidden="true" />
          </button>
        )}
      </div>
      <FinishActions close={close} w={w} isFa={isFa} />
    </div>
  )
}
