import { useEffect, useState } from 'react'
import { fmtDur, fmtNum } from '@shared/lib/i18n/format.js'
import Icon from '@shared/ui/Icon.jsx'
import { fetchHealthDetailRecords } from '@domains/health/platform/health-detail-data.js'
import { canReadHealthProvider, getProviderStatus, HEALTH_PROVIDERS, loadHealthConfig, readProviderVitals } from '@domains/health/platform/health-provider.js'
import { recordTime, sleepDays } from '@domains/health/model/provider-records.js'
import { workoutDay } from '../../lib/history/history.js'
import './workout-report-overview.css'

export default function WorkoutReportHealth({ workout, isFa, energy }) {
  const date = workoutDay(workout)
  const start = Number(workout.start)
  const end = Number(workout.end)
  const key = `${date}:${start}:${end}`
  const [snapshot, setSnapshot] = useState(null)

  useEffect(() => {
    if (!date) return
    let cancelled = false
    async function read() {
      const [status, config] = await Promise.all([getProviderStatus(), loadHealthConfig()])
      if (status.provider !== HEALTH_PROVIDERS.HEALTH_CONNECT || !canReadHealthProvider(status) || !config.on) return
      const hasWindow = Number.isFinite(start) && Number.isFinite(end) && start > 0 && end > start
      const [sleep, steps, vitals] = await Promise.all([
        fetchHealthDetailRecords({ date, type: 'sleep', limit: 70, historyDays: 2 }).catch(() => null),
        fetchHealthDetailRecords({ date, type: 'steps', limit: 1 }).catch(() => null),
        hasWindow ? readProviderVitals({ startTime: start, endTime: end, fields: ['heartRate'] }).catch(() => null) : null,
      ])
      const nights = Object.values(sleep?.history ?? {})
      const sleepRecords = nights.length ? nights : (sleep?.records ?? [])
      const eligibleSleep = start > 0
        ? sleepRecords.flatMap(row => {
          const parts = row.sessions?.length ? row.sessions : [row]
          const beforeTraining = parts.filter(part => part.end > 0 && part.end <= start && start - part.end < 86400000)
          return beforeTraining.length && beforeTraining.length === parts.length ? [row]
            : sleepDays(beforeTraining)
        })
        : sleepRecords.filter(row => row.date === date)
      const lastSleep = eligibleSleep.filter(row => row.durationMinutes > 0).sort((a, b) => b.end - a.end)[0]
      const bpm = (vitals?.heartRate ?? [])
        .filter(sample => recordTime(sample) >= start && recordTime(sample) <= end)
        .map(sample => Number(sample.bpm)).filter(value => Number.isFinite(value) && value > 0)
      if (!cancelled) setSnapshot({
        key, sleepMinutes: lastSleep?.durationMinutes,
        steps: steps?.records?.find(row => row.date === date)?.steps,
        bpm: bpm.length ? Math.round(bpm.reduce((sum, value) => sum + value, 0) / bpm.length) : null,
      })
    }
    read().catch(() => {})
    return () => { cancelled = true }
  }, [date, start, end, key])

  const data = snapshot?.key === key ? snapshot : null
  const metrics = [
    data?.sleepMinutes > 0 && ['moon', isFa ? 'خواب پیش از تمرین' : 'Sleep before training', fmtDur(data.sleepMinutes * 60000)],
    Number.isFinite(data?.steps) && data.steps >= 0 && ['figureRun', isFa ? 'قدم‌های همان روز' : 'Steps that day', fmtNum(data.steps)],
    data?.bpm > 0 && ['heart', isFa ? 'میانگین ضربان حین تمرین' : 'Average workout heart rate', `${fmtNum(data.bpm)} bpm`],
  ].filter(Boolean)
  if (!metrics.length) return null

  return <section className="workout-recap-card">
    <header className="workout-recap-heading">
      <h3>{isFa ? 'وضعیت سلامتی' : 'Health snapshot'}</h3>
      <span className="small muted" dir="ltr">Health Connect</span>
    </header>
    <dl className="workout-recap-health">
      {metrics.map(([icon, label, value]) => <div key={icon}>
        <dt><Icon name={icon} />{label}</dt>
        <dd>{value}</dd>
      </div>)}
      {energy >= 1 && energy <= 5 && <div>
        <dt><Icon name="bolt" />{isFa ? 'انرژی ثبت‌شده در یادداشت روز' : 'Energy from your daily note'}</dt>
        <dd>{fmtNum(energy)} / {fmtNum(5)}</dd>
      </div>}
    </dl>
  </section>
}
