import { useRef } from 'react'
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
import { FinishActions } from './finish-summary/FinishActions.jsx'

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
    durationStr,
    doneSets,
    workSets,
    warmupSets,
    volStr,
    prCount,
    hasCardioOnly,
    hasBodyweightOnly,
    isMobility,
    loadMap,
    topMuscles,
  } = useFinishSummaryStats({ w, prs, e1prs })
  const { feel, selectFeel, FEEL_ITEMS } = useFinishFeel({ w, isFa })
  const comparisons = finishCompare(st, w).filter(row => row.last?.length)
  const comparable = comparisons.find(row => row.today.length === row.last.length
    && row.today.every((set, index) => set.w === row.last[index].w))
  const repChange = comparable?.today.reduce((delta, set, index) => delta + set.r - comparable.last[index].r, 0)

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
      <FinishTopBar close={close} onWheel={onTopBarWheel} />

      <div className="finish-scroll-body" ref={scrollRef}>
        <FinishHero
          isFa={isFa}
          w={w}
          prCount={prCount}
          doneSets={doneSets}
          durationStr={durationStr}
        />
        <FinishMetricsGrid
          isFa={isFa}
          durationStr={durationStr}
          volStr={volStr}
          doneSets={doneSets}
          workSets={workSets}
          warmupSets={warmupSets}
          prCount={prCount}
          w={w}
          hasCardioOnly={hasCardioOnly}
          hasBodyweightOnly={hasBodyweightOnly}
          isMobility={isMobility}
        />

        {/* The reward rides directly under the numbers, ahead of the one question the sheet asks. */}
        <FinishPrCard isFa={isFa} prs={prs} e1prs={e1prs} prCount={prCount} st={st} />

        <FinishFeelCard isFa={isFa} FEEL_ITEMS={FEEL_ITEMS} feel={feel} selectFeel={selectFeel} />

        <FinishMusclesCard isFa={isFa} loadMap={loadMap} topMuscles={topMuscles} st={st} />

        <FinishExercisesList isFa={isFa} w={w} prs={prs} st={st} />

        <LastAndNext st={st} w={w} />
        <div className="finish-card space-y-2">
          {comparable && <p>{exerciseNameFor(EXIDX[comparable.id]) || comparable.id} · {repChange >= 0 ? '+' : ''}{repChange} {isFa ? 'تکرار با وزنه‌های یکسان' : 'reps at matching weights'}</p>}
          <button type="button" className="btn" onClick={analyze}>
            {isFa ? 'تحلیل این جلسه با دستیار' : 'Analyze this workout'}
          </button>
        </div>

        <CardioDone st={st} w={w} />

        <WorkoutVisionSummaryCard w={w} isFa={isFa} />

        <WorkoutMediaSection w={w} hint />

        <FinishActions close={close} w={w} isFa={isFa} />
      </div>
    </div>
  )
}
