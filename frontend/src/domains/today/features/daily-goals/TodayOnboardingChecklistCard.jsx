import React, { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { useStore } from '@store/core/useStore.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { bwSheet } from '@app/sheets.jsx'
import { measurementLogSheet } from '@views/progress/Measurements.jsx'
import { progressPhotosOf } from '@domains/stats/lib/progress-photos-meta.js'
import {
  isOnboardingChecklistActive,
  isOnboardingChecklistDone,
} from '@domains/auth/lib/first-run.js'
import Icon from '@shared/ui/Icon.jsx'

export function getOnboardingChecklistItems(S) {
  const hasWorkout = (S?.workouts?.length || 0) > 0
  const hasWeight = (S?.bodyweight?.length || 0) > 0
  const hasMeasurements = (S?.measurements?.length || 0) > 0
  const hasPhoto = progressPhotosOf(S).length > 0

  return [
    { id: 'workout', done: hasWorkout },
    { id: 'weight', done: hasWeight },
    { id: 'measurements', done: hasMeasurements },
    { id: 'photo', done: hasPhoto },
  ]
}

export function shouldShowOnboardingChecklist(S, userId, presenterMode = false) {
  if (presenterMode) return true
  const items = getOnboardingChecklistItems(S)
  if (items.every(item => item.done)) return false
  if (isOnboardingChecklistDone(userId)) return false
  if (isOnboardingChecklistActive(userId)) return true
  return items.every(item => !item.done)
}

export default function TodayOnboardingChecklistCard({ onLogWorkout }) {
  const isFa = baseLang(getLang()) === 'fa'
  const reduceMotion = useReducedMotion()
  const nav = useNavigate()
  const S = useStore(s => s.S)

  const items = useMemo(() => {
    const statusById = Object.fromEntries(
      getOnboardingChecklistItems(S).map(item => [item.id, item.done])
    )
    return [
      {
        id: 'workout',
        done: statusById.workout,
        label: isFa ? 'اولین تمرینت را ثبت کن' : 'Log your first workout',
        onClick: () => (onLogWorkout ? onLogWorkout() : nav('/workout')),
      },
      {
        id: 'weight',
        done: statusById.weight,
        label: isFa ? 'وزن بدنت را یادداشت کن' : 'Write down your body weight',
        onClick: () => bwSheet(),
      },
      {
        id: 'measurements',
        done: statusById.measurements,
        label: isFa ? 'اندازه‌گیری بدنت را انجام بده' : 'Take your measurements',
        onClick: () => measurementLogSheet(),
      },
      {
        id: 'photo',
        done: statusById.photo,
        label: isFa ? 'اولین عکس پیشرفتت را بگیر' : 'Take your first progress photo',
        onClick: () => nav('/progress-photos'),
      },
    ]
  }, [S, isFa, nav, onLogWorkout])

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.25 }}
      className="card relative isolate mb-4 border border-black/[0.06] p-4 sm:p-5 dark:border-white/[0.08]"
      dir={isFa ? 'rtl' : 'ltr'}
      aria-label={isFa ? 'شروع سریع و ثبت داده‌های اولیه' : 'Quick start checklist'}
    >
      <header>
        <h3 className="m-0 text-[15px] font-extrabold leading-snug text-[var(--label)] sm:text-base">
          {isFa
            ? 'این‌ها را پر کن تا بقیه صفحه خودش کامل شود'
            : 'Fill these in and the rest of the page fills itself'}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-[var(--label-2)]">
          {isFa
            ? 'هر عددی که اینجا می‌بینی از ثبت‌های خودت می‌آید. هیچ داده‌ای به جایی فرستاده نمی‌شود.'
            : 'Every number here comes from what you log. Nothing is sent anywhere.'}
        </p>
      </header>

      <ul className="m-0 mt-3.5 flex list-none flex-col gap-0.5 p-0">
        {items.map(item => (
          <li key={item.id}>
            <button
              type="button"
              onClick={item.onClick}
              className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-2 py-2.5 text-start transition-colors hover:bg-black/[0.04] active:bg-black/[0.06] focus-visible:outline-2 focus-visible:outline-blue-500 dark:hover:bg-white/[0.05] dark:active:bg-white/[0.08]"
            >
              <span className="flex min-w-0 items-center gap-3">
                {item.done ? (
                  <span
                    aria-hidden="true"
                    className="grid size-[18px] shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-500"
                  >
                    <Icon name="check" size={11} />
                  </span>
                ) : (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    className="size-[18px] shrink-0 text-[var(--label-3)]"
                  >
                    <circle
                      cx="10"
                      cy="10"
                      r="7.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeDasharray="3.2 2.6"
                    />
                  </svg>
                )}
                <span
                  className={`truncate text-[13.5px] font-semibold leading-snug ${
                    item.done
                      ? 'text-[var(--label-3)] line-through'
                      : 'text-[var(--label)]'
                  }`}
                >
                  {item.label}
                </span>
              </span>
              <Icon
                name={isFa ? 'chevronLeft' : 'chevronRight'}
                size={15}
                className="shrink-0 text-[var(--label-3)]"
              />
            </button>
          </li>
        ))}
      </ul>
    </motion.section>
  )
}
