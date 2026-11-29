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

export function sleepSessionMetrics(session) {
  const start = Number(session?.start)
  const end = Number(session?.end)
  if (!(start > 0 && end > start)) return null
  const date = healthRecordDate(end, session.endZoneOffsetSeconds ?? session.startZoneOffsetSeconds)
  if (!date) return null

  const totals = { deep: 0, rem: 0, light: 0, awake: 0, sleeping: 0 }
  const stages = []
  for (const stage of byMeasurementTime(session.stages, stage => Number(stage.start))) {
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
  const asleep = end - start - totals.awake
  const hasNamedStages = totals.deep + totals.rem + totals.light > 0
  return {
    ...session,
    start, end, date, stages,
    bedTime: clockTime(start, session.startZoneOffsetSeconds),
    wakeTime: clockTime(end, session.endZoneOffsetSeconds ?? session.startZoneOffsetSeconds),
    durationMinutes: minutes(asleep),
    deepMinutes: hasNamedStages ? minutes(totals.deep) : null,
    remMinutes: hasNamedStages ? minutes(totals.rem) : null,
    lightMinutes: hasNamedStages ? minutes(totals.light) : null,
    awakeMinutes: stages.length ? minutes(totals.awake) : null,
    sleepEfficiency: stages.length ? Math.round(100 * asleep / (end - start)) : null,
  }
}
