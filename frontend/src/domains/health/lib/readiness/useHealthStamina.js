import { useEffect, useMemo, useState } from 'react'
import { todayISO } from '@shared/lib/i18n/format.js'
import { useStore } from '@store/core/useStore.js'
import { fetchHealthStamina } from '../../platform/health-api.js'
import { computeLocalStaminaReport } from './stamina-model.js'
import {
  isHealthCacheFresh,
  makeHealthCacheKey,
  readHealthCache,
  runDedupedHealthFetch,
  writeHealthCache,
} from './health-score-cache.js'

/**
 * Fetches backend stamina/load/calorie report (/api/health-metrics/stamina) in live mode
 * with account/date-scoped stale-while-revalidate caching so data never flashes empty/zero,
 * refreshing silently in the background and falling back cleanly offline.
 */
export function useHealthStamina(S, { iso = todayISO(), enabled = true, refresh = 0 } = {}) {
  const account = useStore(s => s.user?.id ?? s.user?.uid ?? null)
  const cacheKey = makeHealthCacheKey('stamina', account, iso)
  const [remote, setRemote] = useState(() => {
    const cached = readHealthCache(cacheKey)
    return cached?.value?.ok ? { iso, account, data: cached.value } : null
  })

  useEffect(() => {
    const cached = readHealthCache(cacheKey)
    if (cached?.value?.ok) {
      setRemote(prev => (prev?.iso === iso && prev?.account === account && prev.data === cached.value)
        ? prev
        : { iso, account, data: cached.value })
    }
  }, [cacheKey, iso, account])

  useEffect(() => {
    if (!enabled) return
    const cached = readHealthCache(cacheKey)
    if (refresh === 0 && isHealthCacheFresh(cached)) return
    let alive = true
    runDedupedHealthFetch(cacheKey, () => fetchHealthStamina({ date: iso }))
      .then(res => {
        if (alive && res?.ok) {
          writeHealthCache(cacheKey, res)
          setRemote({ iso, account, data: res })
        }
      })
      .catch(() => {
        // Preserve cached/previous report on network failure
      })
    return () => { alive = false }
  }, [iso, enabled, refresh, account, cacheKey])

  const localFallback = useMemo(() => computeLocalStaminaReport(S || {}, iso), [S, iso])
  const remoteMatch = enabled && remote?.iso === iso && remote?.account === account ? remote.data : null

  // Prefer backend report when it has equal or richer score/data; keep live local workout edits visible
  const data = remoteMatch && (remoteMatch.score != null || localFallback.score == null)
    ? remoteMatch
    : localFallback

  return { data, fromBackend: Boolean(remoteMatch && data === remoteMatch) }
}
