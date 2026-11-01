const fs = require('fs')
const path = require('path')

const BASE = 'src/domains/coaching'
const SRC = path.join(BASE, 'components/CoachBioPadBanner.jsx')
const lines = fs.readFileSync(SRC, 'utf8').split('\n')

if (!lines[22].startsWith('const STORAGE_KEY')) throw new Error('constants start shifted')
if (!lines[45].trim().startsWith('}')) throw new Error('constants end shifted')
if (!lines[127].includes('Adapter-resolved telemetry')) throw new Error('metrics start shifted')
if (!lines[393].includes('}, [profile.supplements')) throw new Error('metrics end shifted')

fs.mkdirSync(path.join(BASE, 'hooks'), { recursive: true })
fs.mkdirSync(path.join(BASE, 'constants'), { recursive: true })

// 1. constants
const consts = lines.slice(22, 46).join('\n') + '\n'
fs.writeFileSync(path.join(BASE, 'constants/biopad-cards.js'), consts)

// 2. metrics hook
const metricsBody = lines.slice(127, 394).join('\n')
const hook = `import { useMemo } from 'react'
import { todayISO } from '@shared/lib/i18n/format.js'
import { profileOf, calculateBMI, SUPPLEMENT_OPTIONS } from '@shared/lib/profile/profile-model.js'
import {
  sleepOf,
  calcSleepDurationMinutes,
  calculateSleepScore,
} from '../../health/lib/sleep/sleep-model.js'
import { calculateComprehensiveReadiness } from '../../health/lib/readiness/readiness-model.js'
import { resolveHealthTelemetry } from '../../health/model/health-telemetry-adapter.js'

export default function useBiopadMetrics({
  S,
  user,
  selectedTrainee,
  vitals,
  backendData,
  isConnected,
  statusInfo,
  healthConfig,
}) {
${metricsBody}

  return {
    telemetry,
    profile,
    readiness,
    sleepLog,
    sleepData,
    hydrationData,
    recoveryData,
    bodyCompData,
    heartRateData,
    stepsData,
    caffeineData,
    supplementsList,
  }
}
`
fs.writeFileSync(path.join(BASE, 'hooks/useBiopadMetrics.js'), hook)

// 3. rewrite parent
let out = lines.slice()
const replaceRange = (a, b, text) => out.splice(a - 1, b - a + 1, ...text.split('\n'))

replaceRange(
  128,
  394,
  `  const {
    telemetry,
    profile,
    readiness,
    sleepLog,
    sleepData,
    hydrationData,
    recoveryData,
    bodyCompData,
    heartRateData,
    stepsData,
    caffeineData,
    supplementsList,
  } = useBiopadMetrics({
    S,
    user,
    selectedTrainee,
    vitals,
    backendData,
    isConnected,
    statusInfo,
    healthConfig,
  })`
)

replaceRange(23, 46, '')
replaceRange(
  7,
  21,
  `import {
  healthStatus,
  loadHealth,
  readHealthAggregates,
  readHealthVitals,
} from '../../health/platform/health-sync.js'
import { fetchHealthLatest } from '../../health/platform/health-api.js'
import useBiopadMetrics from '../hooks/useBiopadMetrics.js'
import {
  AVAILABLE_METRIC_CARDS,
  DEFAULT_ACTIVE_CARDS,
  STORAGE_KEY,
  SUPPLEMENT_TONES,
} from '../constants/biopad-cards.js'

export { AVAILABLE_METRIC_CARDS }`
)
// drop now-unused react useMemo and todayISO imports
out[0] = `import { useState, useEffect } from 'react'`
const todayIdx = out.findIndex(l => l.includes("import { todayISO } from '@shared/lib/i18n/format.js'"))
if (todayIdx < 0) throw new Error('todayISO import missing')
out.splice(todayIdx, 1)

fs.writeFileSync(SRC, out.join('\n'))
console.log('parent lines:', out.length)
