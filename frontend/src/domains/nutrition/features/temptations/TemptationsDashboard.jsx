import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import {
  getTodayTemptationLogs,
  calcTodayScore,
} from '@domains/nutrition/lib/temptations/temptations-model.js'
import TemptationsTodayStatusCard from './components/TemptationsTodayStatusCard.jsx'
import TemptationsSelectorCard from './components/TemptationsSelectorCard.jsx'
import TemptationsAllTimeStatsCard from './components/TemptationsAllTimeStatsCard.jsx'
import TemptationsInfoDialog from './components/TemptationsInfoDialog.jsx'

export default function TemptationsDashboard({
  logs = [],
  todayIso,
  onAddLog,
}) {
  const [showInfo, setShowInfo] = useState(false)

  const todayLogs = getTodayTemptationLogs(logs, todayIso)
  const todayScore = calcTodayScore(todayLogs)

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 px-3 py-4 sm:space-y-5 sm:px-4 sm:py-6" dir="rtl">
      {/* Module Intro Card / Header */}
      <div className="flex items-start justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-slate-900/60 sm:p-5">
        <div className="flex items-center gap-3">
          <CardIcon name="shieldCheck" tone="teal" size="md" />
          <div>
            <h1 className="text-lg font-black text-slate-800 dark:text-slate-100 sm:text-xl">
              خوشمزه‌های وسوسه‌انگیز
            </h1>
            <p className="mt-0.5 text-xs font-semibold text-slate-500 dark:text-slate-400 sm:text-sm">
              کمک به مدیریت انتخاب‌های غذایی وسوسه‌انگیز بدون رها کردن کل مسیر
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowInfo(true)}
          aria-label="راهنمای ماژول"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-slate-200/80 text-slate-500 hover:bg-slate-50 dark:border-white/10 dark:text-slate-400 dark:hover:bg-white/5"
        >
          <Icon name="info" size={18} />
        </button>
      </div>

      {/* 1. Today Status Card */}
      <TemptationsTodayStatusCard
        todayLogs={todayLogs}
        todayScore={todayScore}
      />

      {/* 2. Today Entry Selector Card */}
      <TemptationsSelectorCard
        todayLogs={todayLogs}
        onAddLog={onAddLog}
      />

      {/* 3. Experiences So Far (All-time stats) */}
      <TemptationsAllTimeStatsCard
        allLogs={logs}
      />

      {/* Info Dialog */}
      <TemptationsInfoDialog
        isOpen={showInfo}
        onClose={() => setShowInfo(false)}
      />
    </div>
  )
}
