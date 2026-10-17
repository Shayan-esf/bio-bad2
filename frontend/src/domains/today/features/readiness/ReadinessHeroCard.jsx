import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { isoOf, trRoutineName, todayISO } from '../../../../lib/i18n/format.js'
import { t } from '../../../../lib/i18n/i18n.js'
import { calculateComprehensiveReadiness } from '../../../../lib/readiness/readiness-model.js'
import Icon from '../../../../components/ui/Icon.jsx'
import RecoveryBattery3dSvg from './RecoveryBattery3dSvg.jsx'

export default function ReadinessHeroCard({ S, doneToday, doneDays, today, routine }) {
  const nav = useNavigate()
  const todayStr = useMemo(() => (today instanceof Date ? isoOf(today) : todayISO()), [today])

  const readiness = useMemo(() => {
    const res = calculateComprehensiveReadiness(S, todayStr)

    // Contextualize with routine name if routine exists and score is high
    let desc = res.descFa
    if (routine && res.score >= 80 && !doneToday && !S?.active) {
      desc = `${res.descFa} شرایط برای اجرای روتین «${trRoutineName(routine.name)}» مهیاست.`
    }

    return {
      ...res,
      desc,
    }
  }, [doneToday, S?.active, S, todayStr, routine])

  return (
    <section
      className="card card-activity mb-4 cursor-pointer hover:shadow-md transition-all active:scale-[0.99] text-start relative overflow-hidden bg-gradient-to-br from-emerald-500/[0.08] via-[var(--surface)] to-[var(--surface)] border border-emerald-500/20 dark:border-emerald-400/20 shadow-xs p-4 sm:p-5"
      onClick={() => nav('/readiness')}
      title="مشاهده جزئیات باتری و ریکاوری عصبی"
    >
      {/* 1. Top Header Row (Full Width): Status Chips on Right, Circular Button on Far Left */}
      <div className="flex items-center justify-between gap-3 mb-2.5">
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-black"
            style={{ background: readiness.pillBg, color: readiness.pillFg }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
            {readiness.pillFa}
          </span>

          {readiness.hasSleep ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0284C7] bg-[#0284C7]/10 px-2 py-0.5 rounded-md">
              <Icon name="moon" style={{ fontSize: 11 }} />
              <span>خواب همگام</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded-md">
              <span>ثبت خواب</span>
            </span>
          )}

          {readiness.hasMood && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">
              <Icon name="check" style={{ fontSize: 11 }} />
              <span>مود ثبت‌شده</span>
            </span>
          )}

          {readiness.hasBiometrics && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-violet-600 dark:text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded-md">
              <Icon name="bolt" style={{ fontSize: 11 }} />
              <span>HRV همگام</span>
            </span>
          )}
        </div>

        {/* Circular Details Button pinned to Far Left (RTL end) */}
        <button
          type="button"
          className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          onClick={e => {
            e.stopPropagation()
            nav('/readiness')
          }}
          title="مشاهده جزئیات ریکاوری و باتری عصبی"
          aria-label="مشاهده جزئیات ریکاوری و باتری عصبی"
        >
          <Icon name="chevronRight" style={{ fontSize: 13 }} />
        </button>
      </div>

      {/* 2. Body Row: Heading & Description on Right, 3D Battery on Left */}
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h2 className="text-[17px] font-black leading-snug tracking-tight text-[var(--label)] m-0">
            {readiness.labelFa}
          </h2>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--label-2)] m-0 font-medium">
            {readiness.desc}
          </p>
        </div>

        {/* 3D Animated Energy Battery Cell */}
        <div className="shrink-0 flex items-center justify-center ps-2">
          <RecoveryBattery3dSvg score={readiness.score} size={64} showPercent />
        </div>
      </div>
    </section>
  )
}
