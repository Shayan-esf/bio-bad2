import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { t, exerciseNameFor, exerciseNameClass } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'

/* Filtered exercises list if a muscle is selected */
export function MuscleExercisesCard({ isFa, selectedMuscle, exercisesForSelectedMuscle }) {
  if (!selectedMuscle) return null
  return (
    <div className="card" style={{ padding: '12px 14px' }}>
      <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 8 }}>
        {isFa ? `حرکات تمرین‌دهنده ${t(MUSCLE_NAME[selectedMuscle] || selectedMuscle)}:` : `Exercises targeting ${t(MUSCLE_NAME[selectedMuscle] || selectedMuscle)}:`}
      </div>
      {exercisesForSelectedMuscle.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {exercisesForSelectedMuscle.map(e => {
            const ex = EXIDX[e.id]
            return (
              <div key={e.id} className="row" style={{ gap: 8, alignItems: 'center' }}>
                <Icon name="check" style={{ fontSize: 12, color: 'var(--green)' }} />
                <span className={'tt ' + exerciseNameClass(ex)} style={{ fontSize: 13, fontWeight: 600 }}>
                  {ex ? exerciseNameFor(ex) : e.id}
                </span>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="dim small">
          {isFa ? 'حرکت مستقیمی برای این عضله یافت نشد (درگیری ثانویه بوده است).' : 'Targeted as secondary muscle.'}
        </div>
      )}
    </div>
  )
}
