import React, { useMemo } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useStore } from '@store/core/useStore.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { calculateDailyHabitsProgress } from '@domains/goals/lib/goals-model.js'
import { goalHubSheet, todayGoalDetailSheet } from '@app/sheets.jsx'
import { CardOpenButton } from '@shared/ui'
import Icon from '@shared/ui/Icon.jsx'

const MAIN_PILLAR_IDS = ['workout', 'protein', 'calories', 'water']
const FA_SHORT_LABELS = { workout: 'تمرین', protein: 'پروتئین', calories: 'کالری', water: 'آب' }
const EN_SHORT_LABELS = { workout: 'Workout', protein: 'Protein', calories: 'Calories', water: 'Water' }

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
  const isRestDay = mainPillars.some(pillar => pillar.id === 'workout' && pillar.isRestDay)
  const number = value => isFa ? toPersianDigits(value) : String(value)
  const summary = totalCount > 0
    ? (isFa
        ? `${number(doneCount)} از ${number(totalCount)} مأموریت انجام شده`
        : `${doneCount} of ${totalCount} missions complete`)
    : (isFa ? 'برای شروع، هدف روزانه‌ات را تنظیم کن' : 'Set a daily goal to get started')

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.25 }}
      className="card blue relative isolate mb-4 p-3.5 sm:p-4"
      data-tone="blue"
      dir={isFa ? 'rtl' : 'ltr'}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            role="progressbar"
            aria-label={isFa ? 'پیشرفت مأموریت‌های امروز' : 'Daily mission progress'}
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="relative grid size-13 shrink-0 place-items-center"
          >
            <svg aria-hidden="true" className="absolute inset-0 size-full -rotate-90" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r="27" fill="none" strokeWidth="5.5" className="stroke-black/10 dark:stroke-white/15" />
              {percent > 0 && (
                <circle
                  cx="32" cy="32" r="27" pathLength="100" fill="none" strokeWidth="5.5"
                  strokeDasharray="100" strokeDashoffset={100 - percent} strokeLinecap="round"
                  className={allDone
                    ? 'stroke-emerald-500 motion-safe:transition-[stroke-dashoffset]'
                    : 'stroke-blue-500 motion-safe:transition-[stroke-dashoffset]'}
                />
              )}
            </svg>
            <span aria-hidden="true" dir="ltr" className="text-xs font-extrabold tabular-nums text-[var(--label)]">
              {number(percent)}{isFa ? '٪' : '%'}
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="m-0 truncate text-sm font-extrabold leading-tight text-[var(--label)]">
                {allDone
                  ? (isFa ? 'همه مأموریت‌ها کامل شد' : 'All missions complete')
                  : (isFa ? 'مأموریت‌های امروز' : "Today's missions")}
              </h3>
              {isRestDay && (
                <span className="shrink-0 rounded-full bg-blue-500/12 px-2 py-0.5 text-[10.5px] font-bold text-blue-700 dark:text-blue-300">
                  {isFa ? 'ریکاوری' : 'Recovery'}
                </span>
              )}
            </div>
            <p className="mt-0.5 truncate text-xs leading-relaxed text-[var(--label-2)]">
              {summary}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <CardOpenButton
            size="sm"
            iconName="pencil"
            iconSize={15}
            label={isFa ? 'تنظیم هدف' : 'Set goal'}
            onClick={() => goalHubSheet({ initialTab: 'macro' })}
            className="relative z-20"
          />
          <button
            type="button"
            onClick={() => todayGoalDetailSheet()}
            aria-label={isFa ? 'جزئیات مأموریت‌ها' : 'Mission details'}
            className="grid size-9 cursor-pointer place-items-center rounded-xl text-[var(--label-2)] after:absolute after:inset-0 after:z-10 after:rounded-3xl hover:bg-black/[0.04] focus-visible:outline-2 focus-visible:outline-blue-500 dark:hover:bg-white/[0.06]"
          >
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={16} />
          </button>
        </div>
      </div>

      {mainPillars.length > 0 && (
        <ul className="m-0 mt-3 grid list-none grid-cols-4 gap-1.5 p-0">
          {mainPillars.map(pillar => {
            const { done, isRestDay: pillarRest } = pillar
            const pct = done ? 100 : Math.max(0, Math.min(100, pillar.pct || 0))
            const isComplete = done && !pillarRest
            const color = pillarRest ? '#3B82F6' : done ? '#059669' : '#3B82F6'
            const label = isFa
              ? (pillarRest ? 'ریکاوری' : FA_SHORT_LABELS[pillar.id])
              : (pillarRest ? 'Rest' : EN_SHORT_LABELS[pillar.id])
            const meta = pillar.id === 'workout'
              ? (pillarRest ? (isFa ? 'استراحت' : 'Rest') : done ? (isFa ? 'انجام شد' : 'Done') : (isFa ? 'مانده' : 'Pending'))
              : `${number(Math.round(pct))}${isFa ? '٪' : '%'}`

            return (
              <li
                key={pillar.id}
                className={`flex min-w-0 flex-col gap-1.5 rounded-xl border px-2 py-2 ${
                  isComplete
                    ? 'border-emerald-500/20 bg-emerald-500/[0.07] dark:border-emerald-400/20 dark:bg-emerald-500/[0.1]'
                    : 'border-black/[0.04] bg-black/[0.025] dark:border-white/[0.06] dark:bg-white/[0.04]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    aria-hidden="true"
                    className="grid size-5 shrink-0 place-items-center rounded-md"
                    style={{ color, backgroundColor: `${color}18` }}
                  >
                    <Icon name={isComplete ? 'check' : pillar.icon} size={12} />
                  </span>
                  <span
                    dir={pillar.id === 'workout' ? undefined : 'ltr'}
                    className={`truncate text-[10.5px] font-bold tabular-nums ${
                      isComplete ? 'text-emerald-600 dark:text-emerald-400' : 'text-[var(--label-3)]'
                    }`}
                  >
                    {meta}
                  </span>
                </div>
                <span className="truncate text-[11px] font-extrabold text-[var(--label)]">
                  {label}
                </span>
                <div aria-hidden="true" className="h-1 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
                  <div
                    className="h-full rounded-full motion-safe:transition-[width] motion-safe:duration-300"
                    style={{ width: `${pct}%`, backgroundColor: color }}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </motion.section>
  )
}
