import { WORKOUT_ZONES_DEF } from './workout-zones-def.js'

/**
 * Generate plausible mock zones based on workout duration
 */
export function generateMockZones(durationSec = 3000) {
  const dMin = Math.max(10, Math.round(durationSec / 60))
  // Distribution typical of strength + hypertrophy workout
  const p1 = 0.15 // 15% warmup
  const p2 = 0.44 // 44% fat burn
  const p3 = 0.25 // 25% aerobic
  const p4 = 0.12 // 12% anaerobic
  const p5 = 0.04 // 4% peak

  const z1Min = Math.round(dMin * p1)
  const z2Min = Math.round(dMin * p2)
  const z3Min = Math.round(dMin * p3)
  const z4Min = Math.round(dMin * p4)
  const z5Min = Math.max(1, dMin - (z1Min + z2Min + z3Min + z4Min))

  return {
    avgBpm: 134,
    maxBpm: 174,
    minBpm: 88,
    activeCalories: Math.round(dMin * 6.5),
    zones: [
      { ...WORKOUT_ZONES_DEF[0], percent: 15, minutes: z1Min },
      { ...WORKOUT_ZONES_DEF[1], percent: 44, minutes: z2Min },
      { ...WORKOUT_ZONES_DEF[2], percent: 25, minutes: z3Min },
      { ...WORKOUT_ZONES_DEF[3], percent: 12, minutes: z4Min },
      { ...WORKOUT_ZONES_DEF[4], percent: 4, minutes: z5Min }
    ]
  }
}
