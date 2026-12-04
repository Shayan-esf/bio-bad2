export function healthDayRange(date) {
  const start = date ? new Date(`${date}T00:00:00`) : new Date()
  start.setHours(0, 0, 0, 0)
  const end = new Date(start)
  end.setDate(end.getDate() + 1)
  return { startTime: start.getTime(), endTime: Math.min(end.getTime(), Date.now()) }
}

export function recordTime(record) {
  return Number(record?.time ?? record?.t ?? record?.timestamp ?? record?.end ?? 0)
}

export function byMeasurementTime(records, timeOf = recordTime) {
  return Array.isArray(records) ? records.filter(Boolean).sort((a, b) => timeOf(a) - timeOf(b)) : []
}

export function healthRecordDate(time, offsetSeconds) {
  const timestamp = new Date(Number(time))
  if (!(time > 0) || !Number.isFinite(timestamp.getTime())) return null
  if (offsetSeconds != null) return new Date(Number(time) + offsetSeconds * 1000).toISOString().slice(0, 10)
  const local = new Date(timestamp.getTime() - timestamp.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}

function attachSleepGapsToNearestStage(stages, start, end) {
  const ordered = byMeasurementTime(stages, stage => Number(stage.start)).filter(stage =>
    Number(stage.end) > Number(stage.start) && Number(stage.end) > start && Number(stage.start) < end
  ).map(stage => ({
    ...stage,
    start: Math.max(start, Number(stage.start)),
    end: Math.min(end, Number(stage.end)),
  }))
  const knownSleepStages = ordered.filter(stage => ['deep', 'rem', 'light'].includes(stage.stage))
  if (!knownSleepStages.length && ordered.some(stage => stage.stage === 'sleeping')) {
    for (const stage of ordered) if (stage.stage === 'sleeping') stage.stage = 'light'
  }
  const nearestStages = knownSleepStages.length
    ? knownSleepStages
    : ordered.filter(stage => ['deep', 'rem', 'light'].includes(stage.stage))
  if (!nearestStages.length) return ordered

  const nearestSleepStage = (gapStart, gapEnd) => {
    const midpoint = (gapStart + gapEnd) / 2
    return [...nearestStages].sort((a, b) => {
      const distance = stage => midpoint < stage.start ? stage.start - midpoint
        : midpoint > stage.end ? midpoint - stage.end : 0
      return distance(a) - distance(b) || (b.end - b.start) - (a.end - a.start)
    })[0].stage
  }

  const filled = []
  let cursor = start
  for (const stage of ordered) {
    if (stage.start > cursor) {
      filled.push({ start: cursor, end: stage.start, stage: nearestSleepStage(cursor, stage.start), inferred: true })
    }
    const key = stage.stage === 'sleeping' || stage.stage === 'unknown'
      ? nearestSleepStage(stage.start, stage.end)
      : stage.stage
    if (stage.end > cursor) filled.push({ ...stage, start: Math.max(stage.start, cursor), stage: key })
    cursor = Math.max(cursor, stage.end)
  }
  if (cursor < end) filled.push({ start: cursor, end, stage: nearestSleepStage(cursor, end), inferred: true })

  const merged = []
  for (const stage of filled) {
    const previous = merged.at(-1)
    if (previous?.stage === stage.stage && previous.end === stage.start) previous.end = stage.end
    else merged.push(stage)
  }
  return merged
}

function roundedStageMinutes(stages, totalSleepMinutes) {
  const totals = { deep: 0, rem: 0, light: 0, awake: 0 }
  for (const stage of stages) {
    if (Object.hasOwn(totals, stage.stage)) totals[stage.stage] += stage.end - stage.start
  }
  const minutes = Object.fromEntries(Object.entries(totals).map(([key, value]) => [key, Math.round(value / 60000)]))
  const knownSleepMinutes = minutes.deep + minutes.rem + minutes.light
  const remainder = totalSleepMinutes - knownSleepMinutes
  if (remainder !== 0) {
    const largestStage = ['deep', 'rem', 'light'].sort((a, b) => minutes[b] - minutes[a])[0]
    minutes[largestStage] = Math.max(0, minutes[largestStage] + remainder)
  }
  return minutes
}

export function sleepSessionMetrics(session) {
  const start = Number(session?.start)
  const end = Number(session?.end)
  if (!(start > 0 && end > start)) return null
  const date = healthRecordDate(end, session.endZoneOffsetSeconds ?? session.startZoneOffsetSeconds)
  if (!date) return null

  const totals = { deep: 0, rem: 0, light: 0, awake: 0, sleeping: 0 }
  const stages = []
  for (const stage of byMeasurementTime(session.stages, stage => Number(stage.start ?? stage.startTime))) {
    const type = String(stage.stage ?? stage.type ?? '').toLowerCase()
    const key = { core: 'light', out_of_bed: 'awake', awake_in_bed: 'awake', asleep: 'sleeping' }[type] ?? type
    const stageStart = Math.max(start, Number(stage.start ?? stage.startTime), stages.at(-1)?.end ?? start)
    const stageEnd = Math.min(end, Number(stage.end ?? stage.endTime))
    if (!(stageEnd > stageStart) || !Object.hasOwn(totals, key)) continue
    totals[key] += stageEnd - stageStart
    stages.push({ start: stageStart, end: stageEnd, stage: key })
  }
  const minutes = ms => Math.round(ms / 60000)
  const clockTime = (time, offset) => {
    const value = new Date(time)
    const localOffset = offset ?? -value.getTimezoneOffset() * 60
    return new Date(time + localOffset * 1000).toISOString().slice(11, 16)
  }
  // Stage records are often sparse. Session bounds define the complete sleep window, so use
  // that full interval and subtract only wake periods explicitly reported by the provider.
  const apple = session.source === 'apple_health'
  const asleep = apple ? totals.deep + totals.rem + totals.light + totals.sleeping : end - start - totals.awake
  const hasNamedStages = totals.deep + totals.rem + totals.light + totals.sleeping > 0
  const durationMinutes = minutes(asleep)
  const completedStages = hasNamedStages && !apple ? attachSleepGapsToNearestStage(stages, start, end) : stages
  const completedTotals = roundedStageMinutes(completedStages, apple ? minutes(totals.deep + totals.rem + totals.light) : durationMinutes)
  return {
    ...session,
    start, end, date, stages: completedStages,
    bedTime: clockTime(start, session.startZoneOffsetSeconds),
    wakeTime: clockTime(end, session.endZoneOffsetSeconds ?? session.startZoneOffsetSeconds),
    durationMinutes,
    deepMinutes: hasNamedStages ? completedTotals.deep : null,
    remMinutes: hasNamedStages ? completedTotals.rem : null,
    lightMinutes: hasNamedStages ? completedTotals.light : null,
    awakeMinutes: stages.length ? completedTotals.awake : null,
    sleepEfficiency: stages.length ? Math.round(100 * asleep / (end - start)) : null,
  }
}

export function sleepDays(records) {
  const days = new Map()
  const sessions = byMeasurementTime(records).map(sleepSessionMetrics).filter(Boolean)
  let followingSleep = null
  for (let index = sessions.length - 1; index >= 0; index--) {
    const session = sessions[index]
    const continues = followingSleep
      && followingSleep.start - session.end <= 3 * 3600000
      && followingSleep.end - session.start <= 16 * 3600000
    // Carry the wake date through every preceding fragment of the same sleep.
    const wakeDate = continues ? followingSleep.date : session.date
    followingSleep = continues
      ? { ...followingSleep, start: Math.min(session.start, followingSleep.start) }
      : { start: session.start, end: session.end, date: session.date }
    if (!days.has(wakeDate)) days.set(wakeDate, [])
    days.get(wakeDate).unshift(session)
  }
  return [...days.values()].map(sessions => {
    if (sessions.length === 1) return { ...sessions[0], sessions }
    const byLength = [...sessions].sort((a, b) => (b.end - b.start) - (a.end - a.start))
    const first = byLength.reduce((a, b) => a.start <= b.start ? a : b)
    const last = sessions.at(-1)
    const apple = first.source === 'apple_health'
    const cuts = [...new Set(sessions.flatMap(({ start, end, stages }) =>
      [start, end, ...stages.flatMap(stage => [stage.start, stage.end])]))].sort((a, b) => a - b)
    const stages = []
    const totals = { deep: 0, rem: 0, light: 0, awake: 0, sleeping: 0, unknown: 0 }
    for (let index = 1; index < cuts.length; index++) {
      const start = cuts[index - 1]
      const end = cuts[index]
      const covering = byLength.filter(session => session.start <= start && session.end >= end)
      if (!covering.length) continue
      const measured = covering.map(session => session.stages.find(stage => stage.start <= start && stage.end >= end))
        .find(Boolean)
      const stage = measured?.stage ?? (covering.some(session => !session.stages.length) ? 'sleeping' : 'unknown')
      totals[stage] += end - start
      const previous = stages.at(-1)
      if (previous?.stage === stage && previous.end === start) previous.end = end
      else stages.push({ start, end, stage })
    }
    // Keep uncovered portions of a sleep session in the total; stage samples can be sparse.
    // Linked Health Connect fragments can leave gaps even though the consolidated sleep
    // session's bed and wake times span them. Use the consolidated window for total sleep.
    const asleep = apple ? totals.deep + totals.rem + totals.light + totals.sleeping
      : Math.max(0, last.end - first.start - totals.awake)
    const hasStages = sessions.some(session => session.stages.length)
    const hasNamedStages = totals.deep + totals.rem + totals.light + totals.sleeping > 0
    const minutes = ms => Math.round(ms / 60000)
    const durationMinutes = minutes(asleep)
    const completedStages = hasNamedStages && !apple
      ? attachSleepGapsToNearestStage(stages, first.start, last.end)
      : stages
    const completedTotals = roundedStageMinutes(completedStages, apple ? minutes(totals.deep + totals.rem + totals.light) : durationMinutes)
    return {
      ...first,
      date: last.date,
      end: last.end,
      endZoneOffsetSeconds: last.endZoneOffsetSeconds,
      wakeTime: last.wakeTime,
      sessions,
      stages: hasStages ? completedStages : [],
      durationMinutes,
      deepMinutes: hasNamedStages ? completedTotals.deep : null,
      remMinutes: hasNamedStages ? completedTotals.rem : null,
      lightMinutes: hasNamedStages ? completedTotals.light : null,
      awakeMinutes: hasStages ? completedTotals.awake : null,
      sleepEfficiency: hasStages && asleep + totals.awake > 0 ? Math.round(100 * asleep / (asleep + totals.awake)) : null,
    }
  }).sort((a, b) => a.end - b.end)
}
