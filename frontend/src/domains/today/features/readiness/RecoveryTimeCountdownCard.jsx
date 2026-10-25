import { useState, useMemo } from 'react'
import { useStore } from '../../../../store/core/useStore.js'
import { t, useLang, baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { fmtNum } from '../../../../lib/i18n/format.js'
import { calculateRecoveryTimeState } from '../../../../lib/readiness/readiness-model.js'
import {
  enableHealth,
  syncBiometricsToStore,
} from '../../../../lib/app/health-sync.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'

export default function RecoveryTimeCountdownCard() {
  useLang()
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)

  const [connecting, setConnecting] = useState(false)
  const [connectMessage, setConnectMessage] = useState(null)

  const recoveryState = useMemo(() => {
    return calculateRecoveryTimeState(S, Date.now())
  }, [S])

  const handleConnect = async () => {
    setConnecting(true)
    setConnectMessage(null)
    try {
      const res = await enableHealth(S)
      if (res?.ok || res?.status === 'available') {
        await syncBiometricsToStore(update)
        setConnectMessage(
          isFa
            ? 'پایشگر با موفقیت متصل شد؛ داده‌های واقعی اعمال شدند.'
            : t('Wearable connected; real biometric calculations active.')
        )
      } else {
        setConnectMessage(
          isFa
            ? 'اتصال برقرار نشد؛ مجوز دسترسی داده نشد یا پشتیبانی نمی‌شود.'
            : t('Connection could not be established; permission denied or unsupported.')
        )
      }
    } catch {
      setConnectMessage(
        isFa
          ? 'خطا در ارتباط با حسگر سلامت.'
          : t('Error connecting to health sensor.')
      )
    } finally {
      setConnecting(false)
    }
  }

  const {
    hoursRemaining,
    totalWindowHours,
    elapsedHours,
    isFullyRecovered,
    hasBiometrics,
  } = recoveryState

  const progressPct = totalWindowHours > 0
    ? Math.min(100, Math.round((elapsedHours / totalWindowHours) * 100))
    : 100

  return (
    <section
      className="card p-4.5 sm:p-5 mb-4 rounded-3xl bg-gradient-to-br from-indigo-500/[0.07] via-[var(--surface)] to-[var(--surface)] border border-indigo-500/20 dark:border-indigo-400/20 text-start shadow-xs select-none"
      style={{ direction: isFa ? 'rtl' : 'ltr' }}
    >
      {/* 1. Header */}
      <div className="flex items-center justify-between mb-3.5 flex-wrap gap-2">
        <div className="flex items-center gap-2.5">
          <CardIcon name="timer" tone={hasBiometrics ? 'emerald' : 'amber'} size="sm" />
          <div>
            <h3 className="m-0 text-[14px] font-black text-[var(--label)] leading-tight">
              {isFa ? 'ساعت و زمان دقیق ریکاوری (Recovery Time)' : t('Biological Recovery Time')}
            </h3>
            <span className="text-[11px] text-[var(--label-2)] block mt-0.5 font-medium">
              {isFa
                ? 'مدت زمان لازم برای بازسازی سیستم عصبی مرکزی و عضلات'
                : t('Time required for CNS and muscle recovery')}
            </span>
          </div>
        </div>

        {/* Sensor State Badge */}
        <span
          className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-black border flex items-center gap-1 ${
            hasBiometrics
              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
              : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              hasBiometrics ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
            }`}
          />
          {isFa ? (recoveryState.pillFa || recoveryState.pill) : (recoveryState.pill || recoveryState.pillFa)}
        </span>
      </div>

      {/* 2. Main Countdown / Hours Display */}
      <div className="p-3.5 rounded-2xl bg-white dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.05] shadow-2xs mb-3">
        <div className="flex items-baseline justify-between flex-wrap gap-2">
          <div>
            <span className="text-[11px] font-bold text-[var(--label-2)] block mb-1">
              {isFa ? 'وضعیت بازیابی بیولوژیک' : t('Biological Recovery Status')}
            </span>
            <div className="text-xl sm:text-2xl font-black text-[var(--label)] tracking-tight flex items-baseline gap-2">
              {isFullyRecovered ? (
                <span className="text-emerald-600 dark:text-emerald-400">
                  {isFa ? 'آماده برای جلسه تمرینی بعدی' : t('Ready for Next Session')}
                </span>
              ) : (
                <>
                  <span className="text-indigo-600 dark:text-indigo-400 font-mono text-3xl">
                    {isFa ? toPersianDigits(hoursRemaining) : fmtNum(hoursRemaining)}
                  </span>
                  <span className="text-[13px] text-[var(--label-2)] font-bold">
                    {isFa ? 'ساعت تا بازیابی کامل' : t('hours to full recovery')}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="text-end">
            <span className="text-[11px] font-bold text-[var(--label-2)] block mb-1">
              {isFa ? 'میزان پیشرفت ریکاوری' : t('Recovery Progress')}
            </span>
            <span className="text-base font-black text-indigo-600 dark:text-indigo-400">
              {isFa ? toPersianDigits(progressPct) : fmtNum(progressPct)}%
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-2 rounded-full bg-black/5 dark:bg-white/5 overflow-hidden mt-3">
          <div
            className="h-full rounded-full transition-all duration-700 bg-gradient-to-r from-indigo-500 to-emerald-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* 3. The Core Educational & Motivational Prompt (Without Tracker vs With Tracker) */}
      {!hasBiometrics ? (
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/[0.12] via-orange-500/[0.08] to-amber-500/[0.04] border border-amber-500/25 dark:border-amber-400/20 text-start">
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0 mt-0.5">
              <Icon name="bolt" size={17} />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="m-0 text-[12.5px] font-black text-[var(--label)]">
                {isFa
                  ? 'ساعت دقیق ریکاوری فقط با پایشگر سلامت به دست می‌آید!'
                  : t('Precise recovery countdown requires a health tracker!')}
              </h4>
              <p className="text-[11.5px] text-[var(--label-2)] leading-relaxed mt-1 mb-2.5 font-medium">
                {isFa
                  ? 'عدد فعلی یک برآورد الگوریتمی بر اساس حجم تمرین است. برای به دست آوردن ساعت واقعی ریکاوری بدن، سنجش خستگی عصب واگ و پایان فاز خستگی سیستم عصبی، ساعت هوشمند یا حسگر Google Health Connect / Apple Health را متصل کنید.'
                  : t('The current number is an algorithmic baseline estimate. Accurate autonomic recovery and CNS rest calculation requires live HRV and resting heart rate data from your smartwatch.')}
              </p>

              <button
                type="button"
                onClick={handleConnect}
                disabled={connecting}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-600 hover:to-indigo-700 text-white text-xs font-black shadow-md shadow-indigo-500/20 flex items-center gap-1.5 cursor-pointer active:scale-98 transition-all disabled:opacity-50"
              >
                <Icon name="bolt" size={14} className={connecting ? 'animate-spin' : ''} />
                <span>
                  {connecting
                    ? (isFa ? 'در حال برقراری اتصال...' : t('Connecting...'))
                    : (isFa ? 'اتصال پایشگر سلامت برای محاسبه دقیق' : t('Connect Tracker for Precise Time'))}
                </span>
              </button>
            </div>
          </div>

          {connectMessage && (
            <div className="mt-2.5 pt-2 border-t border-amber-500/20 text-[11px] font-bold text-amber-800 dark:text-amber-200">
              {connectMessage}
            </div>
          )}
        </div>
      ) : (
        <div className="p-3 rounded-xl bg-emerald-500/[0.08] border border-emerald-500/20 flex items-center gap-2.5 text-[11.5px] text-emerald-800 dark:text-emerald-200 font-medium">
          <Icon name="sparkles" size={16} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>
            {isFa
              ? 'پایشگر شما متصل است. ساعت ریکاوری بر اساس ضربان استراحت شبانه، عمق خواب و نوسان ضربان قلب (HRV) به طور دقیق محاسبه می‌شود.'
              : t('Tracker synced. Precise recovery time is calibrated via your nocturnal resting heart rate, sleep cycles, and HRV.')}
          </span>
        </div>
      )}
    </section>
  )
}
