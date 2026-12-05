import React from 'react'
import {
  getTodayTemptationLogs,
  calcTodayScore,
  calcResistanceStreak,
} from '@domains/nutrition/lib/temptations/temptations-model.js'
import TemptationsTodayStatusCard from './components/TemptationsTodayStatusCard.jsx'
import TemptationsUrgeSurfCard from './components/TemptationsUrgeSurfCard.jsx'
import TemptationsSelectorCard from './components/TemptationsSelectorCard.jsx'
import TemptationsAllTimeStatsCard from './components/TemptationsAllTimeStatsCard.jsx'

export default function TemptationsDashboard({
  logs = [],
  todayIso,
  onAddLog,
  onDeleteLog,
  onOpenUTurn,
}) {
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

      {/* 2. Instant Urge-Surfing 3-min Tool */}
      <TemptationsUrgeSurfCard onCompleteResistance={onAddLog} />

      {/* 3. Today Entry Selector Card */}
      <TemptationsSelectorCard
        todayLogs={todayLogs}
        onAddLog={onAddLog}
        onDeleteLog={onDeleteLog}
        onOpenUTurn={onOpenUTurn}
      />

      {/* 4. Experiences So Far (7-day trend, insights & all-time stats) */}
      <TemptationsAllTimeStatsCard
        allLogs={logs}
        todayIso={todayIso}
      />
    </div>
  )
}
