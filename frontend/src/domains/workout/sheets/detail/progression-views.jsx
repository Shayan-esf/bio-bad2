import { useOverloadStats } from './progression-views/useOverloadStats.js'
import { ProgressionEmptyState } from './progression-views/ProgressionEmptyState.jsx'
import { OverloadSummaryBar } from './progression-views/OverloadSummaryBar.jsx'
import { ProgressionCard } from './progression-views/ProgressionCard.jsx'
import { useWorkoutMuscles } from './progression-views/useWorkoutMuscles.js'
import { MuscleBodyMapCard } from './progression-views/MuscleBodyMapCard.jsx'
import { MuscleBarsCard } from './progression-views/MuscleBarsCard.jsx'
import { MuscleExercisesCard } from './progression-views/MuscleExercisesCard.jsx'

export function WorkoutProgressionView({ w, st, isFa }) {
  const { rows, overloadStats } = useOverloadStats({ w, st, isFa })

  if (!rows.length) {
    return <ProgressionEmptyState isFa={isFa} />
  }

  return (
    <div className="wd-progression-cards-list">
      {/* Overload Summary Banner */}
      <OverloadSummaryBar isFa={isFa} rows={rows} overloadStats={overloadStats} />

      {/* Comparison Cards List */}
      {overloadStats.items.map(({ row, badge, tone, icon, diffW, diffR, todayTopW, lastTopW, todayTotalReps, lastTotalReps }) => (
        <ProgressionCard
          key={row.id}
          row={row}
          badge={badge}
          tone={tone}
          icon={icon}
          diffW={diffW}
          diffR={diffR}
          todayTopW={todayTopW}
          lastTopW={lastTopW}
          todayTotalReps={todayTotalReps}
          lastTotalReps={lastTotalReps}
          isFa={isFa}
          st={st}
        />
      ))}
    </div>
  )
}

export function WorkoutMusclesView({ w, st, isFa }) {
  const { selectedMuscle, setSelectedMuscle, loadMap, muscleList, exercisesForSelectedMuscle } = useWorkoutMuscles({ w })

  return (
    <div className="wd-muscles-view-container">
      {/* BodyMap Card */}
      <MuscleBodyMapCard
        isFa={isFa}
        st={st}
        loadMap={loadMap}
        selectedMuscle={selectedMuscle}
        setSelectedMuscle={setSelectedMuscle}
      />

      {/* Muscle Distribution Radar Card */}
      <MuscleBarsCard
        isFa={isFa}
        body={st?.body}
        loadMap={loadMap}
        muscleList={muscleList}
        selectedMuscle={selectedMuscle}
        setSelectedMuscle={setSelectedMuscle}
      />

      {/* Filtered exercises list if a muscle is selected */}
      <MuscleExercisesCard isFa={isFa} selectedMuscle={selectedMuscle} exercisesForSelectedMuscle={exercisesForSelectedMuscle} />
    </div>
  )
}
