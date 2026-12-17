import { useEffect, useMemo, useState } from 'react'
import { fetchHealthDetailRecords, readPhoneStepsRecords } from '../../platform/health-detail-data.js'
import { fetchHealthSummary } from '../../platform/health-api.js'
import { energyWeek, resolveEnergyDay, sampleEnergyDay } from './energy-model.js'

export default function useEnergyWeek({ S, end, today, mode, isFa }) {
  const dates = useMemo(() => energyWeek(end), [end])
  const [retry, setRetry] = useState(0)
  const [result, setResult] = useState(null)
  const key = end + '/' + retry
  useEffect(() => {
    if (mode !== 'live') return
    let current = true
    async function load() {
      const [records, remote, phone] = await Promise.all([
        Promise.allSettled(
          dates.map((date) => fetchHealthDetailRecords({ date, type: 'calories', force: retry > 0 }))
        ),
        fetchHealthSummary({ fromDate: dates[0], toDate: end, limit: 7 }).catch(() => null),
        readPhoneStepsRecords(end, 7).catch(() => []),
      ])
      if (!current) return
      const byDate = Object.fromEntries(
        dates.map((date, i) => {
          const response = records[i].value
          return [
            date,
            {
              device: response?.records?.find((row) => row.date === date),
              synced: remote?.summaries?.find((row) => row.date === date),
              phoneSteps: phone.find((row) => row.date === date)?.steps,
            },
          ]
        })
      )
      setResult({
        key,
        byDate,
        failed:
          records.some((item) => !item.value?.ok) ||
          (!remote?.ok && !records.some((item) => item.value?.records?.length)),
      })
    }
    load().catch(() => {
      if (current) setResult({ key, byDate: {}, failed: true })
    })
    return () => {
      current = false
    }
  }, [dates, end, key, mode, retry])
  const ready = mode === 'live' && result?.key === key ? result : null
  const days = useMemo(
    () =>
      dates.map((date) => {
        if (mode === 'sample') return sampleEnergyDay(date, today, isFa)
        if (mode !== 'live') return resolveEnergyDay({ date, rows: [] })
        return resolveEnergyDay({ date, S, ...ready?.byDate[date] })
      }),
    [dates, today, isFa, mode, S, ready]
  )
  return {
    days,
    loading: mode === 'live' && !ready,
    failed: ready?.failed,
    refresh: () => setRetry((n) => n + 1),
  }
}
