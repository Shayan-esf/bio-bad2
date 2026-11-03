import { t } from '@shared/lib/i18n/i18n.js'
import { clustersOf, setClusterAt, setDropAt } from '@domains/workout/lib/workout-model.js'
import { Stepper } from '@shared/ui/controls.jsx'

export function FocusSetExtras({ drops, bursts, setIdx, loadStep, stepLoad, readOnly, onMutateSet }) {
  return <div className="focus-extras">
    {drops.map((drop, index) => <div className="focus-extra" key={`drop-${index}`}>
      <span>{t('Drop {0}', index + 1)}</span>
      <Stepper label={t('Load')} ariaLabel="load" value={drop.w || 0} step={loadStep} onStep={stepLoad} disabled={readOnly}
        onChange={value => onMutateSet(setIdx, row => setDropAt(row, index, { w: value }))} />
      <Stepper label={t('Reps')} ariaLabel="reps" value={drop.r || 0} step={1} decimal={false} disabled={readOnly}
        onChange={value => onMutateSet(setIdx, row => setDropAt(row, index, { r: value }))} />
    </div>)}
    {bursts.map((burst, index) => <div className="focus-extra" key={`burst-${index}`}>
      <span>{t('Burst {0}', index + 1)}</span>
      <Stepper label={t('Reps')} ariaLabel="reps" value={burst.r || 0} step={1} decimal={false} disabled={readOnly}
        onChange={value => onMutateSet(setIdx, row => {
          const delta = (Number(value) || 0) - (clustersOf(row)[index]?.r ?? row.clusters?.[index]?.r ?? 0)
          return { ...setClusterAt(row, index, { r: value }), r: Math.max(0, (row.r || 0) + delta) }
        })} />
      <span className="dim small">{burst.restSec}s</span>
    </div>)}
  </div>
}
