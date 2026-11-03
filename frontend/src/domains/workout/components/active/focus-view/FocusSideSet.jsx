import { t } from '@shared/lib/i18n/i18n.js'
import { clustersOf, dropsOf, setSideClusterAt, setSideDropAt, setSideField } from '@domains/workout/lib/workout-model.js'
import Icon from '@shared/ui/Icon.jsx'
import { Stepper } from '@shared/ui/controls.jsx'

export function FocusSideSet({ side, set, setIdx, S, loadStep, stepLoad, readOnly, onMutateSet, onToggleSide, onProgress }) {
  const sideSet = set.sides[side]
  const change = (field, value) => onMutateSet(setIdx, row => setSideField(row, side, field, value))
  const sideDrops = dropsOf(sideSet).length ? dropsOf(sideSet) : Array.isArray(sideSet.drops) ? sideSet.drops : []
  const sideBursts = clustersOf(sideSet).length ? clustersOf(sideSet) : Array.isArray(sideSet.clusters) ? sideSet.clusters : []
  return <section className="focus-side" data-focus-side={side}>
    <div className="focus-side-header">
      <strong>{side === 'L' ? t('Left') : t('Right')}</strong>
      <button aria-label={side === 'L' ? t('Complete left side') : t('Complete right side')}
        className={'focus-side-check' + (sideSet.done ? ' done' : '')}
        onClick={() => onToggleSide(setIdx, side,
          !sideSet.done && (set.sides.L.done || set.sides.R.done) ? onProgress : undefined)}><Icon name="check" /></button>
    </div>
    <Stepper label={t('Load ({0})', S.unit)} ariaLabel="load" value={sideSet.w || 0} step={loadStep} onStep={stepLoad} disabled={readOnly || sideSet.done}
      onChange={value => change('w', value)} />
    <Stepper label={t('Reps')} ariaLabel="reps" value={sideSet.r || 0} step={1} decimal={false} disabled={readOnly || sideSet.done}
      onChange={value => change('r', value)} />
    <div className="focus-extras">
      {sideDrops.map((drop, index) => <div className="focus-extra" key={`drop-${index}`}>
        <span>{t('Drop {0}', index + 1)}</span>
        <Stepper label={t('Load')} ariaLabel="load" value={drop.w || 0} step={loadStep} onStep={stepLoad} disabled={readOnly || sideSet.done}
          onChange={value => onMutateSet(setIdx, row => setSideDropAt(row, side, index, { w: value }))} />
        <Stepper label={t('Reps')} ariaLabel="reps" value={drop.r || 0} step={1} decimal={false} disabled={readOnly || sideSet.done}
          onChange={value => onMutateSet(setIdx, row => setSideDropAt(row, side, index, { r: value }))} />
      </div>)}
      {sideBursts.map((burst, index) => <div className="focus-extra" key={`burst-${index}`}>
        <span>{t('Burst {0}', index + 1)}</span>
        <Stepper label={t('Reps')} ariaLabel="reps" value={burst.r || 0} step={1} decimal={false} disabled={readOnly || sideSet.done}
          onChange={value => onMutateSet(setIdx, row => setSideClusterAt(row, side, index, value))} />
        <span className="dim small">{burst.restSec}s</span>
      </div>)}
    </div>
  </section>
}
