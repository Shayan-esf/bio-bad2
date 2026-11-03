import { WORKOUT_ZONES_DEF } from './workout-zones-def.js'

/* What the synced samples say about a session: the three BPM extremes and, per zone, the share
   of the samples that fell in it turned into minutes of the workout. */
export function summarizeHeartRecords(records, dMin) {
  // Parse zones from real samples
  let sum = 0, minB = Infinity, maxB = -Infinity
  const counts = [0, 0, 0, 0, 0]

  for (const r of records) {
    const bpm = Number(r.bpm)
    if (Number.isFinite(bpm)) {
      sum += bpm
      if (bpm < minB) minB = bpm
      if (bpm > maxB) maxB = bpm
      if (bpm < 100) counts[0]++
      else if (bpm <= 125) counts[1]++
      else if (bpm <= 150) counts[2]++
      else if (bpm <= 170) counts[3]++
      else counts[4]++
    }
  }

  const total = records.length
  const zones = WORKOUT_ZONES_DEF.map((z, i) => {
    const pct = total > 0 ? Math.round((counts[i] / total) * 100) : 0
    const mins = Math.round((pct / 100) * dMin)
    return { ...z, percent: pct, minutes: mins }
  })

  return {
    avgBpm: Math.round(sum / total),
    minBpm: minB,
    maxBpm: maxB,
    activeCalories: Math.round(dMin * 6.8),
    zones
  }
}
