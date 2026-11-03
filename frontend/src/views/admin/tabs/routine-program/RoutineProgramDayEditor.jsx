import Icon from '@shared/ui/Icon.jsx'
import RoutineProgramExerciseSearch from './RoutineProgramExerciseSearch.jsx'
import RoutineProgramExerciseList from './RoutineProgramExerciseList.jsx'

export default function RoutineProgramDayEditor({
  routines,
  activeDayIdx,
  exSearch,
  setExSearch,
  filteredExercises,
  handleDayNameChange,
  handleRemoveDay,
  handleAddExerciseToDay,
  handleExerciseParamChange,
  handleApplySetScheme,
  handleRemoveExercise,
}) {
  return (
    <>
      {/* Active Day Content */}
      {routines[activeDayIdx] && (
        <div style={{
          padding: '14px',
          borderRadius: 12,
          background: 'var(--surface)',
          border: '1px solid var(--sep)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <input
              type="text"
              value={routines[activeDayIdx].name}
              onChange={e => handleDayNameChange(activeDayIdx, e.target.value)}
              placeholder="عنوان روز تمرینی (مثال: سینه و جلو بازو)"
              style={{
                flex: 1,
                padding: '8px 12px',
                borderRadius: 8,
                background: 'var(--surface-2)',
                border: '1px solid var(--sep)',
                fontSize: 13,
                fontWeight: 700,
                color: 'var(--label)',
                outline: 'none',
              }}
            />
            <button
              type="button"
              onClick={() => handleRemoveDay(activeDayIdx)}
              title="حذف این روز تمرینی"
              style={{
                padding: '8px 10px',
                borderRadius: 8,
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                color: '#ef4444',
                cursor: 'pointer',
                fontSize: 12,
              }}
            >
              <Icon name="trash" size={14} />
            </button>
          </div>

          <RoutineProgramExerciseSearch
            exSearch={exSearch}
            setExSearch={setExSearch}
            filteredExercises={filteredExercises}
            handleAddExerciseToDay={handleAddExerciseToDay}
          />

          <RoutineProgramExerciseList
            routines={routines}
            activeDayIdx={activeDayIdx}
            handleExerciseParamChange={handleExerciseParamChange}
            handleApplySetScheme={handleApplySetScheme}
            handleRemoveExercise={handleRemoveExercise}
          />
        </div>
      )}
    </>
  )
}