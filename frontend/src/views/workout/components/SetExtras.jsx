import Icon from '@shared/ui/Icon.jsx'
import { Fragment } from 'react'
import { NumberField } from '@shared/ui/controls.jsx'
import { clustersOf, dropsOf } from '@domains/workout/lib/workout-model.js'
import { t } from '@shared/lib/i18n/i18n.js'

// The drop-set and rest-pause sub-rows that extend a set — or one side of a unilateral set —
// without making a new set. Every value is editable in place; the weight steps on the bells you
// own (stepLoad), and a straight set's drops carry the plate line under them.
export default function SetExtras({ row, i, side, loadStep, stepLoad, onDropField, onClusterField, onRemoveDrop, onRemoveCluster, onLoadLine }) {
  const own = side ? ((row.sides && row.sides[side]) || {}) : row
  // A smaller stepper for a drop's weight/reps or a burst's reps — editing what the plan (or a
  // live "+ Drop"/"+ Burst" tap) already put on the row, not typing into a fresh field.
  const miniStepper = (value, step, dec, onChange, snapWeightStep = false) => (
    <div className="stp mini">
      <button aria-label={t('Decrease')} onClick={() => onChange(snapWeightStep ? stepLoad(value, step, -1) : Math.max(0, Math.round(((value || 0) - step) * 100) / 100))}><Icon name="minus" /></button>
      <span className="val"><NumberField decimal={dec} value={value ?? ''} onChange={onChange} /></span>
      <button aria-label={t('Increase')} onClick={() => onChange(snapWeightStep ? stepLoad(value, step, 1) : Math.max(0, Math.round(((value || 0) + step) * 100) / 100))}><Icon name="plus" /></button>
    </div>
  )
  const drops = dropsOf(own).map((d, di) => (
    <div className="subrow" key={'d' + di}>
      <span className="subn">{t('Drop {0}', di + 1)}</span>
      {miniStepper(d.w, loadStep, true, v => onDropField(i, di, 'w', v, side), true)}
      {miniStepper(d.r, 1, false, v => onDropField(i, di, 'r', v, side))}
      <button className="iconbtn" aria-label={t('Remove drop')} onClick={() => onRemoveDrop(i, di)}><Icon name="xmark" /></button>
    </div>
  ))
  const bursts = clustersOf(own).map((c, ci) => (
    <div className="subrow" key={'c' + ci}>
      <span className="subn">{t('Burst {0}', ci + 1)}</span>
      {miniStepper(c.r, 1, false, v => onClusterField(i, ci, v, side))}
      <span className="dim small">{c.restSec}s</span>
      <button className="iconbtn" aria-label={t('Remove burst')} onClick={() => onRemoveCluster(i, ci)}><Icon name="xmark" /></button>
    </div>
  ))
  // A side's own drops and bursts hang under that side's row, with no plate line of their own:
  // the line is per bar, and a unilateral row draws it once for the set.
  if (side) return <>{drops}{bursts}</>
  return <>
    {drops.flatMap((el, di) => [el, <Fragment key={'dl' + di}>{onLoadLine(i + ':d' + di)}</Fragment>])}
    {bursts}
  </>
}
