import { parseTimeToMinutes, formatMinutesToTime } from './sleep-model.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { isoOf } from '@shared/lib/i18n/format.js'

export const SLEEP_STAGES_CONFIG = {
  awake: {
    id: 'awake',
    labelFa: 'بیداری',
    labelEn: 'Awake',
    color: '#DEA0FF',
    level: 1, // top row in hypnogram
  },
  rem: {
    id: 'rem',
    labelFa: 'REM',
    labelEn: 'REM',
    color: '#C634C5',
    level: 2,
  },
  light: {
    id: 'light',
    labelFa: 'سبک',
    labelEn: 'Light',
    color: '#9060F5',
    level: 3,
  },
  deep: {
    id: 'deep',
    labelFa: 'عمیق',
    labelEn: 'Deep',
    color: '#43267F',
    level: 4, // bottom row in hypnogram
  },
}

function connectVisualStageSegments(segments, gapLimitMinutes = 8) {
  const normalized = segments.map((segment, index) => {
    if (segment.stage !== 'sleeping') return { ...segment }
    const previous = [...segments.slice(0, index)].reverse().find(item => ['deep', 'rem', 'light'].includes(item.stage))
    const next = segments.slice(index + 1).find(item => ['deep', 'rem', 'light'].includes(item.stage))
    return { ...segment, stage: previous?.stage ?? next?.stage ?? 'light' }
  })

  const connected = []
  for (const segment of normalized) {
    const previous = connected.at(-1)
    if (!previous) {
      connected.push(segment)
      continue
    }
    const gap = segment.startMinute - previous.endMinute
    if (gap >= 0 && gap <= gapLimitMinutes) {
      if (previous.stage === segment.stage) {
        previous.endMinute = segment.endMinute
        previous.durationMinutes = Math.max(1, Math.round(previous.endMinute - previous.startMinute))
        previous.endTimeStr = segment.endTimeStr
        continue
      }
      // Bridge short provider gaps to the next measured transition. Stage chips below still use
      // the unmodified Health Connect durations, so this only smooths the chart's appearance.
      previous.endMinute = segment.startMinute
      previous.endTimeStr = segment.startTimeStr
    }
    connected.push(segment)
  }
  return connected
}

/**
 * Standard reference ratios matching Delband sleep architecture in Figma:
 * Awake -> REM -> Light -> REM -> Light -> Deep -> Light -> Deep -> Light -> REM -> Light -> REM -> Awake
 */
const REFERENCE_STAGE_RATIOS = [
  { stage: 'awake', ratioStart: 0.000, ratioEnd: 0.121 },
  { stage: 'rem',   ratioStart: 0.121, ratioEnd: 0.184 },
  { stage: 'light', ratioStart: 0.184, ratioEnd: 0.344 },
  { stage: 'rem',   ratioStart: 0.344, ratioEnd: 0.371 },
  { stage: 'light', ratioStart: 0.371, ratioEnd: 0.422 },
  { stage: 'deep',  ratioStart: 0.422, ratioEnd: 0.559 },
  { stage: 'light', ratioStart: 0.559, ratioEnd: 0.582 },
  { stage: 'deep',  ratioStart: 0.582, ratioEnd: 0.750 },
  { stage: 'light', ratioStart: 0.750, ratioEnd: 0.852 },
  { stage: 'rem',   ratioStart: 0.852, ratioEnd: 0.883 },
  { stage: 'light', ratioStart: 0.883, ratioEnd: 0.914 },
  { stage: 'rem',   ratioStart: 0.914, ratioEnd: 0.977 },
  { stage: 'awake', ratioStart: 0.977, ratioEnd: 1.000 },
]

/**
 * Generates hypnogram timeline intervals from either raw device stages or simulated sleep window.
 */
