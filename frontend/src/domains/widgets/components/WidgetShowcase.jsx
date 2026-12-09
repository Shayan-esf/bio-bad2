// Interactive-feeling tilted collage preview of BioPad's Home Screen Widgets.
// Styled with BioPad Ever Health Design System (DESIGN.md): Pearl Alabaster / Dark Sanctuary,
// atmospheric corner glows, Persian digits, and live reaction to glass & opacity controls.
import React from 'react'
import { fmtWidgetNum, fmtWidgetDecimal } from '../lib/widget-snapshot.js'

export default function WidgetShowcase({ snap, glass = false, opacity = 0.92, isFa = true }) {
  const cardStyle = {
    opacity: glass ? Math.max(0.45, Math.min(1, opacity)) : 1,
  }
  const streak = snap?.stats?.streak ?? 12
  const sessions = snap?.stats?.sessionsThisWeek ?? 3
  const goal = snap?.stats?.weeklyGoal ?? 4
  const goalPct = snap?.stats?.goalPct ?? 75
  const waterMl = snap?.water?.valueMl ?? 1500
  const waterGoalMl = snap?.water?.goalMl ?? 2500
  const proteinG = snap?.protein?.valueG ?? 96
  const proteinGoalG = snap?.protein?.goalG ?? 150
  const kcal = snap?.kcal?.value ?? 1640
  const kcalGoal = snap?.kcal?.goal ?? 2200

  return (
    <div
      className="relative h-72 w-full overflow-hidden rounded-3xl border border-black/[0.05] bg-[#f5f7fb] dark:border-white/10 dark:bg-[#0c0e12]"
      aria-hidden="true"
    >
      {/* Subtle atmospheric canvas glow */}
      <div
        className="pointer-events-none absolute -top-12 end-4 h-44 w-44 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(21,93,252,0.18), transparent 70%)' }}
      />
      <div
        className="pointer-events-none absolute -bottom-10 start-4 h-44 w-44 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(113,49,245,0.16), transparent 70%)' }}
      />

      <div
        className="flex h-full w-full items-center justify-center gap-3 px-4"
        style={{ transform: 'rotate(-7deg) scale(0.88)' }}
      >
        {/* Column 1: Water + Protein Vessels */}
        <div className="flex w-36 shrink-0 flex-col gap-2.5">
          <div
            style={cardStyle}
            className="relative overflow-hidden rounded-3xl border border-black/[0.04] bg-white p-3 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-[#141821]"
          >
            <div className="pointer-events-none absolute -top-4 end-0 h-16 w-16 rounded-full bg-[#e0f2fe] opacity-80 blur-xl dark:bg-[#0ea5e9]/20" />
            <div className="relative flex items-center justify-between text-[11px] font-bold text-[#0a090a] dark:text-slate-100">
              <span>{isFa ? 'آب روزانه' : 'Water'}</span>
              <span className="rounded-full bg-[#e0f2fe] px-1.5 py-0.5 text-[10px] text-[#0284c7] dark:bg-sky-950 dark:text-sky-300">
                {fmtWidgetNum(Math.round((waterMl / Math.max(1, waterGoalMl)) * 100), isFa)}٪
              </span>
            </div>
            <div className="relative mt-2 flex items-baseline gap-1">
              <span className="text-2xl font-black text-[#0a090a] dark:text-white">
                {fmtWidgetDecimal(waterMl / 1000, isFa, 1)}
              </span>
              <span className="text-[11px] font-medium text-[#6b7280] dark:text-slate-400">
                {isFa ? `/ ${fmtWidgetDecimal(waterGoalMl / 1000, true, 1)} لیتر` : `/ ${(waterGoalMl / 1000).toFixed(1)} L`}
              </span>
            </div>
            <div className="relative mt-2 rounded-full bg-[#0ea5e9] py-1 text-center text-[10px] font-bold text-white">
              {isFa ? '+ ۲۵۰ میلی‌لیتر' : '+ 250 ml'}
            </div>
          </div>

          <div
            style={cardStyle}
            className="relative overflow-hidden rounded-3xl border border-black/[0.04] bg-white p-3 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-[#141821]"
          >
            <div className="pointer-events-none absolute -top-4 end-0 h-16 w-16 rounded-full bg-[#f3e8ff] opacity-80 blur-xl dark:bg-[#7131f5]/20" />
            <div className="relative flex items-center justify-between text-[11px] font-bold text-[#0a090a] dark:text-slate-100">
              <span>{isFa ? 'پروتئین' : 'Protein'}</span>
              <span className="rounded-full bg-[#f3e8ff] px-1.5 py-0.5 text-[10px] text-[#7131f5] dark:bg-purple-950 dark:text-purple-300">
                {fmtWidgetNum(Math.round((proteinG / Math.max(1, proteinGoalG)) * 100), isFa)}٪
              </span>
            </div>
            <div className="relative mt-1.5 flex items-baseline gap-1">
              <span className="text-2xl font-black text-[#0a090a] dark:text-white">
                {fmtWidgetNum(proteinG, isFa)}
              </span>
              <span className="text-[11px] font-medium text-[#6b7280] dark:text-slate-400">
                {isFa ? `/ ${fmtWidgetNum(proteinGoalG, true)} گرم` : `/ ${proteinGoalG} g`}
              </span>
            </div>
            <div className="relative mt-2 rounded-full bg-[#7131f5] py-1 text-center text-[10px] font-bold text-white">
              {isFa ? '+ ۲۴ گرم' : '+ 24 g'}
            </div>
          </div>
        </div>

        {/* Column 2: Kcal + Heatmap */}
        <div className="flex w-52 shrink-0 flex-col gap-2.5">
          <div
            style={cardStyle}
            className="relative overflow-hidden rounded-3xl border border-black/[0.04] bg-white p-3.5 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-[#141821]"
          >
            <div className="pointer-events-none absolute -top-4 end-0 h-20 w-20 rounded-full bg-[#ffedd5] opacity-80 blur-xl dark:bg-orange-500/20" />
            <div className="relative flex items-center justify-between text-[11px] font-bold text-[#0a090a] dark:text-slate-100">
              <span>{isFa ? 'کالری امروز' : 'Calories'}</span>
              <span className="rounded-full bg-[#ffedd5] px-2 py-0.5 text-[10px] text-[#c2410c] dark:bg-orange-950 dark:text-orange-300">
                {fmtWidgetNum(Math.round((kcal / Math.max(1, kcalGoal)) * 100), isFa)}٪
              </span>
            </div>
            <div className="relative mt-1.5 flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-[#0a090a] dark:text-white">{fmtWidgetNum(kcal, isFa)}</span>
              <span className="text-[11px] text-[#6b7280] dark:text-slate-400">
                {isFa ? `از ${fmtWidgetNum(kcalGoal, true)}` : `/ ${kcalGoal}`}
              </span>
            </div>
            <div className="relative mt-2 grid grid-cols-3 gap-1.5">
              <div className="h-1.5 rounded-full bg-[#7131f5]" />
              <div className="h-1.5 rounded-full bg-[#f97316]" />
              <div className="h-1.5 rounded-full bg-[#0ea5e9]" />
            </div>
          </div>

          <div
            style={cardStyle}
            className="relative overflow-hidden rounded-3xl border border-black/[0.04] bg-white p-3.5 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-[#141821]"
          >
            <div className="pointer-events-none absolute -top-4 end-0 h-20 w-20 rounded-full bg-[#dcfce7] opacity-80 blur-xl dark:bg-emerald-500/20" />
            <div className="relative flex items-center justify-between text-[11px] font-bold text-[#0a090a] dark:text-slate-100">
              <span>{isFa ? 'نقشه فعالیت' : 'Activity'}</span>
              <span className="rounded-full bg-[#eaf9f1] px-2 py-0.5 text-[10px] text-[#15803d] dark:bg-emerald-950 dark:text-emerald-300">
                {isFa ? `${fmtWidgetNum(streak, true)} روز` : `${streak}d`}
              </span>
            </div>
            <div className="relative mt-2.5 grid grid-cols-12 gap-1">
              {Array.from({ length: 36 }).map((_, idx) => {
                const lvl = [0, 2, 1, 4, 0, 3, 2, 0, 1, 4, 3, 1][idx % 12]
                const bg = [
                  'bg-slate-200/80 dark:bg-slate-800',
                  'bg-blue-200 dark:bg-blue-900',
                  'bg-blue-400 dark:bg-blue-700',
                  'bg-blue-500 dark:bg-blue-500',
                  'bg-[#155dfc] dark:bg-blue-400',
                ][lvl]
                return <div key={idx} className={`h-2.5 w-2.5 rounded-[3px] ${bg}`} />
              })}
            </div>
          </div>
        </div>

        {/* Column 3: Stats */}
        <div className="hidden w-36 shrink-0 flex-col gap-2.5 sm:flex">
          <div
            style={cardStyle}
            className="relative overflow-hidden rounded-3xl border border-black/[0.04] bg-white p-3.5 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-[#141821]"
          >
            <div className="pointer-events-none absolute -top-4 end-0 h-16 w-16 rounded-full bg-[#dcfce7] opacity-80 blur-xl dark:bg-emerald-500/20" />
            <div className="relative text-[11px] font-bold text-[#0a090a] dark:text-slate-100">
              {isFa ? 'آمار هفته' : 'Weekly Stats'}
            </div>
            <div className="relative mt-2 text-3xl font-black text-[#155dfc] dark:text-blue-400">
              {fmtWidgetNum(goalPct, isFa)}٪
            </div>
            <div className="relative mt-1 text-[11px] text-[#6b7280] dark:text-slate-400">
              {isFa ? `${fmtWidgetNum(sessions, true)} از ${fmtWidgetNum(goal, true)} جلسه` : `${sessions}/${goal} sessions`}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
