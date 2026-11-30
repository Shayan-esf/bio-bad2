import React, { useMemo } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useStore } from '@store/core/useStore.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { calculateDailyHabitsProgress } from '@domains/goals/lib/goals-model.js'
import { goalHubSheet, todayGoalDetailSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

const MAIN_PILLAR_IDS = ['workout', 'protein', 'calories', 'water']
const EN_LABELS = { workout: 'Workout', protein: 'Protein', calories: 'Calories', water: 'Water' }

export default function TodayGoalRingCard() {
  const isFa = baseLang(getLang()) === 'fa'
  const reduceMotion = useReducedMotion()
  const S = useStore(s => s.S)
  const today = todayISO()
  const mainPillars = useMemo(() => {
    const { pillars } = calculateDailyHabitsProgress(S, today)
    return pillars.filter(pillar => MAIN_PILLAR_IDS.includes(pillar.id))
  }, [S, today])

  const doneCount = mainPillars.filter(pillar => pillar.done).length
  const totalCount = mainPillars.length
  const percent = totalCount ? Math.round((doneCount / totalCount) * 100) : 0
  const allDone = percent === 100
  const number = value => isFa ? toPersianDigits(value) : String(value)
  const summary = isFa
    ? `${number(doneCount)} از ${number(totalCount)} مأموریت انجام شده`
    : `${doneCount} of ${totalCount} missions complete`

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.25 }}
      className="relative isolate mb-4 overflow-hidden rounded-3xl border border-amber-500/20 bg-[var(--surface-1)] p-4 shadow-xs sm:p-5"
      dir={isFa ? 'rtl' : 'ltr'}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-36 bg-gradient-to-b from-amber-500/10 to-transparent" />

      <header className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="trophy" tone="amber" size="md" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-extrabold leading-tight text-[var(--label)] sm:text-base">
              {isFa ? 'مأموریت‌های امروز' : "Today's missions"}
            </h3>
            <p className="mt-0.5 text-xs leading-relaxed text-[var(--label-2)]">
              {totalCount > 0
                ? (isFa ? 'پیگیری هدف‌های تمرین، تغذیه و آب' : 'Track workout, nutrition, and hydration goals')
                : (isFa ? 'برای شروع، هدف روزانه‌ات را تنظیم کن' : 'Set a daily goal to get started')}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => goalHubSheet({ initialTab: 'macro' })}
          className="relative z-20 flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-xs font-bold text-[var(--label-2)] hover:bg-amber-500/10 focus-visible:outline-2 focus-visible:outline-amber-500"
        >
          <Icon name="pencil" size={15} />
          {isFa ? 'تنظیم هدف' : 'Set goal'}
        </button>
      </header>

      <div className="my-3 flex items-center gap-3 rounded-2xl bg-black/[0.035] p-3 dark:bg-white/[0.06]">
        <div
          role="progressbar"
          aria-label={isFa ? 'پیشرفت مأموریت‌های امروز' : 'Daily mission progress'}
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          className="relative grid size-16 shrink-0 place-items-center"
        >
          <svg aria-hidden="true" className="absolute inset-0 size-full -rotate-90" viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="27" fill="none" strokeWidth="5" className="stroke-black/10 dark:stroke-white/15" />
            {percent > 0 && (
              <circle
                cx="32" cy="32" r="27" pathLength="100" fill="none" strokeWidth="5"
                strokeDasharray="100" strokeDashoffset={100 - percent} strokeLinecap="round"
                className={allDone
                  ? 'stroke-emerald-500 motion-safe:transition-[stroke-dashoffset]'
                  : 'stroke-amber-500 motion-safe:transition-[stroke-dashoffset]'}
              />
            )}
          </svg>
          <span aria-hidden="true" dir="ltr" className="text-sm font-extrabold tabular-nums text-[var(--label)]">
            {number(percent)}{isFa ? '٪' : '%'}
          </span>
        </div>
        <div className="min-w-0">
          <p className="text-sm font-extrabold text-[var(--label)]">
            {allDone
              ? (isFa ? 'همه مأموریت‌ها کامل شد' : 'All missions complete')
              : (isFa ? 'پیشرفت امروز' : 'Today’s progress')}
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-[var(--label-2)]">{summary}</p>
        </div>
      </div>

      <ul className="grid grid-cols-2 gap-2 [&>li:last-child:nth-child(odd)]:col-span-2">
        {mainPillars.map(pillar => {
          const { done, isRestDay, color } = pillar
          const pct = done ? 100 : Math.max(0, Math.min(100, pillar.pct || 0))
          const progressColor = isRestDay ? '#8B5CF6' : done ? '#059669' : color
          const label = isFa ? pillar.labelFa : isRestDay ? 'Recovery' : EN_LABELS[pillar.id]
          const unit = { protein: 'g', calories: 'kcal', water: 'mL' }[pillar.id]
          const status = pillar.id === 'workout'
            ? (isFa ? pillar.statusText : isRestDay ? 'Rest day' : done ? 'Complete' : 'Workout pending')
            : isFa
              ? `${pillar.statusText}${pillar.id === 'calories' ? ' کیلوکالری' : ''}`
              : `${pillar.current} / ${pillar.target} ${unit}`

          return (
            <li
              key={pillar.id}
              className="flex min-w-0 flex-col gap-2 rounded-2xl border border-black/[0.07] bg-[var(--surface-1)] p-2.5 dark:border-white/10"
            >
              <div className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="grid size-7 shrink-0 place-items-center rounded-lg"
                  style={{ color: progressColor, backgroundColor: `${progressColor}1a` }}
                >
                  <Icon name={done && !isRestDay ? 'check' : pillar.icon} size={14} />
                </span>
                <span className="min-w-0 break-words text-xs font-bold leading-snug text-[var(--label)]">
                  {label}
                </span>
              </div>
              <p className="grow text-xs leading-snug tabular-nums text-[var(--label-2)]">{status}</p>
              {done && !isRestDay && pillar.id !== 'workout' && (
                <span className="sr-only">{isFa ? 'انجام شد' : 'Complete'}</span>
              )}
              <div aria-hidden="true" className="h-1 rounded-full bg-black/[0.07] dark:bg-white/10">
                <div className="h-full rounded-full motion-safe:transition-[width]" style={{ width: `${pct}%`, backgroundColor: progressColor }} />
              </div>
            </li>
          )
        })}
      </ul>

      <button
        type="button"
        onClick={() => todayGoalDetailSheet()}
        className="mt-3 flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-500/10 px-3 text-xs font-extrabold text-amber-900 after:absolute after:inset-0 after:z-10 after:rounded-3xl hover:bg-amber-500/20 focus-visible:outline-2 focus-visible:outline-amber-500 dark:text-amber-200"
      >
        {isFa ? 'جزئیات مأموریت‌ها' : 'Mission details'}
        <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={15} />
      </button>
    </motion.section>
  )
}
