import RoutineProgramDayTabs from './RoutineProgramDayTabs.jsx'
import RoutineProgramDayEditor from './RoutineProgramDayEditor.jsx'

export default function RoutineProgramDaysBuilder({
  routines,
  activeDayIdx,
  setActiveDayIdx,
  exSearch,
  setExSearch,
  filteredExercises,
  handleAddDay,
  handleRemoveDay,
  handleDayNameChange,
  handleAddExerciseToDay,
  handleRemoveExercise,
  handleExerciseParamChange,
  handleApplySetScheme,
}) {
  return (
    <>
      {/* Routine Days Builder Section */}
      <div style={{
        padding: '16px',
        borderRadius: 14,
        background: 'var(--surface-2)',
        border: '1px solid var(--sep)',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}>
        <RoutineProgramDayTabs
          routines={routines}
          activeDayIdx={activeDayIdx}
          setActiveDayIdx={setActiveDayIdx}
          handleAddDay={handleAddDay}
        />

        <RoutineProgramDayEditor
          routines={routines}
          activeDayIdx={activeDayIdx}
          exSearch={exSearch}
          setExSearch={setExSearch}
          filteredExercises={filteredExercises}
          handleDayNameChange={handleDayNameChange}
          handleRemoveDay={handleRemoveDay}
          handleAddExerciseToDay={handleAddExerciseToDay}
          handleExerciseParamChange={handleExerciseParamChange}
          handleApplySetScheme={handleApplySetScheme}
          handleRemoveExercise={handleRemoveExercise}
        />
      </div>
    </>
  )
}