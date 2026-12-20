import { useState, useMemo, useEffect } from 'react'
import { useStore } from '@store/core/useStore.js'
import { t, useLang, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { fmtNum, todayISO } from '@shared/lib/i18n/format.js'
import { MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'
import { scoreTime } from '../../../health/lib/readiness/readiness-pillars.js'
import { calculateRecoveryTimeState } from '../../../health/lib/readiness/readiness-model.js'
import { enableHealth, syncBiometricsToStore } from '../../../health/platform/health-sync.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

export default function RecoveryTimeCountdownCard({ targetIso = todayISO(), scoreData } = {}) {
  useLang()
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const [now, setNow] = useState(Date.now)
  const [connecting, setConnecting] = useState(false)
  const [connectMessage, setConnectMessage] = useState(null)

  useEffect(() => {
    const refresh = () => setNow(Date.now())
    const timer = setInterval(refresh, 60_000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  const state = useMemo(() => calculateRecoveryTimeState(targetIso === todayISO() ? (scoreData || S) : { ...(scoreData || S), active: null }, scoreTime(targetIso, now)), [S, scoreData, now, targetIso])

  const handleConnect = async () => {
    setConnecting(true)
    setConnectMessage(null)
    try {
      const res = await enableHealth(S)
      if (res?.ok || res?.status === 'available') {
        await syncBiometricsToStore(update)
        setConnectMessage(t("Synced. Health data informs general readiness."))
      } else {
        setConnectMessage(t("Connection could not be established; permission denied or unsupported."))
      }
    } catch {
      setConnectMessage(t("Error connecting to health sensor."))
    } finally {
      setConnecting(false)
    }
  }

  const { status, rangeMinHours, rangeMaxHours, limitingMuscle, hasBiometrics, hasSoreness } = state
  const range = status !== 'recovering' ? null : rangeMinHours === rangeMaxHours
    ? fmtNum(rangeMaxHours)
    : `${fmtNum(rangeMinHours)}–${fmtNum(rangeMaxHours)}`
  const muscle = limitingMuscle ? t(MUSCLE_NAME[limitingMuscle] || limitingMuscle) : null

  return (
    <section className="card p-4.5 sm:p-5 mb-4 rounded-3xl bg-gradient-to-br from-indigo-500/[0.07] via-[var(--surface)] to-[var(--surface)] border border-indigo-500/20 dark:border-indigo-400/20 text-start shadow-xs" style={{ direction: isFa ? 'rtl' : 'ltr' }}>
      <div className="flex items-center justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-2.5">
          <CardIcon name="timer" tone="blue" size="sm" />
          <h3 className="m-0 text-[14px] font-black text-[var(--label)]">{t("Estimated muscle recovery time")}</h3>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[10.5px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-300">
          {t("Estimated")}
        </span>
      </div>

      <div className="p-3.5 rounded-2xl bg-white dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.05]">
        {status === 'recovering' ? (
          <>
            <span className="text-[11px] font-bold text-[var(--label-2)]">{t("Until modeled fatigue is low")}</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span dir="ltr" className="text-indigo-600 dark:text-indigo-400 text-3xl font-black tabular-nums">{range}</span>
              <span className="text-sm font-bold text-[var(--label-2)]">{t("hours approx.")}</span>
            </div>
            <div className="mt-2 text-xs text-[var(--label-2)]">
              {t("Longest estimated recovery:")} <strong className="text-[var(--label)]">{muscle}</strong>
            </div>
          </>
        ) : (
          <div className="text-base font-black text-[var(--label)]">
            {status === 'active'
              ? (t("Workout in progress"))
              : status === 'unknown'
                ? (t("Insufficient recorded training data"))
                : (t("Low estimated muscle fatigue"))}
          </div>
        )}
        <p className="text-[11.5px] text-[var(--label-2)] leading-relaxed mt-2 mb-0">
          {t("Based on recorded workouts, effort and muscles involved, assuming no new training. This is not a guarantee of full recovery or clearance to train.")}
        </p>
        {hasSoreness && <p className="mt-2 mb-0 text-xs font-medium text-amber-700 dark:text-amber-300">{t("Moderate or severe soreness reported; do not rely on the time estimate alone.")}</p>}
      </div>

      <div className="mt-3 flex items-start gap-2 text-[11.5px] text-[var(--label-2)]">
        <Icon name="info" size={16} className="shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <p className="m-0 leading-relaxed">{t("Sleep, HRV and resting heart rate inform general readiness; they do not directly measure the recovery time of individual muscles.")}</p>
          {!hasBiometrics && <button type="button" onClick={handleConnect} disabled={connecting} className="mt-2 text-indigo-600 dark:text-indigo-300 font-bold cursor-pointer disabled:opacity-50">{connecting ? (t("Connecting...")) : (t("Connect health data"))}</button>}
          {connectMessage && <p role="status" className="mt-2 mb-0">{connectMessage}</p>}
        </div>
      </div>
    </section>
  )
}
