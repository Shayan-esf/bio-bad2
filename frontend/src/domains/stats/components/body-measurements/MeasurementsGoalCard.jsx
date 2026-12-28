import { t } from '@shared/lib/i18n/i18n.js'
import React, { useMemo } from 'react'
import { motion } from 'framer-motion'
import { useStore } from '@store/core/useStore.js'
import { toPersianDigits, isFaLang } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { toMeasurementDisplay, latestMeasurement } from '@domains/workout/lib/history/measurements.js'
import { calculateMeasurementProgress } from '@domains/goals/lib/goals-model.js'
import { goalHubSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

export default function MeasurementsGoalCard({ onSelectMetric }) {
  const S = useStore(s => s.S)
  const isFa = isFaLang()
  const goals = S?.goals || {}
  const targets = goals.measurements?.targets || {}
  const targetBfp = goals.measurements?.targetBfp || null

  const items = useMemo(() => {
    const list = []

    // 1. Waist
    if (targets.waist) {
      const curObj = latestMeasurement(S, 'waist')
      const curDisplay = curObj?.value != null ? toMeasurementDisplay(curObj.value, S.unit) : null
      const targetDisplay = targets.waist
      const res = calculateMeasurementProgress(curDisplay, targetDisplay, true)
      list.push({
        key: 'waist',
        label: t("Waist"),
        icon: 'ruler',
        color: 'blue',
        curDisplay,
        targetDisplay,
        res,
        unit: S.unit === 'lb' ? 'in' : 'cm',
      })
    }

    // 2. Arms
    if (targets.upperArmRight) {
      const curObj = latestMeasurement(S, 'upperArmRight') || latestMeasurement(S, 'upperArmLeft')
      const curDisplay = curObj?.value != null ? toMeasurementDisplay(curObj.value, S.unit) : null
      const targetDisplay = targets.upperArmRight
      const res = calculateMeasurementProgress(curDisplay, targetDisplay, false)
      list.push({
        key: 'upperArmRight',
        label: t("Arms"),
        icon: 'dumbbell',
        color: 'blue',
        curDisplay,
        targetDisplay,
        res,
        unit: S.unit === 'lb' ? 'in' : 'cm',
      })
    }

    // 3. Chest
    if (targets.chest) {
      const curObj = latestMeasurement(S, 'chest') || latestMeasurement(S, 'shoulders')
      const curDisplay = curObj?.value != null ? toMeasurementDisplay(curObj.value, S.unit) : null
      const targetDisplay = targets.chest
      const res = calculateMeasurementProgress(curDisplay, targetDisplay, false)
      list.push({
        key: 'chest',
        label: t("Chest"),
        icon: 'shield',
        color: 'peach',
        curDisplay,
        targetDisplay,
        res,
        unit: S.unit === 'lb' ? 'in' : 'cm',
      })
    }

    // 4. Body Fat %
    if (targetBfp) {
      const curObj = latestMeasurement(S, 'bodyFat')
      const curDisplay = curObj?.value != null ? curObj.value : null
      const res = calculateMeasurementProgress(curDisplay, targetBfp, true)
      list.push({
        key: 'bodyFat',
        label: t("Body fat"),
        icon: 'gauge',
        color: 'blue',
        curDisplay,
        targetDisplay: targetBfp,
        res,
        unit: '%',
      })
    }

    return list
  }, [S, targets, targetBfp, isFa])

  if (!items.length) {
    return (
      <div
        className="rounded-[22px] p-3.5 sm:p-4 bg-[var(--surface)] border border-dashed border-blue-500/25 flex items-center justify-between gap-3 mb-4"
        dir={isFa ? 'rtl' : 'ltr'}
      >
        <div className="flex items-center gap-2.5">
          <CardIcon name="ruler" tone="blue" size="xs" />
          <div className="text-xs">
            <span className="font-bold text-[var(--label)]">
              {isFa ? 'تعیین اهداف سایز و دور کمر' : 'Set measurement & waist goals'}
            </span>
            <p className="text-[10.5px] text-[var(--label-3)] mt-0.5">
              {isFa
                ? 'تارگت کاهش چربی دور کمر یا افزایش حجم بازو و سینه را برای پایش دقیق ثبت کنید.'
                : 'Set waist, arm, or chest targets to track progress accurately.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => goalHubSheet({ initialTab: 'measurements' })}
          className="px-3 py-1.5 rounded-xl text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 transition-all shrink-0 active:scale-95"
        >
          {isFa ? 'تنظیم هدف سایز' : 'Set goal'}
        </button>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[24px] p-4 bg-gradient-to-br from-blue-500/[0.06] via-[var(--surface)] to-[var(--surface)] border border-blue-500/20 dark:border-blue-400/20 shadow-xs mb-4"
      dir={isFa ? 'rtl' : 'ltr'}
    >
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <CardIcon name="trophy" tone="blue" size="xs" />
          <h3 className="text-xs sm:text-sm font-black text-[var(--label)] leading-none">
            {isFa ? 'اهداف سایز و ترکیب بدنی' : 'Measurement & body goals'}
          </h3>
        </div>

        <button
          type="button"
          onClick={() => goalHubSheet({ initialTab: 'measurements' })}
          className="px-2.5 py-1 rounded-xl text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 transition-all flex items-center gap-1 active:scale-95"
        >
          <Icon name="edit" size={12} />
          <span>تغییر اهداف</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {items.map(it => (
          <div
            key={it.key}
            onClick={() => onSelectMetric?.(it.key)}
            className="p-2.5 rounded-xl bg-[var(--surface-sunken)] border border-black/5 dark:border-white/5 cursor-pointer hover:border-blue-500/30 transition-all"
          >
            <div className="flex items-center justify-between text-[11px] font-bold text-[var(--label)] mb-1">
              <span>{it.label}</span>
              <span className="text-[10px] text-[var(--label-3)]">
                هدف: {toPersianDigits(fmtNum(it.targetDisplay))} {it.unit}
              </span>
            </div>

            <div className="flex items-baseline justify-between mt-1.5" dir="ltr">
              <span className="text-sm font-black tabular-nums text-[var(--label)]">
                {it.curDisplay != null ? toPersianDigits(fmtNum(it.curDisplay)) : '–'} {it.unit}
              </span>
              <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400">
                {it.res.achieved
                  ? 'محقق شد ✓'
                  : `${toPersianDigits(fmtNum(it.res.deltaCm))} تا هدف`}
              </span>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  )
}
