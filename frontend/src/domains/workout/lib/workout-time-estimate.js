import { restSecFor, warmupRestSecFor } from './supersetFlow.js'
import { pyramidRestFor } from './progression/pyramid.js'

const seconds = value => Math.max(0, Number(value) || 0)

export function estimateWorkoutSeconds(entries, units, defaultRest, timer, work) {
  const rounds = []
  for (const unit of units) {
    const pending = new Map()
    for (const idx of unit) {
      const entry = entries[idx]
      for (const [i, set] of (entry.sets || []).entries()) {
        if (set.done) continue
        const isCurrent = work?.owner?.idx === idx && work.owner.i === i
        const planned = seconds(set.planSec) || (set.min ? seconds(set.min) * 60 : seconds(set.sec))
        const effort = isCurrent && Number.isFinite(work.left) ? seconds(work.left)
          : planned || Math.min(120, Math.max(15, (seconds(set.r) || 10) * 3))
        const rest = restSecFor(entries, unit, defaultRest, { idx, sec: pyramidRestFor(entry.target, entry.sets, i) })
        const round = pending.get(i) || { effort: 0, rest: 0 }
        round.effort += effort
        round.rest = Math.max(round.rest, warmupRestSecFor(entry, i, rest))
        pending.set(i, round)
      }
    }
    rounds.push(...[...pending].sort(([a], [b]) => a - b).map(([, round]) => round))
  }
  if (!rounds.length) return 0
  const currentRest = timer && !timer.ready ? seconds(timer.left) : 0
  return currentRest + rounds.reduce((sum, round, index) => (
    sum + round.effort + (index < rounds.length - 1 ? round.rest : 0)
  ), 0)
}
