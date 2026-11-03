import { t } from '@shared/lib/i18n/i18n.js'
import { WorkoutMediaSection } from '@domains/media/index.js'
import { WorkoutVisionSummaryCard } from './celebration.jsx'
import { LastAndNext, CardioDone } from './progression-cards.jsx'
import { useFinishSummaryStats } from './finish-summary/useFinishSummaryStats.js'
import { useFinishFeel } from './finish-summary/useFinishFeel.js'
import { FinishHero } from './finish-summary/FinishHero.jsx'
import { FinishMetricsGrid } from './finish-summary/FinishMetricsGrid.jsx'
import { FinishFeelCard } from './finish-summary/FinishFeelCard.jsx'
import { FinishPrCard } from './finish-summary/FinishPrCard.jsx'
import { FinishMusclesCard } from './finish-summary/FinishMusclesCard.jsx'
import { FinishExercisesList } from './finish-summary/FinishExercisesList.jsx'
import { FinishActions } from './finish-summary/FinishActions.jsx'

export function FinishSummary({ w, prs, e1prs = [], close }) {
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
      <FinishHero
        close={close}
        isFa={isFa}
        w={w}
        prCount={prCount}
        doneSets={doneSets}
        durationStr={durationStr}
      />

      {/* 4-Metric Grid in BioPad Athletic Design (Gracefully handles all workout states) */}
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

      {/* Workout Quality & Feel Selection Card */}
      <FinishFeelCard isFa={isFa} FEEL_ITEMS={FEEL_ITEMS} feel={feel} selectFeel={selectFeel} />

      {/* AI Vision Technique & Biomechanics Summary Card */}
      <WorkoutVisionSummaryCard w={w} isFa={isFa} />

      {/* Personal Records Banner / List (if PRs exist) */}
      <FinishPrCard isFa={isFa} prs={prs} e1prs={e1prs} prCount={prCount} st={st} />

      {/* Muscles Engaged / Trained Card with Highlighted Muscle Tags */}
      <FinishMusclesCard isFa={isFa} loadMap={loadMap} topMuscles={topMuscles} st={st} />

      {/* Exercises Summary List */}
      <FinishExercisesList isFa={isFa} w={w} prs={prs} st={st} />

      {/* Progression Comparison */}
      <LastAndNext st={st} w={w} />

      {/* Cardio Summary */}
      <CardioDone st={st} w={w} />

      {/* Workout Media / Progress Photos */}
      <div className="finish-card finish-media-card">
        <WorkoutMediaSection w={w} hint />
      </div>

      {/* Celebratory CTA Action Buttons (Done + Share Image) */}
      <FinishActions close={close} w={w} isFa={isFa} />
    </div>
  )
}
