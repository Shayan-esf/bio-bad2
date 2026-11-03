import Icon from '@shared/ui/Icon.jsx'
import WorkoutSetSchemePicker from '@domains/workout/components/WorkoutSetSchemePicker.jsx'

export default function RoutineProgramExerciseList({
  routines,
  activeDayIdx,
  handleExerciseParamChange,
  handleApplySetScheme,
  handleRemoveExercise,
}) {
  return (
    <>
      {/* Exercises list in this day */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {(!routines[activeDayIdx].exercises || routines[activeDayIdx].exercises.length === 0) ? (
          <div style={{ fontSize: 12, color: 'var(--label-3)', textAlign: 'center', padding: '12px 0' }}>
            هنوز حرکتی به این روز اضافه نشده است. از نوار جستجوی بالا حرکت اضافه کنید.
          </div>
        ) : (
          routines[activeDayIdx].exercises.map((ex, exIdx) => (
            <div
              key={ex.id + '_' + exIdx}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                padding: '8px 10px',
                borderRadius: 8,
                background: 'var(--surface-2)',
                border: '1px solid var(--sep)',
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--label)' }}>
                  {ex.name}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 11 }}>
                  <span style={{ color: 'var(--label-3)' }}>ست:</span>
                  <WorkoutSetSchemePicker
                    mode="input"
                    type="number"
                    value={ex.sets}
                    onChange={val => handleExerciseParamChange(activeDayIdx, exIdx, 'sets', val)}
                    onSelect={scheme => handleApplySetScheme(activeDayIdx, exIdx, scheme)}
                    inputWidth="w-12"
                    placeholder="ست"
                  />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 11 }}>
                  <span style={{ color: 'var(--label-3)' }}>تکرار:</span>
                  <WorkoutSetSchemePicker
                    mode="input"
                    value={ex.reps}
                    onChange={val => handleExerciseParamChange(activeDayIdx, exIdx, 'reps', val)}
                    onSelect={scheme => handleApplySetScheme(activeDayIdx, exIdx, scheme)}
                    inputWidth="w-24"
                    placeholder="تکرار"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveExercise(activeDayIdx, exIdx)}
                  style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: 4 }}
                >
                  <Icon name="xmark" size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  )
}