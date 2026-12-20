import { useEffect, useMemo, useState } from 'react'
import { todayISO } from '@shared/lib/i18n/format.js'
import { useStore } from '@store/core/useStore.js'
import { MOBILE } from '@app/lib/mobile.js'
import { fetchHealthSummary } from '../../platform/health-api.js'
import { getProviderStatus, loadHealthConfig, canReadHealthProvider } from '../../platform/health-provider.js'
import { readHealthSyncSnapshot } from '../../platform/health-sync-report.js'
import { dateBefore } from './readiness-pillars.js'
import { mergeHealthScoreData } from './health-overview.js'
import {
  isHealthCacheFresh,
  makeHealthCacheKey,
  readHealthCache,
  runDedupedHealthFetch,
  writeHealthCache,
} from './health-score-cache.js'

/**
 * Same dated inputs on Health and Recovery; no mock health readings enter the score.
 * Uses account/date-scoped stale-while-revalidate caching so returning to the page
 * renders the last good data immediately while refreshing in the background.
 */
export function useHealthScoreData(S, { iso = todayISO(), snapshot, enabled = true, refresh = 0 } = {}) {
  const account = useStore(s => s.user?.id ?? s.user?.uid ?? null)
  const summaryKey = makeHealthCacheKey('summary', account, iso)
  const deviceKey = makeHealthCacheKey('device', account, iso)

  const [remote, setRemote] = useState(() => {
    const cached = readHealthCache(summaryKey)
    return cached ? { iso, account, rows: Array.isArray(cached.value) ? cached.value : [] } : null
  })
  const [device, setDevice] = useState(() => {
    const cached = readHealthCache(deviceKey)
    return cached ? { account, iso, value: cached.value } : null
  })
  const [clock, setClock] = useState(Date.now)

  // Sync instantly from cache when switching account or date without wiping before checking cache
  useEffect(() => {
    const cachedSummary = readHealthCache(summaryKey)
    if (cachedSummary) {
      setRemote(prev => (prev?.iso === iso && prev?.account === account && prev.rows === cachedSummary.value)
        ? prev
        : { iso, account, rows: Array.isArray(cachedSummary.value) ? cachedSummary.value : [] })
    }
    const cachedDevice = readHealthCache(deviceKey)
    if (cachedDevice) {
      setDevice(prev => (prev?.iso === iso && prev?.account === account && prev.value === cachedDevice.value)
        ? prev
        : { account, iso, value: cachedDevice.value })
    }
  }, [summaryKey, deviceKey, iso, account])

  useEffect(() => {
    const tick = () => setClock(Date.now())
    const timer = setInterval(tick, 60_000)
    document.addEventListener('visibilitychange', tick)
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', tick) }
  }, [])

  useEffect(() => {
    if (!enabled) return
    const cached = readHealthCache(summaryKey)
    if (refresh === 0 && isHealthCacheFresh(cached)) return
    let alive = true
    runDedupedHealthFetch(summaryKey, () =>
      fetchHealthSummary({ fromDate: dateBefore(iso, 35), toDate: iso, limit: 36 })
    )
      .then(result => {
        if (!alive) return
        if (result?.ok && Array.isArray(result.summaries)) {
          writeHealthCache(summaryKey, result.summaries)
          setRemote({ iso, account, rows: result.summaries })
        } else if (!cached) {
          setRemote({ iso, account, rows: [] })
        }
      })
      .catch(() => {
        // Keep last cached/good data on transient network errors
        if (alive && !cached) setRemote({ iso, account, rows: [] })
      })
    return () => { alive = false }
  }, [iso, enabled, refresh, account, summaryKey])

  const useDevice = snapshot === undefined
  useEffect(() => {
    if (!enabled || !useDevice || !MOBILE) return
    const cached = readHealthCache(deviceKey)
    if (refresh === 0 && isHealthCacheFresh(cached)) return
    let alive = true
    runDedupedHealthFetch(deviceKey, () =>
      Promise.all([getProviderStatus(), loadHealthConfig()]).then(([status, config]) =>
        config?.on && canReadHealthProvider(status) ? readHealthSyncSnapshot(status) : null
      )
    )
      .then(value => {
        if (!alive) return
        if (value) writeHealthCache(deviceKey, value)
        setDevice({ account, iso, value })
      })
      .catch(() => {})
    return () => { alive = false }
  }, [enabled, useDevice, refresh, account, iso, deviceKey])

  const rows = remote?.iso === iso && remote?.account === account ? remote.rows : []
  const deviceVal = useDevice ? (device?.account === account && device?.iso === iso ? device.value : null) : snapshot
  const data = useMemo(() => enabled ? mergeHealthScoreData(S, rows, deviceVal, iso) : {}, [S, rows, deviceVal, iso, enabled])
  const hasMatch = remote?.iso === iso && remote?.account === account
  return { data, now: clock, loading: enabled && !hasMatch }
}
