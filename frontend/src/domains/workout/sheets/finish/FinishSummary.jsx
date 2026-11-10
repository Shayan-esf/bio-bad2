import { useRef } from 'react'
import { t } from '@shared/lib/i18n/i18n.js'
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

        <CardioDone st={st} w={w} />

        <WorkoutVisionSummaryCard w={w} isFa={isFa} />

        <WorkoutMediaSection w={w} hint />

        <FinishActions close={close} w={w} isFa={isFa} />
      </div>
    </div>
  )
}
