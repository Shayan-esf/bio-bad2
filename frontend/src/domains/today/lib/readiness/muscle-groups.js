import { musclesOf } from '@domains/exercises/lib/muscles.js'
import { EXIDX } from '@domains/exercises/lib/exercises.js'

// Major anatomical muscle groupings and their constituent slugs.
export const MUSCLE_GROUPS = [
  { id: 'chest', label: 'Chest', labelFa: 'عضلات سینه', slugs: ['chest'] },
  { id: 'back', label: 'Back', labelFa: 'پشت و زیربغل', slugs: ['upper-back', 'lower-back', 'trapezius', 'serratus'] },
  { id: 'shoulders', label: 'Shoulders', labelFa: 'سرشانه و دلتوئید', slugs: ['deltoids'] },
  { id: 'arms', label: 'Arms', labelFa: 'بازو (جلو/پشت بازو)', slugs: ['biceps', 'triceps', 'forearm'] },
  { id: 'legs', label: 'Legs', labelFa: 'عضلات پا و باسن', slugs: ['quadriceps', 'hamstring', 'gluteal', 'calves', 'adductors', 'hip-flexors', 'tibialis'] },
  { id: 'core', label: 'Core', labelFa: 'شکم و عضلات مرکزی', slugs: ['abs', 'obliques'] },
]

// Aggregates per-muscle fatigue into major muscle groups.
export function groupMuscleFatigue(fatigueMap = {}) {
  return MUSCLE_GROUPS.map(group => {
    let maxScore = 0
    for (const slug of group.slugs) {
      const val = Number(fatigueMap[slug]) || 0
      if (val > maxScore) maxScore = val
    }
    return {
      id: group.id,
      label: group.label,
      labelFa: group.labelFa,
      score: maxScore,
    }
  })
}

// Detect clashes between routine exercises and currently fatigued muscles.
export function detectRoutineMuscleClashes(routine, fatigueMap = {}) {
  if (!routine || !Array.isArray(routine.ex)) return []
  const clashes = new Set()

  for (const item of routine.ex) {
    const ex = EXIDX[item?.id] || (item?.id ? { id: item.id, n: item.name || item.id } : null)
    if (!ex) continue
    const targets = musclesOf(ex) || {}
    for (const [slug, weight] of Object.entries(targets)) {
      if (weight >= 0.6 && (fatigueMap[slug] || 0) > 0.5) {
        clashes.add(slug)
      }
    }
  }

  return Array.from(clashes)
}
