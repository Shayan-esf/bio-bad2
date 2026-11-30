import React, { useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import DossierCard from '@domains/coaching/components/ui/DossierCard.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { useStore } from '@store/core/useStore.js'
import {
  TEMPTATION_ITEMS,
  DAILY_MAX_SCORE,
  getTodayTemptationLogs,
  calcTodayScore,
  calcTotalCounts,
} from '@domains/nutrition/lib/temptations/temptations-model.js'

// Realistic starter logs for demo trainee (سهراب مرادی) if no actual logs exist yet
const DEMO_TRAINEE_LOGS = [
  { id: 'demo_1', date: todayISO(), time: '13:45', itemId: 'fast_food', points: 15, label: 'فست‌فود یا پیتزا' },
  { id: 'demo_2', date: todayISO(), time: '17:20', itemId: 'sweets', points: 15, label: 'شیرینی یا دسر' },
  { id: 'demo_3', date: '2026-11-28', time: '20:10', itemId: 'greasy_food', points: 15, label: 'غذای چرب' },
  { id: 'demo_4', date: '2026-11-27', time: '15:30', itemId: 'snacks', points: 15, label: 'تنقلات ناسالم' },
]

export default function TraineeTemptationReportCard({
  selectedTrainee,
  todayIso = todayISO(),
}) {
  const traineeName = selectedTrainee?.name || 'شاگرد'
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)

  const logs = useMemo(() => {
    // 1. Direct from selectedTrainee
    if (Array.isArray(selectedTrainee?.temptations?.logs) && selectedTrainee.temptations.logs.length > 0) {
      return selectedTrainee.temptations.logs
    }
    if (Array.isArray(selectedTrainee?.temptations) && selectedTrainee.temptations.length > 0) {
      return selectedTrainee.temptations
    }

    // 2. From S.trainer.trainees
    const inStore = S?.trainer?.trainees?.find(t => t.id === selectedTrainee?.id)
    if (Array.isArray(inStore?.temptations?.logs) && inStore.temptations.logs.length > 0) {
      return inStore.temptations.logs
    }
    if (Array.isArray(inStore?.temptations) && inStore.temptations.length > 0) {
      return inStore.temptations
    }

    // 3. From S.traineeTemptations map
    if (selectedTrainee?.id && Array.isArray(S?.traineeTemptations?.[selectedTrainee.id])) {
      return S.traineeTemptations[selectedTrainee.id]
    }

    // 4. If viewing self as trainee
    if (
      (selectedTrainee?.id && (selectedTrainee.id === user?.id || selectedTrainee.id === `tr_${user?.id}`)) ||
      selectedTrainee?.isSelf
    ) {
      if (Array.isArray(S?.temptations?.logs) && S.temptations.logs.length > 0) {
        return S.temptations.logs
      }
    }

    // 5. Fallback demo data for default demo trainee (سهراب مرادی)
    if (selectedTrainee?.id === 'tr_1') {
      return DEMO_TRAINEE_LOGS
    }

    return []
  }, [selectedTrainee, S, user])

  const todayLogs = useMemo(
    () => getTodayTemptationLogs(logs, todayIso),
    [logs, todayIso]
  )
  const todayScore = useMemo(() => calcTodayScore(todayLogs), [todayLogs])
  const counts = useMemo(() => calcTotalCounts(logs), [logs])
  const recentLogs = useMemo(() => logs.slice(0, 5), [logs])

  const pct = Math.min(100, Math.max(0, Math.round((todayScore / DAILY_MAX_SCORE) * 100)))

  return (
    <DossierCard
      icon="shieldCheck"
      title="گزارش خوشمزه‌های وسوسه‌انگیز"
      subtitle={`مدیریت هوس‌های غذایی و مقاومت‌های ثبت‌شده توسط ${traineeName}`}
      action={
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-extrabold text-teal-700 dark:bg-teal-950/40 dark:text-teal-300">
            {toPersianDigits(todayScore)} / {toPersianDigits(DAILY_MAX_SCORE)} امتیاز امروز
          </span>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Top Summary Metrics */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
          {/* Today Score */}
          <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3 dark:border-white/5 dark:bg-white/5">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
              امتیاز مقاومت امروز
            </span>
            <div className="mt-1.5 flex items-baseline gap-1">
              <span className="text-xl font-black text-slate-800 dark:text-slate-100">
                {toPersianDigits(todayScore)}
              </span>
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
                / {toPersianDigits(DAILY_MAX_SCORE)}
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-teal-500 transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          {/* Today Entries Count */}
          <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3 dark:border-white/5 dark:bg-white/5">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
              ثبت‌های امروز
            </span>
            <div className="mt-1.5 text-xl font-black text-slate-800 dark:text-slate-100">
              {toPersianDigits(todayLogs.length)}
            </div>
            <span className="text-[10px] text-slate-400 dark:text-slate-500">
              {todayLogs.length > 0 ? 'دارای ثبت در تاریخ جاری' : 'بدون ثبت امروز'}
            </span>
          </div>

          {/* Total Lifetime Resistances */}
          <div className="col-span-2 rounded-xl border border-slate-200/70 bg-slate-50/70 p-3 dark:border-white/5 dark:bg-white/5 sm:col-span-1">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
              مجموع کل تجربه‌ها
            </span>
            <div className="mt-1.5 text-xl font-black text-slate-800 dark:text-slate-100">
              {toPersianDigits(counts.totalCount)}
            </div>
            <span className="text-[10px] text-slate-400 dark:text-slate-500">
              کل موارد ثبت‌شده تاکنون
            </span>
          </div>
        </div>

        {/* Categories Breakdown Grid */}
        <div>
          <h4 className="mb-2 text-xs font-black text-slate-700 dark:text-slate-200">
            توزیع مقاومت در برابر وسوسه‌ها
          </h4>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {TEMPTATION_ITEMS.map(item => {
              const count = counts[item.id] || 0
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-white p-2.5 shadow-xs dark:border-white/5 dark:bg-slate-900/40"
                >
                  <div className="flex items-center gap-2 overflow-hidden">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate text-xs font-bold text-slate-700 dark:text-slate-300">
                      {item.label}
                    </span>
                  </div>
                  <span className="shrink-0 text-xs font-black text-slate-800 dark:text-slate-100">
                    {toPersianDigits(count)}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Recent Logs Table / List */}
        <div>
          <h4 className="mb-2 text-xs font-black text-slate-700 dark:text-slate-200">
            آخرین ثبت‌های شاگرد
          </h4>
          {recentLogs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400 dark:border-white/10 dark:text-slate-500">
              ثبتی در پرونده این شاگرد وجود ندارد.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/70 bg-white dark:divide-white/5 dark:border-white/5 dark:bg-slate-900/40">
              {recentLogs.map(log => (
                <div
                  key={log.id}
                  className="flex items-center justify-between p-2.5 text-xs sm:p-3"
                >
                  <div className="flex items-center gap-2">
                    <CardIcon name="shieldCheck" tone="teal" size="sm" />
                    <div>
                      <span className="font-bold text-slate-800 dark:text-slate-100">
                        {log.label || log.itemId}
                      </span>
                      <div className="text-[10px] text-slate-400 dark:text-slate-500">
                        {toPersianDigits(log.date)} {log.time ? `• ${toPersianDigits(log.time)}` : ''}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-black ${
                      log.points > 0
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-400'
                    }`}
                  >
                    {log.points > 0 ? `+${toPersianDigits(log.points)} امتیاز` : 'ثبت روز'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DossierCard>
  )
}
