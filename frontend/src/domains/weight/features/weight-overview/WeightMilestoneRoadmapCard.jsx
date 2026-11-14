import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { useStore } from '@store/core/useStore.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { calculateGoalProgress } from '../../../goals/lib/goals-model.js'
import { goalSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

export default function WeightMilestoneRoadmapCard() {
  const S = useStore(s => s.S)
  const goalProgress = useMemo(() => calculateGoalProgress(S), [S])

  const {
    hasGoal,
    progressPct,
    targetW,
    startW,
    deltaToTarget,
    isLoss,
    reached,
    milestones,
    estimatedWeeks,
    weeklyPaceKg,
  } = goalProgress

  if (!hasGoal || !milestones.length) {
    return (
      <div className="card card-energy mb-4">
        <div className="flex items-start gap-3">
          <CardIcon name="trophy" tone="amber" size="sm" className="mt-0.5" />
          <div className="min-w-0 flex-1">
            <h4 className="text-[13px] font-black text-[var(--label)] m-0">
              هدف نهایی وزن تعریف نشده است
            </h4>
            <p className="text-[11px] text-[var(--label-2)] mt-1 mb-0 leading-relaxed">
              برای ساخت نقشه راه و ایستگاه‌های ۴گانه کاهش یا افزایش وزن، هدف خود را تعیین کنید.
            </p>
            <button
              type="button"
              onClick={() => goalSheet()}
              className="mt-3 w-full h-11 rounded-xl text-xs font-black bg-[var(--primary-action)] text-[var(--on-primary)] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-transform active:scale-[0.98]"
            >
              <Icon name="target" size={15} />
              تعیین هدف
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="card card-energy mb-4"
    >
      {/* Header with Edit Action */}
      <div className="flex items-center justify-between gap-3 mb-3.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="trophy" tone="amber" size="sm" />
          <div className="min-w-0">
            <h3 className="text-[13.5px] font-black text-[var(--label)] m-0 leading-tight">
              نقشه ایستگاه‌های پیشرفت
            </h3>
            <p className="text-[10.5px] font-medium text-[var(--label-2)] mt-0.5 mb-0 leading-snug">
              {isLoss ? 'مسیر کاهش وزن و چربی‌سوزی' : 'مسیر افزایش حجم'} از{' '}
              {toPersianDigits(fmtNum(startW))} تا {toPersianDigits(fmtNum(targetW))} کیلوگرم
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => goalSheet()}
          className="w-10 h-10 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] inline-flex items-center justify-center cursor-pointer transition-colors shrink-0 active:scale-95"
          title="ویرایش هدف"
          aria-label="ویرایش هدف"
        >
          <Icon name="pencil" size={15} />
        </button>
      </div>

      {/* Stations Timeline */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {milestones.map(ms => (
          <div
            key={ms.id}
            className={`rounded-2xl p-3 border flex flex-col justify-between ${
              ms.reached
                ? 'bg-[var(--status-good-bg)] border-transparent'
                : 'bg-[var(--surface-2)] border-[var(--sep)]'
            }`}
          >
            <div className="flex items-center justify-between gap-1 mb-2">
              <span
                className={`w-6 h-6 rounded-lg text-[10.5px] font-black flex items-center justify-center ${
                  ms.reached
                    ? 'bg-[var(--green)] text-white'
                    : 'bg-[var(--surface-3)] text-[var(--label-3)]'
                }`}
              >
                {ms.reached ? <Icon name="check" size={13} /> : toPersianDigits(ms.step)}
              </span>
              <span className="text-[10px] font-bold text-[var(--label-3)] whitespace-nowrap">
                {toPersianDigits(ms.pct)}٪
              </span>
            </div>

            <div>
              <div className="text-[11px] font-black truncate text-[var(--label)]">
                {ms.labelFa}
              </div>
              <div className="flex items-baseline gap-1 mt-1" dir="ltr">
                <span className="text-sm font-black text-[var(--label)] tabular-nums">
                  {toPersianDigits(fmtNum(ms.targetKg))}
                </span>
                <span className="text-[10px] text-[var(--label-3)] font-bold">kg</span>
              </div>
            </div>

            <div className="mt-2 pt-2 border-t border-[var(--sep)] text-[9.5px] font-bold">
              {ms.reached ? (
                <span className="text-[var(--status-good-text)]">فتح شد</span>
              ) : (
                <span className="text-[var(--label-3)]">در جریان مسیر</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Progress Summary & Rate Guidance */}
      <div className="mt-3 p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-col gap-2.5 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-[var(--label-2)] font-bold whitespace-nowrap">پیشرفت کل مسیر:</span>
          <div className="flex items-center gap-1.5 flex-1 min-w-0">
            <div className="flex-1 h-2 rounded-full bg-[var(--surface-3)] overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-[#ff9f0a] to-[#f97316] rounded-full"
              />
            </div>
            <span className="font-black text-[var(--label)] tabular-nums whitespace-nowrap">
              {toPersianDigits(progressPct)}٪
            </span>
          </div>
        </div>

        <div className="text-[11px] text-[var(--label-3)] font-medium leading-relaxed">
          {reached ? (
            <span className="text-[var(--status-good-text)] font-bold">
              شما به قله هدف رسیده‌اید!
            </span>
          ) : (
            <span>
              فاصله تا مقصد: <strong className="text-[var(--label)]">{toPersianDigits(fmtNum(deltaToTarget))} کیلوگرم</strong>{' '}
              (تقریباً {toPersianDigits(estimatedWeeks)} هفته با نرخ {toPersianDigits(weeklyPaceKg)} ک‌گ/هفته)
            </span>
          )}
        </div>
      </div>
    </motion.section>
  )
}