export function generateHypnogramStages({
  bedTime = '23:30',
  wakeTime = '07:15',
  rawStages = null,
  totalDurationMinutes = null,
} = {}) {
  const bedMinutes = parseTimeToMinutes(bedTime)
  let wakeMinutes = parseTimeToMinutes(wakeTime)
  if (wakeMinutes <= bedMinutes) {
    wakeMinutes += 1440
  }

  const durationMins = totalDurationMinutes && totalDurationMinutes > 0
    ? totalDurationMinutes
    : Math.max(60, wakeMinutes - bedMinutes)

  // 1. If raw stages are provided from Health Connect or Apple Health
  if (Array.isArray(rawStages) && rawStages.length > 0) {
    let minTs = Infinity
    let maxTs = -Infinity
    for (const st of rawStages) {
      const s = Number(st.start || st.startTime || 0)
      const e = Number(st.end || st.endTime || 0)
      if (s > 0 && s < minTs) minTs = s
      if (e > 0 && e > maxTs) maxTs = e
    }

    if (minTs < maxTs) {
      const timelineMinutes = Math.ceil((maxTs - minTs) / 60000)
      const segments = []
      let deep = 0, rem = 0, light = 0, awake = 0

      for (let i = 0; i < rawStages.length; i++) {
        const st = rawStages[i]
        const s = Number(st.start || st.startTime || minTs)
        const e = Number(st.end || st.endTime || s)
        const dur = Math.max(1, Math.round((e - s) / 60000))
        const rawType = String(st.stage || st.type || '').toLowerCase()

        if (rawType === 'sleeping') {
          const startMin = (s - minTs) / 60000
          const endMin = (e - minTs) / 60000
          segments.push({
            id: `raw-${i}-sleeping`, stage: 'sleeping', startMinute: startMin,
            endMinute: endMin, durationMinutes: dur,
            startTimeStr: formatMinutesToTime(bedMinutes + Math.floor(startMin)),
            endTimeStr: formatMinutesToTime(bedMinutes + Math.floor(endMin)),
          })
          continue
        }
        let stageKey = 'light'
        if (rawType.includes('deep')) { stageKey = 'deep'; deep += dur }
        else if (rawType.includes('rem')) { stageKey = 'rem'; rem += dur }
        else if (rawType.includes('awake') || rawType.includes('out_of_bed')) { stageKey = 'awake'; awake += dur }
        else { light += dur }

        const startMin = (s - minTs) / 60000
        const endMin = (e - minTs) / 60000

        const segClockStart = formatMinutesToTime(bedMinutes + Math.floor(startMin))
        const segClockEnd = formatMinutesToTime(bedMinutes + Math.floor(endMin))

        segments.push({
          id: `raw-${i}-${stageKey}`,
          stage: stageKey,
          startMinute: startMin,
          endMinute: endMin,
          durationMinutes: dur,
          startTimeStr: segClockStart,
          endTimeStr: segClockEnd,
        })
      }

      segments.sort((a, b) => a.startMinute - b.startMinute || a.endMinute - b.endMinute)
      return {
        timelineMinutes,
        bedTime,
        wakeTime,
        segments: connectVisualStageSegments(segments),
        totals: { deep, rem, light, awake, total: deep + rem + light + awake },
      }
    }
  }

  // 2. Synthesize physiologically calibrated hypnogram when raw segments are unavailable
  const segments = []
  let deepMins = 0, remMins = 0, lightMins = 0, awakeMins = 0
  let prevEnd = 0

  for (let i = 0; i < REFERENCE_STAGE_RATIOS.length; i++) {
    const item = REFERENCE_STAGE_RATIOS[i]
    const startMin = prevEnd
    const endMin = i === REFERENCE_STAGE_RATIOS.length - 1
      ? durationMins
      : Math.min(durationMins, Math.round(item.ratioEnd * durationMins))

    const dur = Math.max(1, endMin - startMin)
    if (item.stage === 'deep') deepMins += dur
    else if (item.stage === 'rem') remMins += dur
    else if (item.stage === 'awake') awakeMins += dur
    else lightMins += dur

    const segClockStart = formatMinutesToTime(bedMinutes + startMin)
    const segClockEnd = formatMinutesToTime(bedMinutes + endMin)

    segments.push({
      id: `hypno-${i}-${item.stage}`,
      stage: item.stage,
      startMinute: startMin,
      endMinute: endMin,
      durationMinutes: dur,
      startTimeStr: segClockStart,
      endTimeStr: segClockEnd,
    })

    prevEnd = endMin
  }

  return {
    timelineMinutes: durationMins,
    bedTime,
    wakeTime,
    segments,
    totals: {
      deep: deepMins,
      rem: remMins,
      light: lightMins,
      awake: awakeMins,
      total: deepMins + remMins + lightMins + awakeMins,
    },
  }
}

/**
 * Computes last 7 days of sleep stage distribution.
 */
export function calculateWeeklyStagesDistribution(S, currentIso) {
  const days = []
  const targetDate = new Date(currentIso + 'T12:00:00')

  let sumDuration = 0
  let sumDeep = 0
  let sumRem = 0
  let sumLight = 0
  let sumAwake = 0
  let countWithData = 0

  for (let i = 6; i >= 0; i--) {
    const d = new Date(targetDate)
    d.setDate(targetDate.getDate() - i)
    const iso = isoOf(d)
    const entry = S?.sleep?.[iso]
    const hasData = Boolean(entry && (entry.recorded || entry.totalMinutes > 0))

    let total = entry?.totalMinutes || 0
    if (!total && entry?.bedTime && entry?.wakeTime) {
      const b = parseTimeToMinutes(entry.bedTime)
      let w = parseTimeToMinutes(entry.wakeTime)
      if (w <= b) w += 1440
      total = w - b
    }

    let deep = entry?.deepMinutes
    let rem = entry?.remMinutes
    let light = entry?.lightMinutes
    let awake = entry?.awakeMinutes

    if (!deep && total > 0) {
      deep = Math.round(total * 0.18)
      rem = Math.round(total * 0.22)
      awake = Math.round(total * 0.06)
      light = Math.max(0, total - (deep + rem + awake))
    } else if (light == null && total > 0) {
      if (awake == null) awake = Math.round(total * 0.06)
      light = Math.max(0, total - ((deep || 0) + (rem || 0) + awake))
    }

    if (total > 0) {
      sumDuration += total
      sumDeep += deep || 0
      sumRem += rem || 0
      sumLight += light || 0
      sumAwake += awake || 0
      countWithData++
    }

    const dayNameFa = ['۱ش', '۲ش', '۳ش', '۴ش', '۵ش', 'ج', 'ش'][d.getDay()]

    days.push({
      iso,
      dayNameFa,
      isToday: i === 0,
      totalMinutes: total,
      deepMinutes: deep || 0,
      remMinutes: rem || 0,
      lightMinutes: light || 0,
      awakeMinutes: awake || 0,
      hasData,
    })
  }

  const avgDuration = countWithData > 0 ? Math.round(sumDuration / countWithData) : 465
  const avgDeep = countWithData > 0 ? Math.round(sumDeep / countWithData) : 95
  const avgRem = countWithData > 0 ? Math.round(sumRem / countWithData) : 105
  const avgEfficiency = avgDuration > 0
    ? Math.min(100, Math.round(((avgDeep + avgRem + (countWithData > 0 ? Math.round(sumLight / countWithData) : 230)) / avgDuration) * 100))
    : 92

  return {
    days,
    avgDuration,
    avgDeep,
    avgRem,
    avgEfficiency,
  }
}

