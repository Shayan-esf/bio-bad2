import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { t, baseLang, getLang } from '../../../lib/i18n/i18n.js'
import Icon from '../../../components/ui/Icon.jsx'
import { countItemSets } from '../features/routine-management/RoutineManagementSection.jsx'

export default function PlanStatsBar({ S }) {
  const isFa = baseLang(getLang()) === 'fa'
  const routines = S.routines || []

  const stats = useMemo(() => {
    let exTotal = 0
    let setsTotal = 0
    for (const r of routines) {
      exTotal += r.ex?.length || 0
      for (const item of r.ex || []) {
        setsTotal += countItemSets(item)
      }
    }
    // Estimate: ~2.5 min per set (working set + rest)
    const estMinutes = setsTotal * 2.5
    const estHours = Math.round((estMinutes / 60) * 10) / 10

    return {
      routinesCount: routines.length,
      exTotal,
      setsTotal,
      estHours,
    }
  }, [routines])

  if (routines.length === 0) return null

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3.5">
      {/* 1. Routines */}
      <motion.div
        whileHover={{ y: -2 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        className="metric-stat-card blue bg-gradient-to-br from-blue-500/[0.09] via-[var(--surface)] to-[var(--surface)] border-blue-500/25 dark:border-blue-400/20"
      >
        <div className="metric-stat-top">
          <div className="metric-stat-icon-wrap blue">
            <Icon name="clipboard" />
          </div>
          <span className="metric-stat-badge">{isFa ? 'روتین‌ها' : t('Routines')}</span>
        </div>
        <div className="metric-stat-body">
          <div className="metric-stat-val-row">
            <span className="metric-stat-num">
              {isFa ? toPersianDigits(stats.routinesCount) : stats.routinesCount}
            </span>
            <span className="metric-stat-unit">{isFa ? 'برنامه' : t('routines')}</span>
          </div>
          <span className="metric-stat-lbl">{isFa ? 'روتین‌های تمرینی' : t('Workout routines')}</span>
        </div>
      </motion.div>

      {/* 2. Exercises */}
      <motion.div
        whileHover={{ y: -2 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        className="metric-stat-card green bg-gradient-to-br from-emerald-500/[0.09] via-[var(--surface)] to-[var(--surface)] border-emerald-500/25 dark:border-emerald-400/20"
      >
        <div className="metric-stat-top">
          <div className="metric-stat-icon-wrap green">
            <Icon name="dumbbell" />
          </div>
          <span className="metric-stat-badge">{isFa ? 'حرکات' : t('Exercises')}</span>
        </div>
        <div className="metric-stat-body">
          <div className="metric-stat-val-row">
            <span className="metric-stat-num">
              {isFa ? toPersianDigits(stats.exTotal) : stats.exTotal}
            </span>
            <span className="metric-stat-unit">{isFa ? 'حرکت' : t('exercises')}</span>
          </div>
          <span className="metric-stat-lbl">{isFa ? 'حرکات برنامه‌ریزی‌شده' : t('Planned exercises')}</span>
        </div>
      </motion.div>

      {/* 3. Total Sets */}
      <motion.div
        whileHover={{ y: -2 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        className="metric-stat-card orange bg-gradient-to-br from-amber-500/[0.09] via-[var(--surface)] to-[var(--surface)] border-amber-500/25 dark:border-amber-400/20"
      >
        <div className="metric-stat-top">
          <div className="metric-stat-icon-wrap orange">
            <Icon name="repeat" />
          </div>
          <span className="metric-stat-badge">{isFa ? 'ست‌ها' : t('Sets')}</span>
        </div>
        <div className="metric-stat-body">
          <div className="metric-stat-val-row">
            <span className="metric-stat-num text-amber-600 dark:text-amber-400">
              {isFa ? toPersianDigits(stats.setsTotal) : stats.setsTotal}
            </span>
            <span className="metric-stat-unit">{isFa ? 'ست' : t('sets')}</span>
          </div>
          <span className="metric-stat-lbl">{isFa ? 'مجموع ست‌های هفته' : t('Weekly total sets')}</span>
        </div>
      </motion.div>

      {/* 4. Est. Duration */}
      <motion.div
        whileHover={{ y: -2 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        className="metric-stat-card purple bg-gradient-to-br from-purple-500/[0.09] via-[var(--surface)] to-[var(--surface)] border-purple-500/25 dark:border-purple-400/20"
      >
        <div className="metric-stat-top">
          <div className="metric-stat-icon-wrap purple">
            <Icon name="clock" />
          </div>
          <span className="metric-stat-badge">{isFa ? 'زمان' : t('Duration')}</span>
        </div>
        <div className="metric-stat-body">
          <div className="metric-stat-val-row">
            <span className="metric-stat-num">
              {isFa ? `~${toPersianDigits(stats.estHours)}` : `~${stats.estHours}`}
            </span>
            <span className="metric-stat-unit">{isFa ? 'ساعت' : t('hrs')}</span>
          </div>
          <span className="metric-stat-lbl">{isFa ? 'تخمین زمان تمرین' : t('Est. workout time')}</span>
        </div>
      </motion.div>
    </div>
  )
}
