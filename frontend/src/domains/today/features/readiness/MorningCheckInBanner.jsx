import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../../../store/core/useStore.js'
import { t, useLang, baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { todayISO } from '../../../../lib/i18n/format.js'
import { sleepOf, withSleepLogged } from '../../../../lib/sleep/sleep-model.js'
import { readinessOf, withReadinessLogged } from '../../../../lib/readiness/readiness-model.js'
import { vibrate } from '../../../../lib/app/sound.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'

export default function MorningCheckInBanner() {
  useLang()
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)

  const currentIso = todayISO()
  const storageKey = `dismiss_morning_banner_${currentIso}`

  const [dismissed, setDismissed] = useState(() => {
    try {
      return Boolean(sessionStorage.getItem(storageKey))
    } catch {
      return false
    }
  })

  const [quickSaved, setQuickSaved] = useState(false)

  const readiness = readinessOf(S, currentIso)
  const sleep = sleepOf(S, currentIso)

  // If already recorded or dismissed, do not render
  if (readiness.recorded || sleep.recorded || dismissed) {
    return null
  }

  const handleDismiss = () => {
    try {
      sessionStorage.setItem(storageKey, 'true')
    } catch {}
    setDismissed(true)
  }

  // Quick 1-tap presets
  const handleQuickLog = (preset) => {
    vibrate?.(25)
    update(s => {
      let state = s
      if (preset.sleepMinutes) {
        state = withSleepLogged(state, currentIso, {
          totalMinutes: preset.sleepMinutes,
          mainMinutes: preset.sleepMinutes,
          quality: preset.sleepQuality,
          factors: ['morning_quick_log'],
        })
      }
      if (preset.energy) {
        state = withReadinessLogged(state, currentIso, {
          energy: preset.energy,
          mood: preset.mood,
          stress: preset.stress,
        })
      }
      return state
    }, true)

    setQuickSaved(true)
    setTimeout(() => {
      handleDismiss()
    }, 1200)
  }

  return (
    <div
      className="mx-0 mb-4 p-4 rounded-3xl bg-gradient-to-r from-amber-500/[0.08] via-sky-500/[0.06] to-emerald-500/[0.08] border border-amber-500/25 dark:border-amber-400/20 shadow-xs text-start select-none relative transition-all"
      style={{ direction: isFa ? 'rtl' : 'ltr' }}
      role="region"
      aria-label={t('Morning Recovery Check-In')}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="mt-0.5 shrink-0">
            <CardIcon name="sun" tone="amber" size="sm" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h3 className="m-0 text-[13px] font-black text-[var(--label)] leading-tight">
                {isFa ? 'صبح بخیر! آمادگی تمرین امروز را کالیبره کنید' : t('Morning Check-In • Calibrate Readiness')}
              </h3>
              <span className="text-[10px] font-extrabold px-1.5 py-0.2 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300">
                {isFa ? 'ثبت سریع ۵ ثانیه‌ای' : t('5-second log')}
              </span>
            </div>

            <p className="text-[11.5px] text-[var(--label-2)] mt-1 font-medium leading-relaxed m-0">
              {quickSaved
                ? (isFa ? 'وضعیت امروز ثبت و باتری ریکاوری با موفقیت کالیبره شد!' : t('Recorded! Recovery battery calibrated.'))
                : (isFa ? 'سطح انرژی و خواب دیشب را مشخص کنید تا برنامه تمرین کالیبره شود:' : t('Log your sleep and energy to auto-regulate today’s workout:'))}
            </p>

            {/* Quick 1-tap buttons */}
            {!quickSaved && (
              <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => handleQuickLog({ sleepMinutes: 480, sleepQuality: 'excellent', energy: 5, mood: 5, stress: 1 })}
                  className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-white/10 hover:bg-emerald-500/15 text-[var(--label)] hover:text-emerald-700 dark:hover:text-emerald-300 border border-black/5 dark:border-white/10 text-[11px] font-black cursor-pointer transition-all active:scale-98 shadow-2xs flex items-center gap-1"
                >
                  <Icon name="bolt" size={12} className="text-emerald-500" />
                  <span>{isFa ? 'خواب عالی و پرانرژی' : t('Well-rested & Primed')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLog({ sleepMinutes: 420, sleepQuality: 'good', energy: 3, mood: 3, stress: 2 })}
                  className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-white/10 hover:bg-sky-500/15 text-[var(--label)] hover:text-sky-700 dark:hover:text-sky-300 border border-black/5 dark:border-white/10 text-[11px] font-black cursor-pointer transition-all active:scale-98 shadow-2xs flex items-center gap-1"
                >
                  <Icon name="sparkles" size={12} className="text-sky-500" />
                  <span>{isFa ? 'عادی و متوازن' : t('Normal & Balanced')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLog({ sleepMinutes: 330, sleepQuality: 'fair', energy: 2, mood: 2, stress: 3 })}
                  className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-white/10 hover:bg-rose-500/15 text-[var(--label)] hover:text-rose-700 dark:hover:text-rose-300 border border-black/5 dark:border-white/10 text-[11px] font-black cursor-pointer transition-all active:scale-98 shadow-2xs flex items-center gap-1"
                >
                  <Icon name="cloud" size={12} className="text-amber-500" />
                  <span>{isFa ? 'کم‌خواب و خسته' : t('Fatigued / Sleep debt')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => nav('/readiness')}
                  className="px-2.5 py-1.5 rounded-xl text-blue-600 dark:text-blue-400 hover:underline text-[11px] font-bold cursor-pointer transition-all bg-transparent border-0"
                >
                  <span>{isFa ? 'ثبت کامل جزئیات ←' : t('Full check-in →')}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Dismiss Button */}
        <button
          type="button"
          onClick={handleDismiss}
          className="w-6 h-6 rounded-lg text-[var(--label-3)] hover:text-[var(--label)] flex items-center justify-center cursor-pointer transition-colors bg-transparent border-0"
          aria-label={t('Dismiss')}
        >
          <Icon name="xmark" size={13} />
        </button>
      </div>
    </div>
  )
}