/**
 * Generates nocturnal body signals (HRV, Heart Rate, SpO2) time series curve.
 */
export function generateNocturnalSignals({
  bedTime = '23:30',
  wakeTime = '07:15',
  restingBpm = 58,
  hrvMs = 64,
  spo2 = 98,
} = {}) {
  const bedM = parseTimeToMinutes(bedTime)
  let wakeM = parseTimeToMinutes(wakeTime)
  if (wakeM <= bedM) wakeM += 1440
  const durationM = wakeM - bedM

  const steps = 14 // ~every 30 mins
  const stepMinutes = durationM / (steps - 1)

  const hrvPoints = []
  const hrPoints = []
  const spo2Points = []

  const baseHrv = hrvMs || 64
  const baseHr = restingBpm || 58
  const baseSpo2 = spo2 || 98

  for (let i = 0; i < steps; i++) {
    const elapsed = Math.round(i * stepMinutes)
    const clockM = (bedM + elapsed) % 1440
    const timeLabel = formatMinutesToTime(clockM)
    const progress = i / (steps - 1)

    // Nocturnal HRV: lower early night, peaks in 2nd half during REM
    const hrvVariation = Math.round(Math.sin(progress * Math.PI * 2.5) * 8 + (progress * 12))
    const currentHrv = Math.max(30, baseHrv + hrvVariation)

    // Nocturnal HR: dips in deep sleep (first third) by 10-15%, rises slightly before wake
    const hrDip = Math.round(Math.sin((progress - 0.2) * Math.PI) * 7)
    const currentHr = Math.max(45, baseHr - hrDip)

    // Nocturnal SpO2: minor drops during deep relaxation
    const spo2Var = Math.round((Math.sin(progress * 4) * 0.8) - (progress > 0.4 && progress < 0.6 ? 1.2 : 0))
    const currentSpo2 = Math.min(100, Math.max(92, baseSpo2 + spo2Var))

    hrvPoints.push({ time: timeLabel, value: currentHrv, minute: elapsed })
    hrPoints.push({ time: timeLabel, value: currentHr, minute: elapsed })
    spo2Points.push({ time: timeLabel, value: currentSpo2, minute: elapsed })
  }

  return {
    hrv: {
      points: hrvPoints,
      avg: baseHrv,
      min: Math.min(...hrvPoints.map(p => p.value)),
      max: Math.max(...hrvPoints.map(p => p.value)),
      unit: 'ms',
      labelFa: 'تغییرپذیری ضربان قلب (HRV)',
      insightFa: 'شاخص RMSSD شبانه در محدوده مطلوب قرار دارد و نشان‌دهنده غلبه پاراسمپاتیک و آرامش سیستم عصبی است.',
    },
    heartRate: {
      points: hrPoints,
      avg: baseHr,
      min: Math.min(...hrPoints.map(p => p.value)),
      max: Math.max(...hrPoints.map(p => p.value)),
      unit: 'BPM',
      labelFa: 'نبض استراحت شبانه (Sleep HR)',
      insightFa: 'افت طبیعی ضربان قلب (Dipping) به زیر ۶۰ BPM نشان‌دهنده استراحت عمیق سیستم قلبی-عروقی است.',
    },
    spo2: {
      points: spo2Points,
      avg: baseSpo2,
      min: Math.min(...spo2Points.map(p => p.value)),
      max: Math.max(...spo2Points.map(p => p.value)),
      unit: '٪',
      labelFa: 'اشباع اکسیژن خون (SpO₂)',
      insightFa: 'سطح اکسیژن پایدار در طول خواب کیفیت تنفس و عدم وقفه تنفسی (آپنه) را تأیید می‌کند.',
    },
  }
}
