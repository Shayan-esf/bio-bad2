import React, { useMemo } from 'react'
import { motion } from 'framer-motion'
import { useStore } from '@store/core/useStore.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { best1RM, formulaOf } from '../../../workout/lib/progression/onerm.js'
import { calculate1RMProgress } from '../../../goals/lib/goals-model.js'
import { estimateLiftPercentile, summarizePowerliftingTotal } from '../../lib/strength-standards.js'
import { goalHubSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

const TARGET_META = {
  bench_press: { defaultLabel: 'پرس سینه هالتر', exId: '0025', icon: 'dumbbell', tone: 'blue' },
  squat: { defaultLabel: 'اسکوات پا', exId: '0043', icon: 'figureStrength', tone: 'gold' },
  deadlift: { defaultLabel: 'ددلیفت', exId: '0032', icon: 'bolt', tone: 'amber' },
  overhead_press: { defaultLabel: 'پرس سرشانه', exId: '0041', icon: 'shield', tone: 'mint' },
}

export default function StrengthTargetCard() {
  const S = useStore(s => s.S)
  const unit = S?.unit || 'kg'
  const formula = formulaOf(S)
  const performanceGoals = S?.goals?.performance?.target1RM || {}
  const profile = S?.profile || {}
  const bwEntries = Array.isArray(S?.bodyweight) && S.bodyweight.length
    ? S.bodyweight
    : (Array.isArray(S?.bwLog) ? S.bwLog : [])
  const bodyweightKg = Number(profile.weightKg || profile.weight || bwEntries[bwEntries.length - 1]?.w || bwEntries[bwEntries.length - 1]?.kg) || null
  const sex = profile.sex || profile.gender || 'male'
  const age = Number(profile.age) || null

  const targets = useMemo(() => {
    // Whatever the user keeps in the goal editor is the list — custom lifts included.
    const savedKeys = Object.keys(performanceGoals)
    const entries = savedKeys.length
      ? savedKeys.map(key => {
          const saved = performanceGoals[key] || {}
          const meta = TARGET_META[key] || {}
          return {
            id: key,
            label: saved.labelFa || meta.defaultLabel || key,
            icon: saved.icon || meta.icon || 'dumbbell',
            tone: meta.tone || 'amber',
            exId: saved.exerciseId || meta.exId || null,
            targetKg: Number(saved.targetKg) || null,
          }
        })
      : Object.entries(TARGET_META).map(([id, meta]) => ({ id, ...meta, label: meta.defaultLabel, targetKg: null }))

    return entries.map(item => {
      const targetKg = item.targetKg ? Number(item.targetKg) : null
      const currentBest = best1RM(S, item.exId, formula)
      const currentKg = currentBest?.est ? Math.round(currentBest.est * 10) / 10 : 0
      const progress = calculate1RMProgress(currentKg, targetKg)
      const standard = bodyweightKg
        ? estimateLiftPercentile({ liftId: item.id, oneRmKg: currentKg, bodyweightKg, sex, age })
        : null

      return {
        ...item,
        targetKg,
        currentKg,
        progress,
        standard,
      }
    })
  }, [S, formula, performanceGoals, bodyweightKg, sex, age])

  const powerSummary = useMemo(() => {
    if (!bodyweightKg) return null
    const findKg = id => targets.find(t => t.id === id)?.currentKg || 0
    return summarizePowerliftingTotal({
      squatKg: findKg('squat'),
      benchKg: findKg('bench_press'),
      deadliftKg: findKg('deadlift'),
      bodyweightKg,
      sex,
    })
  }, [targets, bodyweightKg, sex])

  const hasAnyTarget = targets.some(t => t.targetKg != null && t.targetKg > 0)

  if (!hasAnyTarget) {
    return (
      <div
        className="rounded-[22px] p-3.5 sm:p-4 bg-[var(--surface)] border border-dashed border-amber-500/25 flex items-center justify-between gap-3 mb-4"
        dir="rtl"
      >
        <div className="flex items-center gap-2.5">
          <CardIcon name="bolt" tone="amber" size="xs" />
          <div className="text-xs">
            <span className="font-bold text-[var(--label)]">اهداف رکوردهای قدرتی (۱RM)</span>
            <p className="text-[10.5px] text-[var(--label-3)] mt-0.5">
              تارگت ۱RM هر حرکتی که تمرین می‌کنید را برای پایش اضافه بار پیش‌رونده ست کنید.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => goalHubSheet({ initialTab: 'strength' })}
          className="px-3 py-1.5 rounded-xl text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 transition-all shrink-0 active:scale-95"
        >
          تعیین رکورد هدف
        </button>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[24px] p-4 bg-gradient-to-br from-amber-500/[0.06] via-[var(--surface)] to-[var(--surface)] border border-amber-500/20 dark:border-amber-400/20 shadow-xs mb-4"
      dir="rtl"
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <CardIcon name="bolt" tone="amber" size="xs" />
          <div className="min-w-0">
            <h3 className="text-xs font-black text-[var(--label)] leading-snug">
              رکوردهای قدرتی (1RM)
            </h3>
            <p className="text-[10px] text-[var(--label-3)] mt-0.5 leading-snug">
              بیشینه یک تکرار بر اساس فرمول‌های بیومکانیک
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => goalHubSheet({ initialTab: 'strength' })}
          className="px-2 py-1 rounded-xl text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 transition-all flex items-center gap-1 active:scale-95 shrink-0"
        >
          <Icon name="pencil" size={12} />
          <span>تغییر تارگت‌ها</span>
        </button>
      </div>

      {powerSummary && (
        <div
          data-testid="powerlifting-summary"
          className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[var(--surface-sunken)] border border-black/5 dark:border-white/5 px-3 py-2 text-[11px]"
        >
          <span className="font-bold text-[var(--label-2)]">
            مجموع ۳ حرکت: <strong className="text-[var(--label)] tabular-nums">{toPersianDigits(fmtNum(powerSummary.totalKg))}</strong> {unit}
          </span>
          <div className="flex items-center gap-2 font-bold tabular-nums" dir="ltr">
            <span className="rounded-full bg-amber-500/12 px-2 py-0.5 text-amber-700 dark:text-amber-300">
              DOTS {toPersianDigits(fmtNum(powerSummary.dots))}
            </span>
            <span className="rounded-full bg-blue-500/12 px-2 py-0.5 text-blue-700 dark:text-blue-300">
              Wilks {toPersianDigits(fmtNum(powerSummary.wilks))}
            </span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {targets.filter(t => t.targetKg != null).map(t => (
          <div
            key={t.id}
            className="p-3 rounded-2xl bg-[var(--surface-sunken)] border border-black/5 dark:border-white/5 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex min-w-0 items-center gap-2">
                <CardIcon name={t.icon} tone={t.tone} size="xs" />
                <span className="truncate text-xs font-black text-[var(--label)]">{t.label}</span>
              </div>
              <span
                className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  t.progress.achieved
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                }`}
              >
                {t.progress.achieved ? 'رکورد فتح شد ✓' : `${toPersianDigits(t.progress.pct)}٪`}
              </span>
            </div>

            <div className="flex items-baseline justify-between text-xs font-bold mb-2" dir="ltr">
              <span className="text-[11px] text-[var(--label-3)]">
                هدف: {toPersianDigits(fmtNum(t.targetKg))} {unit}
              </span>
              <span className="text-sm font-black tabular-nums text-[var(--label)]">
                فعلی: {toPersianDigits(fmtNum(t.currentKg))} {unit}
              </span>
            </div>

            {/* Mini Progress Bar */}
            <div className="w-full h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  t.progress.achieved ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
                style={{ width: `${Math.min(100, t.progress.pct)}%` }}
              />
            </div>

            {t.standard && (
              <div className="mt-2 flex items-center justify-between text-[10px] font-bold text-[var(--label-3)]">
                <span>سطح تخمینی: <strong className="text-[var(--label)]">{t.standard.tier.labelFa}</strong></span>
                <span>صدک {toPersianDigits(t.standard.percentile)} هم‌وزن</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </motion.div>
  )
}
