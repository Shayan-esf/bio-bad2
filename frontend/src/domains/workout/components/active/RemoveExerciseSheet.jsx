import Icon from '@shared/ui/Icon.jsx'
import { useUI } from '@store/ui/useUI.js'
import { exOr } from '@domains/exercises/lib/exercises.js'
import { t, exerciseNameFor, exerciseNameClass } from '@shared/lib/i18n/i18n.js'

// The sheet a superset's Remove asks for: which member of the group to take out.
function RemoveExercisePicker({ unit, entries, onPick }) {
  return (
    <div>
      <h3>{t('Remove exercise')}</h3>
      <div className="muted small" style={{ marginBottom: 12 }}>{t('Which exercise in this superset do you want to remove?')}</div>
      <div className="list">
        {unit.map(idx => <div key={idx} className="item" onClick={() => onPick(idx)}>
          <div className="grow"><div className={`tt ${exerciseNameClass(exOr(entries[idx]?.id))}`}>{exerciseNameFor(exOr(entries[idx]?.id))}</div></div>
          <Icon name="chevronRight" />
        </div>)}
      </div>
    </div>
  )
}

/**
 * Remove a whole exercise. Outside a superset there is only the one, so the confirmation opens
 * directly; inside one the sheet first asks which member you mean.
 */
export function openRemoveExerciseSheet({ unit, entries, cur, onConfirm }) {
  if (unit.length > 1) {
    useUI.getState().openSheet(close => (
      <RemoveExercisePicker unit={unit} entries={entries} onPick={idx => { close(); onConfirm(idx) }} />
    ))
  } else onConfirm(cur)
}
