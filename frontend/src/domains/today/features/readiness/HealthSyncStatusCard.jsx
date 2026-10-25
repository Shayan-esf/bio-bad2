import { useState, useEffect } from 'react'
import { useStore } from '../../../../store/core/useStore.js'
import { t, useLang, baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { fmtNum, todayISO } from '../../../../lib/i18n/format.js'
import { sleepOf } from '../../../../lib/sleep/sleep-model.js'
import { readinessOf } from '../../../../lib/readiness/readiness-model.js'
import {
  healthStatus,
  loadHealth,
  enableHealth,
  syncBiometricsToStore,
} from '../../../../lib/app/health-sync.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'

export default function HealthSyncStatusCard() {
  useLang()
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)

  const [syncing, setSyncing] = useState(false)
  const [healthInfo, setHealthInfo] = useState({ on: false, granted: false })
  const [syncMessage, setSyncMessage] = useState(null)

  useEffect(() => {
    let alive = true
    async function checkStatus() {
      try {
        const [h, st] = await Promise.all([loadHealth(), healthStatus()])
        if (alive) {
          setHealthInfo({
            on: !!h?.on,
            granted: !!st?.granted,
            at: h?.at || null,
          })
        }
      } catch {
        if (alive) setHealthInfo({ on: false, granted: false })
      }
    }
    checkStatus()
    return () => { alive = false }
  }, [])

  const currentIso = todayISO()
  const currentReadiness = readinessOf(S, currentIso)
  const currentSleep = sleepOf(S, currentIso)

  const hasRestingHr = currentReadiness.restingHeartRate != null && currentReadiness.restingHeartRate > 0
  const hasHrv = currentReadiness.hrvRmssd != null && currentReadiness.hrvRmssd > 0
  const hasSleep = currentSleep.recorded && currentSleep.totalMinutes > 0

  const isConnected = healthInfo.on || (hasRestingHr || hasHrv)

  const handleConnect = async () => {
    setSyncing(true)
    setSyncMessage(null)
    try {
      const res = await enableHealth(S)
      if (res?.ok || res?.status === 'available') {
        setHealthInfo(prev => ({ ...prev, on: true, granted: true }))
        await syncBiometricsToStore(update)
        setSyncMessage(isFa ? 'اتصال برقرار شد و داده‌ها به‌روز شدند.' : t('Connected and biometrics synchronized.'))
      } else {
        setSyncMessage(isFa ? 'دسترسی داده نشد یا پشتیبانی نمی‌شود.' : t('Permission denied or unsupported.'))
      }
    } catch (err) {
      setSyncMessage(isFa ? 'خطا در ارتباط با حسگر.' : t('Failed to connect to sensor.'))
    } finally {
      setSyncing(false)
    }
  }

  const handleManualSync = async () => {
    setSyncing(true)
    setSyncMessage(null)
    try {
      const res = await syncBiometricsToStore(update)
      if (res?.ok) {
        setSyncMessage(isFa ? 'داده‌های زیستی با موفقیت همگام‌سازی شدند.' : t('Biometrics synchronized successfully.'))
      } else {
        setSyncMessage(isFa ? 'داده جدیدی از حسگر دریافت نشد.' : t('No new records from wearable sensor.'))
      }
    } catch {
      setSyncMessage(isFa ? 'خطا در همگام‌سازی داده‌ها.' : t('Sync failed.'))
    } finally {
      setSyncing(false)
    }
  }

  return (
    <section
      className="card p-4 sm:p-5 mb-4 rounded-3xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 shadow-xs text-start select-none transition-all"
      style={{ direction: isFa ? 'rtl' : 'ltr' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <div className="flex items-center gap-2.5">
          <CardIcon name="heart" tone={isConnected ? 'emerald' : 'blue'} size="sm" />
          <div>
            <h3 className="m-0 text-[13.5px] font-black text-[var(--label)] leading-tight">
              {t('Wearable Biometric Sync')}
            </h3>
            <span className="text-[11px] text-[var(--label-2)] block mt-0.5 font-medium">
              {t('Health Connect & Apple Health vitals feed')}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-black border ${
              isConnected
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
                : 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20'
            }`}
          >
            {isConnected ? t('Sensor Connected') : t('Sensor Disconnected')}
          </span>
        </div>
      </div>

      {/* Metrics Row (With Data vs Without Data) */}
      <div className="grid grid-cols-3 gap-2 my-3">
        {/* 1. Resting Heart Rate */}
        <div className="p-2.5 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex flex-col justify-between">
          <div className="flex items-center gap-1 text-[11px] font-bold text-[var(--label-2)] mb-1">
            <Icon name="heart" size={13} style={{ color: '#EF4444' }} />
            <span>{t('Resting HR')}</span>
          </div>
          <div className="text-base font-black text-[var(--label)]">
            {hasRestingHr ? (
              <span>
                {isFa ? toPersianDigits(currentReadiness.restingHeartRate) : fmtNum(currentReadiness.restingHeartRate)}{' '}
                <span className="text-[10px] text-[var(--label-3)] font-normal">{isFa ? 'ضربان' : 'bpm'}</span>
              </span>
            ) : (
              <span className="text-xs text-[var(--label-3)] font-bold">{t('No data')}</span>
            )}
          </div>
        </div>

        {/* 2. HRV RMSSD */}
        <div className="p-2.5 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex flex-col justify-between">
          <div className="flex items-center gap-1 text-[11px] font-bold text-[var(--label-2)] mb-1">
            <Icon name="sparkles" size={13} style={{ color: '#10B981' }} />
            <span>{t('HRV RMSSD')}</span>
          </div>
          <div className="text-base font-black text-[var(--label)]">
            {hasHrv ? (
              <span>
                {isFa ? toPersianDigits(currentReadiness.hrvRmssd) : fmtNum(currentReadiness.hrvRmssd)}{' '}
                <span className="text-[10px] text-[var(--label-3)] font-normal">{isFa ? 'میلی‌ثانیه' : 'ms'}</span>
              </span>
            ) : (
              <span className="text-xs text-[var(--label-3)] font-bold">{t('No data')}</span>
            )}
          </div>
        </div>

        {/* 3. Sleep Duration */}
        <div className="p-2.5 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex flex-col justify-between">
          <div className="flex items-center gap-1 text-[11px] font-bold text-[var(--label-2)] mb-1">
            <Icon name="moon" size={13} style={{ color: '#0284C7' }} />
            <span>{t('Sleep')}</span>
          </div>
          <div className="text-base font-black text-[var(--label)]">
            {hasSleep ? (
              <span>
                {isFa ? toPersianDigits(Math.round(currentSleep.totalMinutes / 60)) : fmtNum(Math.round(currentSleep.totalMinutes / 60))}{' '}
                <span className="text-[10px] text-[var(--label-3)] font-normal">{isFa ? 'ساعت' : 'hrs'}</span>
              </span>
            ) : (
              <span className="text-xs text-[var(--label-3)] font-bold">{t('Unrecorded')}</span>
            )}
          </div>
        </div>
      </div>

      {/* Description / Explainer */}
      <p className="text-[11.5px] text-[var(--label-2)] leading-relaxed m-0 font-medium mb-3">
        {isConnected
          ? (isFa
              ? 'شاخص‌های زیستی ضربان استراحت و HRV به صورت خودکار محاسبه و به ساعت دقیق ریکاوری و باتری متصل شده‌اند.'
              : t('Vitals, HRV, and sleep stages feed automatically into your daily central nervous system readiness score and precise recovery countdown.'))
          : (isFa
              ? 'بدون پایشگر، ساعت ریکاوری صرفاً یک برآورد الگوریتمی است. برای فعال‌سازی ساعت دقیق ریکاوری و محاسبه استرس عصب واگ، ساعت هوشمند یا حسگر Health Connect را متصل کنید.'
              : t('Without a wearable tracker, recovery time is an algorithmic estimate. Connect your smartwatch or Health Connect to unlock precise physiological recovery countdown hours.'))}
      </p>

      {/* Action / Sync Button */}
      <div className="flex items-center justify-between pt-2 border-t border-black/5 dark:border-white/5 flex-wrap gap-2">
        {isConnected ? (
          <button
            type="button"
            onClick={handleManualSync}
            disabled={syncing}
            className="px-3.5 py-2 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-3)] text-[var(--label)] text-xs font-black border border-black/10 dark:border-white/10 flex items-center gap-2 cursor-pointer transition-all active:scale-98 disabled:opacity-50"
          >
            <Icon name="arrowRotate" size={14} className={syncing ? 'animate-spin' : ''} />
            <span>{syncing ? t('Syncing...') : t('Sync Biometrics Now')}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleConnect}
            disabled={syncing}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white text-xs font-black shadow-md shadow-emerald-500/20 flex items-center gap-2 cursor-pointer transition-all active:scale-98 disabled:opacity-50"
          >
            <Icon name="bolt" size={14} />
            <span>{syncing ? t('Connecting...') : t('Connect Health Sensor')}</span>
          </button>
        )}

        {syncMessage && (
          <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
            {syncMessage}
          </span>
        )}
      </div>
    </section>
  )
}
