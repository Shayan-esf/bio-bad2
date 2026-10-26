import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../../store/core/useStore.js'
import { todayISO, fmtNum } from '../../../lib/i18n/format.js'
import { t, useLang, baseLang, getLang } from '../../../lib/i18n/i18n.js'
import { calculateComprehensiveReadiness } from '../../../lib/readiness/readiness-model.js'
import { recommendWorkoutAutoregulation, applyVolumeReduction } from '../../../lib/readiness/readiness-autoregulation.js'
import { vibrate } from '../../../lib/app/sound.js'
import { isLocalhost } from '../../../lib/app/dev-auth.js'
import Icon from '../../../components/ui/Icon.jsx'
import CardIcon from '../../../components/ui/CardIcon.jsx'

export default function WorkoutAutoregulationBanner() {
  useLang()
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const update = useStore(s => s.update)
  const active = S?.active

  const [dismissed, setDismissed] = useState(false)
  const [applied, setApplied] = useState(false)

  // Recovery / Readiness flow temporarily disabled
  return null
  if (!active || dismissed) return null

  const readiness = calculateComprehensiveReadiness(S, todayISO())
  const rec = recommendWorkoutAutoregulation(readiness, active)

  // In moderate state, no intrusive banner needed unless user requests
  if (rec.level === 'moderate' && !applied) return null

  const handleApplyDeload = () => {
    vibrate?.(25)
    update(s => {
      if (!s.active) return s
      return {
        ...s,
        active: applyVolumeReduction(s.active),
      }
    })
    setApplied(true)
  }

  // Tones configuration
  const toneStyles = {
    rose: {
      bg: 'bg-rose-500/[0.08] dark:bg-rose-500/[0.12]',
      border: 'border-rose-500/25 dark:border-rose-400/30',
      text: 'text-rose-700 dark:text-rose-300',
      iconTone: 'pink',
      iconName: 'warning',
      btn: 'bg-rose-600 hover:bg-rose-700 text-white shadow-xs',
    },
    emerald: {
      bg: 'bg-emerald-500/[0.08] dark:bg-emerald-500/[0.12]',
      border: 'border-emerald-500/25 dark:border-emerald-400/30',
      text: 'text-emerald-700 dark:text-emerald-300',
      iconTone: 'emerald',
      iconName: 'bolt',
      btn: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs',
    },
    slate: {
      bg: 'bg-slate-500/[0.06] dark:bg-slate-500/[0.12]',
      border: 'border-black/10 dark:border-white/10',
      text: 'text-[var(--label)]',
      iconTone: 'blue',
      iconName: 'sparkles',
      btn: 'bg-[var(--surface-3)] hover:bg-[var(--surface-2)] text-[var(--label)] border border-black/10 dark:border-white/10',
    },
  }

  const currentTone = toneStyles[rec.tone] || toneStyles.slate

  return (
    <div
      className={`mx-3 my-2 p-3.5 rounded-2xl border transition-all text-start relative select-none ${currentTone.bg} ${currentTone.border}`}
      style={{ direction: isFa ? 'rtl' : 'ltr' }}
      role="region"
      aria-label={rec.title}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-start gap-2.5 flex-1 min-w-0">
          <div className="mt-0.5 shrink-0">
            <CardIcon name={currentTone.iconName} tone={currentTone.iconTone} size="sm" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className={`text-[12px] font-black ${currentTone.text}`}>
                {isFa ? rec.titleFa : rec.title}
              </span>
              {rec.score > 0 && rec.level !== 'baseline' && (
                <span className="text-[10px] font-extrabold px-1.5 py-0.2 rounded-md bg-black/5 dark:bg-white/10 text-[var(--label-2)]">
                  {fmtNum(rec.score)}%
                </span>
              )}
            </div>

            <p className="text-[11.5px] text-[var(--label-2)] mt-1 font-medium leading-relaxed m-0">
              {applied
                ? (isFa ? 'کاهش ۱ ست از حرکات با موفقیت اعمال شد. شدت تمرین متناسب با ظرفیت ریکاوری شما تنظیم گردید.' : t('Volume reduction applied. 1 set trimmed per exercise to prevent overtraining.'))
                : (isFa ? rec.descFa : rec.desc)}
            </p>

            {/* Action buttons */}
            {!applied && (
              <div className="flex items-center gap-2 mt-2.5 flex-wrap">
                {rec.canReduceVolume && (
                  <button
                    type="button"
                    onClick={handleApplyDeload}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-black cursor-pointer transition-all active:scale-98 flex items-center gap-1.5 ${currentTone.btn}`}
                  >
                    <Icon name="check" size={13} />
                    <span>{isFa ? rec.actionLabelFa : rec.actionLabel}</span>
                  </button>
                )}

                {rec.level === 'baseline' && (
                  <button
                    type="button"
                    onClick={() => nav('/readiness')}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-black cursor-pointer transition-all active:scale-98 flex items-center gap-1.5 ${currentTone.btn}`}
                  >
                    <Icon name="pencil" size={13} />
                    <span>{isFa ? rec.actionLabelFa : rec.actionLabel}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Dismiss Button */}
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="w-6 h-6 rounded-lg text-[var(--label-3)] hover:text-[var(--label)] flex items-center justify-center cursor-pointer transition-colors bg-transparent border-0"
          aria-label={t('Dismiss')}
        >
          <Icon name="xmark" size={13} />
        </button>
      </div>
    </div>
  )
}
