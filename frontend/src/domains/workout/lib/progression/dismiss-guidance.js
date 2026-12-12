import { entryDbLoad, historyAs } from '../../../exercises/lib/dumbbells.js'
import { modeOf } from '../history/history.js'
import { isSideSet, isWarmupRow, syncSideAggregate, WEIGHT_ORIGIN_MANUAL } from '../workout-model.js'
import { backoffAt } from './backoff.js'
import { sessionsFor } from './progression.js'

export function dismissGuidance(state, entry) {
  entry.hideGuide = true
  const plan = entry.plan
  if (plan?.kind !== 'up' || !(plan.weight > 0) || modeOf(entry.target || {}) !== 'reps') return
  const cfg = { ...entry.target, id: entry.id }
  const history = historyAs(state, entry.id, entryDbLoad(entry))
  const previous = sessionsFor(history, entry.id, cfg, entry.rid).filter(session => session.mode === 'reps').at(-1)?.weight
  if (!(previous > 0) || previous === plan.weight) return
  const step = Number(entry.target?.backoffStep) || 0
  let index = 0
  entry.sets = entry.sets.map(row => {
    if (isWarmupRow(row)) return row
    const expected = backoffAt(plan.weight, index, step)
    const restored = backoffAt(previous, index++, step)
    const revert = part => !part.done && part.weightOrigin !== WEIGHT_ORIGIN_MANUAL && Number(part.w) === expected
      ? { ...part, w: restored } : part
    if (!isSideSet(row)) return revert(row)
    return syncSideAggregate({ ...row, sides: { L: revert(row.sides.L), R: revert(row.sides.R) } })
  })
  if (entry.target?.weight === plan.weight) entry.target.weight = previous
}
