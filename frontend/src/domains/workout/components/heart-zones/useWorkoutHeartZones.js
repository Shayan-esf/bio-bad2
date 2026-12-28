import { useEffect, useMemo, useState } from 'react'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { fetchHealthRecords } from '@domains/health/platform/health-api.js'
import { MOBILE } from '@app/lib/mobile.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import { generateMockZones } from './generate-mock-zones.js'
import { summarizeHeartRecords } from './heart-records.js'

/* Everything the heart-zone card knows about a workout: the telemetry fetched for its exact time
   window, and on a dev/admin screen a plausible mock when nothing was synced. */
export function useWorkoutHeartZones({ workout }) {
  const isFa = baseLang(getLang()) === 'fa'
  const [loading, setLoading] = useState(true)
  const [realStats, setRealStats] = useState(null)
  const [showConnectModal, setShowConnectModal] = useState(false)

  // Only allow synthetic preview zones during local dev (never on Capacitor mobile or production builds)
  const isDevOrAdmin = useMemo(() => {
    if (MOBILE || typeof window === 'undefined') return false
    return isLocalhost() || (import.meta.env?.DEV === true && window.location.search.includes('mock=1'))
  }, [])

  const workoutDurationSec = useMemo(() => {
    if (workout?.end && workout?.start && workout.end > workout.start) {
      return Math.round((workout.end - workout.start) / 1000)
    }
    return 3000 // 50 min fallback
  }, [workout])

  // Fetch telemetry records for the exact workout time window
  useEffect(() => {
    let mounted = true
    const start = Number(workout?.start)
    const end = Number(workout?.end)

    if (!start || !end || end <= start) {
      setLoading(false)
      return
    }

    setLoading(true)
    fetchHealthRecords({
      type: 'heart_rate',
      fromTime: start,
      toTime: end,
      limit: 200
    })
      .then(res => {
        if (!mounted) return
        if (res?.ok && Array.isArray(res.records) && res.records.length > 5) {
          const records = res.records
          const dMin = Math.round(workoutDurationSec / 60)
          setRealStats(summarizeHeartRecords(records, dMin))
        } else {
          setRealStats(null)
        }
      })
      .catch(() => {
        if (mounted) setRealStats(null)
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [workout, workoutDurationSec])

  // Determine active data source
  const hasRealData = Boolean(realStats && realStats.zones?.length)
  const isMockActive = !hasRealData && isDevOrAdmin
  const activeData = useMemo(() => {
    if (hasRealData) return realStats
    if (isMockActive) return generateMockZones(workoutDurationSec)
    return null
  }, [hasRealData, isMockActive, realStats, workoutDurationSec])

  // Find dominant zone
  const dominantZone = useMemo(() => {
    if (!activeData?.zones?.length) return null
    return [...activeData.zones].sort((a, b) => b.percent - a.percent)[0]
  }, [activeData])

  // Donut chart segments
  const donutSegments = useMemo(() => {
    if (!activeData?.zones?.length) return []
    return activeData.zones.map(z => ({
      id: z.id,
      color: z.color,
      percentage: z.percent,
      value: z.minutes,
      label: isFa ? z.nameFa : z.nameEn
    }))
  }, [activeData, isFa])

  return { isFa, loading, showConnectModal, setShowConnectModal, activeData, isMockActive, dominantZone, donutSegments }
}
