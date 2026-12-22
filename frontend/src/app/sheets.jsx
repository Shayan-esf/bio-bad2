// The sheet host: the two primitives every sheet is built on, and the single entry point the rest
// of the app imports sheets through. The sheets themselves live next to their domain
// (`domains/<x>/sheets/`); the re-exports below keep one stable path for callers and for the tests
// that mock this module.
import { useUI } from '@store/ui/useUI.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { Button } from '@shared/ui/controls.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { tappable } from '@shared/hooks/use-sheet-keyboard.js'
import { ChallengesView } from '@domains/challenges/index.js'
import { TodayGoalDetailSheet } from '@domains/today/index.js'

export { bwSheet, weighInsSheet, bwDeltaColor, goalSheet, goalHubSheet, legacyGoalSheet } from '@domains/weight/sheets/index.js'
export { barWeightSheet, plateInventorySheet, dumbbellInventorySheet, detailTags, exerciseDetailSheet, exerciseHistorySheet, addToRoutineSheet, customExSheet, deleteCustomEx, exercisePicker, swapActiveWorkoutExercise, equipmentProfileSheet, exConfigSheet, glyphPicker, effortPickerSheet } from '@domains/exercises/sheets/index.js'
export { loadStarterPlan, starterPlanSheet, planToolsSheet, planHasRoutines, exportPlanFile, printWholePlan, importPlanFile, planImportSheet } from '@domains/plan/sheets/index.js'
export { importFromApp, importSportsWatchFile, importFromHevy, dayOverrideSheet, dayNoteSheet, dayAssignSheet, workoutDateSheet, workoutDurationSheet, workoutDetailSheet, calendarSheet, WorkoutRow, DayNoteRow, startFlow, beginWorkout, repeatWorkout, logPastWorkoutSheet, completePastWorkoutDirectly, addRoutineToSessionSheet, exerciseNoteSheet, setNoteSheet, sessionNoteSheet, sessionMediaSheet, renameWorkoutSheet, supersetSheet, workoutCompleteSheet, saveWorkoutEdits, exitWorkoutEdit, setsLine, finishWorkout, finishWorkoutSheet, oneRepMaxSheet } from '@domains/workout/sheets/index.js'
export { addDeviceDataMessage, addDeviceSetupMessage, askAddDeviceData } from '@domains/auth/index.js'

const ui = () => useUI.getState()

function ConfirmDialog({ title, message, confirmText, cancelText, danger, onConfirm, onCancel, close }) {
  return <div style={{ textAlign: 'center', padding: '4px 0' }}>
    {title && <h3 style={{ marginBottom: 8 }}>{title}</h3>}
    <div className="muted" style={{ marginBottom: 18, lineHeight: 1.5 }}>{message}</div>
    <button className={'btn ' + (danger ? 'danger' : 'primary')} onClick={() => { close(); onConfirm && onConfirm() }}>{confirmText || t('Confirm')}</button>
    <div style={{ height: 8 }} />
    <Button variant="ghost" className="dim" onClick={() => { close(); onCancel && onCancel() }}>{cancelText || t('Cancel')}</Button>
  </div>
}

function MenuSheet({ title, titleClass = '', subtitle, items, sections, close }) {
  const groups = (sections || [{ items }])
    .map(g => ({ title: g.title, items: (g.items || []).filter(Boolean) }))
    .filter(g => g.items.length)
  return <>
    {title && <h3 className={titleClass || undefined} style={{ marginBottom: subtitle ? 2 : 10 }}>{title}</h3>}
    {subtitle && <div className="muted small" style={{ marginBottom: 10 }}>{subtitle}</div>}
    {groups.map((g, gi) => <div key={gi} className={'menu-group' + (sections ? ' grouped' : '')}>
      {g.title && <div className="menu-sec">{g.title}</div>}
      <div className="list menu-list">
        {g.items.map((it, i) => <div key={i}
          className={'item menu-item' + (it.danger ? ' danger' : '') + (it.disabled ? ' disabled' : '') + (it.accent ? ' accent' : '')}
          aria-disabled={it.disabled || undefined}
          {...tappable(it.disabled ? null : () => { close(); it.onClick && it.onClick() })}>
          {(it.iconNode || it.icon) && <span className="lrow-i">{it.iconNode || <Icon name={it.icon} />}</span>}
          <div className="grow"><div className="tt">{it.label}</div>{it.sub && <div className="ss">{it.sub}</div>}</div>
          {it.on != null && <span className={'menu-on' + (it.on ? ' is-on' : '')}><Icon name="check" /></span>}
          {it.chevron && <Icon name="chevronRight" className="menu-chev" />}
        </div>)}
      </div>
    </div>)}
  </>
}

export function menuSheet(opts) {
  ui().openSheet(close => <MenuSheet {...opts} close={close} />)
}

export function confirmSheet(opts) {
  ui().openSheet(close => <ConfirmDialog {...opts} close={close} />, { kind: 'center', ...(opts.locked ? { locked: true } : {}) })
}

export const challengesSheet = () => ui().openSheet(close => <ChallengesView isSheet={true} onClose={close} />)

export const todayGoalDetailSheet = () => ui().openSheet(close => <TodayGoalDetailSheet close={close} />, { cls: 'today-goal-sheet-full' })

