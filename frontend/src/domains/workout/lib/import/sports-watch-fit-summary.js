export function finalizeFitSession({
  manufacturer,
  sportType,
  opts,
  sessionStartTime,
  sessionTimerTime,
  sessionElapsedTime,
  sessionDistance,
  sessionCalories,
  sessionAvgHr,
  sessionMaxHr,
  sessionAvgPower,
  sessionMaxPower,
  samples,
  sportLabelsFa,
  detectManufacturer,
}) {
  let mfg = manufacturer
  if (mfg === 'Garmin' && opts.fileName) {
    const hintMfg = detectManufacturer(opts.fileName)
    if (hintMfg !== 'Sports Watch') mfg = hintMfg
  }

  const startTime = sessionStartTime || (samples[0]?.t ?? Date.now())
  const durationSeconds = sessionTimerTime || sessionElapsedTime || Math.max(1, Math.round(((samples[samples.length - 1]?.t ?? startTime) - startTime) / 1000))
  const endTime = startTime + (durationSeconds * 1000)

  const hrSamples = samples.map(s => s.hr).filter(h => typeof h === 'number' && h > 0)
  const powerSamples = samples.map(s => s.p).filter(p => typeof p === 'number' && p >= 0)

  const avgHeartRate = sessionAvgHr || (hrSamples.length ? Math.round(hrSamples.reduce((a, b) => a + b, 0) / hrSamples.length) : undefined)
  const maxHeartRate = sessionMaxHr || (hrSamples.length ? Math.max(...hrSamples) : undefined)
  const avgPower = sessionAvgPower || (powerSamples.length ? Math.round(powerSamples.reduce((a, b) => a + b, 0) / powerSamples.length) : undefined)
  const maxPower = sessionMaxPower || (powerSamples.length ? Math.round(Math.max(...powerSamples)) : undefined)

  const totalDistanceMeters = sessionDistance !== null
    ? Math.round(sessionDistance)
    : Math.round(samples[samples.length - 1]?.dist || 0)

  const dateIso = new Date(startTime).toISOString().slice(0, 10)

  return {
    manufacturer: mfg,
    trackName: `${mfg} ${sportType}`,
    sport: sportType,
    sportLabelFa: sportLabelsFa[sportType] || 'فعالیت ورزشی',
    startTime,
    endTime,
    dateIso,
    durationSeconds: Math.round(durationSeconds),
    distanceMeters: totalDistanceMeters,
    calories: sessionCalories || Math.round((durationSeconds / 60) * 8),
    avgHeartRate,
    maxHeartRate,
    avgPower,
    maxPower,
    elevationGainMeters: 0,
    samplesCount: samples.length,
    hasPower: powerSamples.length > 0 || avgPower !== undefined,
    hasHeartRate: hrSamples.length > 0 || avgHeartRate !== undefined,
    hasGps: samples.some(s => s.lat !== undefined),
    samples,
  }
}
