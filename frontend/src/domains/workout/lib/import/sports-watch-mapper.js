import { uid } from '@shared/lib/i18n/format.js'
import { canonicalExId } from '../../../exercises/lib/exercises.js'

/**
 * Maps a normalized SportsWatchSession into a BioPad workout object for S.workouts.
 */
export function sportsWatchSessionToWorkout(session, userUnit = 'kg') {
  const durationMin = Math.max(1, Math.round(session.durationSeconds / 60))
  const distanceKm = +(session.distanceMeters / 1000).toFixed(2)
  const avgSpeedKmh = session.durationSeconds > 0
    ? +((session.distanceMeters / 1000) / (session.durationSeconds / 3600)).toFixed(1)
    : 0

  let exId = null
  let exName = 'Running'

  if (session.sport === 'cycling') {
    exId = canonicalExId('Stationary Bike') || '2138'
    exName = 'Outdoor Cycling'
  } else if (session.sport === 'walking') {
    exId = canonicalExId('Walking') || '3666'
    exName = 'Walking'
  } else {
    exId = canonicalExId('Treadmill') || '3666'
    exName = 'Running'
  }

  const setItem = {
    min: durationMin,
    speed: avgSpeedKmh > 0 ? avgSpeedKmh : undefined,
    distance: distanceKm > 0 ? distanceKm : undefined,
    power: session.avgPower || undefined,
    hr: session.avgHeartRate || undefined,
    done: true
  }

  const entry = {
    id: exId,
    name: exName,
    target: { mode: 'cardio' },
    sets: [setItem]
  }

  return {
    id: uid(),
    d: session.dateIso,
    start: session.startTime,
    end: session.endTime,
    name: `${session.manufacturer} ${session.sportLabelFa || session.sport}`,
    source: session.manufacturer.toLowerCase(),
    entries: [entry],
    telemetry: {
      sport: session.sport,
      manufacturer: session.manufacturer,
      durationSeconds: session.durationSeconds,
      distanceMeters: session.distanceMeters,
      calories: session.calories,
      avgHeartRate: session.avgHeartRate,
      maxHeartRate: session.maxHeartRate,
      avgPower: session.avgPower,
      maxPower: session.maxPower,
      elevationGainMeters: session.elevationGainMeters,
      samplesCount: session.samplesCount,
      hasPower: session.hasPower,
      hasHeartRate: session.hasHeartRate,
      hasGps: session.hasGps,
      samples: session.samples.length > 500
        ? downsample(session.samples, 500)
        : session.samples
    }
  }
}

function downsample(arr, maxPoints) {
  if (arr.length <= maxPoints) return arr
  const step = Math.ceil(arr.length / maxPoints)
  const result = []
  for (let i = 0; i < arr.length; i += step) {
    result.push(arr[i])
  }
  return result
}
