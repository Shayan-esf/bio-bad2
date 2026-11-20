import React, { useMemo } from 'react'
import { motion } from 'framer-motion'
import { useStore } from '@store/core/useStore.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang, t } from '@shared/lib/i18n/i18n.js'
import { calculateDailyHabitsProgress } from '@domains/goals/lib/goals-model.js'
import { goalHubSheet, todayGoalDetailSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

const MAIN_PILLAR_IDS = ['workout', 'protein', 'calories', 'water']
const iconBtn = 'h-9 w-9 rounded-[13px] flex items-center justify-center shrink-0 cursor-pointer border border-black/[0.04] dark:border-white/[0.06] bg-black/[0.045] dark:bg-white/[0.07] text-[var(--label-2)] hover:text-amber-600 dark:hover:text-amber-300 hover:bg-amber-500/10 active:scale-95 transition-all'

export default function TodayGoalRingCard() {
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const today = todayISO()

  const dailyProgress = useMemo(() => calculateDailyHabitsProgress(S, today), [S, today])
  const { pillars } = dailyProgress

  // Strictly keep only the 4 main pillars (workout, protein, calories, water)
  const mainPillars = useMemo(() => {
    return (pillars || []).filter(p => MAIN_PILLAR_IDS.includes(p.id)).slice(0, 4)
  }, [pillars])

  const doneCount = mainPillars.filter(p => p.done).length
  const totalCount = mainPillars.length
  const totalScorePct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0
  const allDone = totalCount > 0 && doneCount === totalCount

  // SVG circular ring geometry
  const radius = 38
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (totalScorePct / 100) * circumference

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      onClick={() => todayGoalDetailSheet()}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          todayGoalDetailSheet()
        }
      }}
      role="button"
      tabIndex={0}
      aria-label="مأموریت‌های امروز، برای مشاهده جزئیات کلیک کنید"
      className="relative overflow-hidden rounded-3xl p-4 sm:p-5 bg-[var(--surface-1)] border border-amber-500/20 dark:border-amber-400/20 shadow-xs mb-4 cursor-pointer active:scale-[0.99] transition-transform"
      dir="rtl"
    >
      {/* Background Soft Glow */}
      <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-transparent rounded-full blur-2xl pointer-events-none -mr-16 -mt-16" />

      {/* Top Header Row */}
      <div className="flex items-center justify-between gap-2 mb-3 relative z-10">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="trophy" tone="amber" size="sm" />
          <div className="min-w-0">
            <h3 className="text-[13px] sm:text-sm font-black text-(--label) leading-tight truncate">
              {isFa ? 'مأموریت‌های امروز' : t("Today's missions")}
            </h3>
            <div className="text-[11px] text-(--label-2) mt-0.5 truncate">
              {isFa
                ? (allDone ? 'همه اهداف روزانه تکمیل شدند' : `${toPersianDigits(doneCount)} از ${toPersianDigits(totalCount)} ستون تعهدات روزانه`)
                : (allDone ? 'All daily missions achieved' : `${doneCount} of ${totalCount} daily pillars completed`)}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={e => {
              e.stopPropagation()
              goalHubSheet({ initialTab: 'macro' })
            }}
            className={iconBtn}
            aria-label="تنظیم هدف"
            title="تنظیم هدف"
          >
            <Icon name="pencil" size={15} />
          </button>
          <button
            type="button"
            onClick={e => {
              e.stopPropagation()
              todayGoalDetailSheet()
            }}
            className={iconBtn}
            aria-label="جزئیات تعهد روزانه"
            title="جزئیات"
          >
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={16} />
          </button>
        </div>
      </div>

      {/* Main Content: Ring + Today's Missions */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 p-2.5 sm:p-3 rounded-2xl bg-[var(--surface-sunken)]/60 dark:bg-[var(--surface-2)]/40 border border-black/5 dark:border-white/5 relative z-10">
        {/* Progress Ring & Summary */}
        <div className="flex items-center gap-3 sm:flex-col sm:gap-2 sm:w-[104px] shrink-0">
          <div
            className="relative w-[68px] h-[68px] sm:w-[88px] sm:h-[88px] shrink-0 flex items-center justify-center"
            role="progressbar"
            aria-valuenow={totalScorePct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="درصد تعهد امروز"
          >
            <svg className="w-full h-full -rotate-90" viewBox="0 0 96 96">
              <defs>
                <linearGradient id="goalRingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#F97316" />
                </linearGradient>
                <linearGradient id="goalRingCompleteGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>
              </defs>

              {/* Background Track */}
              <circle
                cx="48"
                cy="48"
                r={radius}
                className="stroke-black/5 dark:stroke-white/10"
                strokeWidth="7"
                fill="none"
              />
              {/* Animated Progress Arc */}
              <circle
                cx="48"
                cy="48"
                r={radius}
                stroke={totalScorePct === 100 ? 'url(#goalRingCompleteGradient)' : 'url(#goalRingGradient)'}
                className="transition-all duration-700 ease-out"
                strokeWidth="7"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="none"
              />
            </svg>

            {/* Center Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none">
              <span className="text-base sm:text-xl font-black text-[var(--label)] tabular-nums leading-none tracking-tight">
                {toPersianDigits(totalScorePct)}٪
              </span>
              <span className="text-[8.5px] sm:text-[9.5px] font-bold text-[var(--label-3)] mt-0.5 sm:mt-1 leading-none">
                تعهد امروز
              </span>
            </div>
          </div>

          {/* Completion Summary */}
          <div className="min-w-0 flex-1 sm:flex-none sm:text-center">
            <div className="text-[13px] sm:text-[12.5px] font-black text-[var(--label)] leading-tight tabular-nums">
              {toPersianDigits(doneCount)} از {toPersianDigits(totalCount)}
            </div>
            <div className="text-[10px] font-semibold text-[var(--label-3)] mt-0.5 leading-tight">
              {allDone ? 'همه مأموریت‌ها انجام شد 🎉' : 'مأموریت انجام شده'}
            </div>
            <div className="sm:hidden mt-1.5 h-1.5 w-full rounded-full overflow-hidden bg-black/[0.06] dark:bg-white/10">
              <div
                className="h-full rounded-full transition-[width] duration-700 bg-gradient-to-l from-amber-500 to-orange-500"
                style={{ width: `${totalScorePct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Today's Missions — Exactly 4 Core Pillars */}
        <div className="grid grid-cols-2 gap-2 w-full flex-1">
          {mainPillars.map(pillar => {
            const rest = Boolean(pillar.isRestDay)
            const pct = Math.max(0, Math.min(100, pillar.done ? 100 : (pillar.pct || 0)))
            return (
              <div
                key={pillar.id}
                className={`flex flex-col gap-1.5 p-1.5 sm:p-2.5 rounded-xl border transition-colors ${
                  pillar.done
                    ? (rest
                      ? 'bg-purple-500/[0.08] dark:bg-purple-500/[0.12] border-purple-500/25 dark:border-purple-500/30'
                      : 'bg-emerald-500/[0.08] dark:bg-emerald-500/[0.12] border-emerald-500/25 dark:border-emerald-500/30')
                    : 'bg-[var(--surface-1)] dark:bg-[var(--surface-2)]/60 border-black/5 dark:border-white/5'
                }`}
              >
                <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                  <span
                    className={`w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      pillar.done
                        ? (rest ? 'bg-purple-500 text-white' : 'bg-emerald-500 text-white')
                        : ''
                    }`}
                    style={pillar.done ? undefined : { color: pillar.color, background: `${pillar.color}1f` }}
                  >
                    <Icon name={pillar.done ? (rest ? 'moon' : 'check') : pillar.icon} size={12} />
                  </span>
                  <span className="text-[11px] sm:text-[11.5px] font-bold text-[var(--label)] truncate leading-tight">
                    {pillar.labelFa}
                  </span>
                </div>

                <div
                  className={`text-[10px] sm:text-[10.5px] leading-tight font-semibold tabular-nums truncate ${
                    pillar.done
                      ? (rest ? 'text-purple-600 dark:text-purple-400' : 'text-emerald-600 dark:text-emerald-400')
                      : 'text-[var(--label-3)]'
                  }`}
                >
                  {pillar.statusText}
                </div>

                <div className="h-1 rounded-full overflow-hidden bg-black/[0.06] dark:bg-white/10">
                  <div
                    className={`h-full rounded-full transition-[width] duration-500 ${pillar.done ? (rest ? 'bg-purple-500' : 'bg-emerald-500') : ''}`}
                    style={{
                      width: `${pct}%`,
                      background: pillar.done ? undefined : pillar.color,
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </motion.div>
  )
}
