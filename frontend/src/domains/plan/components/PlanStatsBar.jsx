import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { countItemSets } from '../features/routine-management/RoutineManagementSection.jsx'
import PlanStatsDetailModal from './PlanStatsDetailModal.jsx'

export default function PlanStatsBar({ S }) {
  const isFa = baseLang(getLang()) === 'fa'
  const routines = S.routines || []
  const [selectedStat, setSelectedStat] = useState(null)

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

  const cards = useMemo(() => {
    const num = (n) => (isFa ? toPersianDigits(n) : n)
    return [
      {
        key: 'routines',
        color: 'blue',
        icon: 'clipboard',
        value: num(stats.routinesCount),
        unit: isFa ? 'برنامه' : t('routines'),
        label: isFa ? 'روتین‌ها' : t('Routines'),
      },
      {
        key: 'exercises',
        color: 'green',
        icon: 'dumbbell',
        value: num(stats.exTotal),
        unit: isFa ? 'حرکت' : t('exercises'),
        label: isFa ? 'حرکات برنامه' : t('Exercises'),
      },
      {
        key: 'sets',
        color: 'orange',
        icon: 'repeat',
        value: num(stats.setsTotal),
        unit: isFa ? 'ست' : t('sets'),
        label: isFa ? 'ست‌های هفته' : t('Sets'),
      },
      {
        key: 'duration',
        color: 'purple',
        icon: 'clock',
        value: `~${num(stats.estHours)}`,
        unit: isFa ? 'ساعت' : t('hrs'),
        label: isFa ? 'زمان تمرین' : t('Duration'),
      },
    ]
  }, [stats, isFa])

  if (routines.length === 0) return null

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3.5">
        {cards.map((card) => (
          <motion.div
            key={card.key}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            onClick={() => setSelectedStat(card.key)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                setSelectedStat(card.key)
              }
            }}
            role="button"
            tabIndex={0}
            aria-label={
              isFa
                ? `مشاهده تحلیل ${card.label}`
                : `View ${card.label} analysis`
            }
            className={`metric-stat-card plan-stat-card ${card.color} cursor-pointer select-none transition-transform`}
          >
            <div className="plan-stat-head">
              <div className={`metric-stat-icon-wrap ${card.color}`}>
                <Icon name={card.icon} />
              </div>
              <span className="plan-stat-title">{card.label}</span>
            </div>
            <div className="metric-stat-val-row">
              <span className="metric-stat-num">{card.value}</span>
              <span className="metric-stat-unit">{card.unit}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* 3D Multi-State Character & Stats Insights Modal */}
      <PlanStatsDetailModal
        isOpen={Boolean(selectedStat)}
        initialStatKey={selectedStat || 'routines'}
        stats={stats}
        onClose={() => setSelectedStat(null)}
      />
    </>
  )
}
