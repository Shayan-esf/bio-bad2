import React, { useState } from 'react'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import {
  getTodayTemptationLogs,
  calcTodayScore,
  calcResistanceStreak,
} from '@domains/nutrition/lib/temptations/temptations-model.js'
import TemptationsTodayStatusCard from './components/TemptationsTodayStatusCard.jsx'
import TemptationsUrgeSurfCard from './components/TemptationsUrgeSurfCard.jsx'
import TemptationsSelectorCard from './components/TemptationsSelectorCard.jsx'
import TemptationsAllTimeStatsCard from './components/TemptationsAllTimeStatsCard.jsx'

const TABS = [
  { id: 'today', label: 'امروز', icon: 'shieldCheck' },
  { id: 'trends', label: 'آمار و روند', icon: 'chart' },
]

export default function TemptationsDashboard({
  logs = [],
  todayIso,
  onAddLog,
  onDeleteLog,
  onOpenUTurn,
}) {
  const [tab, setTab] = useState('today')
  const todayLogs = getTodayTemptationLogs(logs, todayIso)
  const todayScore = calcTodayScore(todayLogs)
  const streak = calcResistanceStreak(logs, todayIso)

  return (
    <div className="w-full space-y-3.5" dir="rtl">
      {/* 1. Today Status Hero Card */}
      <TemptationsTodayStatusCard
        todayLogs={todayLogs}
        todayScore={todayScore}
        streak={streak}
      />

      {/* Clean 2-Tab Segmented Navigation */}
      <nav
        aria-label="بخش‌های مدیریت وسوسه"
        className="grid grid-cols-2 gap-1.5 rounded-2xl bg-emerald-500/[0.08] p-1.5"
      >
        {TABS.map(({ id, label, icon }) => {
          const active = tab === id
          return (
            <button
              key={id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => setTab(id)}
              className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-3 text-xs font-black transition-colors ${
                active
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-[var(--label-2)] hover:bg-emerald-500/10'
              }`}
            >
              <IllustratedIcon name={icon} size={18} className="shrink-0" />
              <span>{label}</span>
            </button>
          )
        })}
      </nav>

      {/* Today Tab Panel */}
      <div hidden={tab !== 'today'} className="space-y-3.5">
        <TemptationsUrgeSurfCard onCompleteResistance={onAddLog} />
        <TemptationsSelectorCard
          todayLogs={todayLogs}
          onAddLog={onAddLog}
          onDeleteLog={onDeleteLog}
          onOpenUTurn={onOpenUTurn}
        />
      </div>

      {/* Trends Tab Panel */}
      <div hidden={tab !== 'trends'} className="space-y-3.5">
        <TemptationsAllTimeStatsCard
          allLogs={logs}
          todayIso={todayIso}
        />
      </div>
    </div>
  )
}
