// Visual preview of BioPad's Live Workout notification & Rest-over alert banner (DESIGN.md).
import React from 'react'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'

export default function AlertsShowcase({ alarmStyle = 'loud', restGlow = true }) {
  const isFa = baseLang(getLang()) === 'fa'
  const styleLabel = alarmStyle === 'quiet'
    ? (isFa ? 'آرام' : 'Quiet')
    : alarmStyle === 'vibrate'
      ? (isFa ? 'فقط لرزش' : 'Vibrate only')
      : (isFa ? 'بلند و واضح' : 'Loud')

  return (
    <div className="relative overflow-hidden rounded-3xl border border-black/[0.05] bg-[#f5f7fb] p-4 dark:border-white/10 dark:bg-[#0c0e12]">
      {restGlow && (
        <div
          className="pointer-events-none absolute inset-0 rounded-3xl"
          style={{ boxShadow: 'inset 0 0 26px 4px rgba(21, 93, 252, 0.22)' }}
        />
      )}
      <div className="relative space-y-2.5">
        {/* Live Workout ongoing notification mock */}
        <div className="rounded-2xl border border-black/[0.05] bg-white p-3.5 shadow-sm dark:border-white/10 dark:bg-[#141821]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#155dfc]" />
              <span className="text-xs font-extrabold text-[#0a090a] dark:text-white">
                {isFa ? 'پرس سینه هالتر · ست ۳ از ۴' : 'Barbell Bench Press · Set 3/4'}
              </span>
            </div>
            <span className="rounded-full bg-[#eaf9f1] px-2 py-0.5 text-[10.5px] font-bold text-[#15803d] dark:bg-emerald-950 dark:text-emerald-300">
              {isFa ? '۰۱:۱۵ استراحت' : '01:15 Rest'}
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div className="h-full w-3/4 rounded-full bg-[#155dfc]" />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-[#6b7280] dark:text-slate-400">
            <span>{isFa ? 'بعدی: قفسه سینه دمبل' : 'Next: Dumbbell Fly'}</span>
            <span className="font-semibold text-[#155dfc] dark:text-blue-400">
              {isFa ? 'رد استراحت · +۱۵ث' : 'Skip · +15s'}
            </span>
          </div>
        </div>

        {/* Rest alarm status pill */}
        <div className="flex items-center justify-between rounded-2xl border border-black/[0.04] bg-white/90 px-3.5 py-2.5 text-xs dark:border-white/10 dark:bg-[#141821]/90">
          <span className="font-semibold text-[#0a090a] dark:text-slate-200">
            {isFa ? 'سبک آلارم پایان استراحت' : 'Rest-over alarm style'}
          </span>
          <span className="rounded-full bg-[#eff6ff] px-2.5 py-0.5 text-[11px] font-bold text-[#155dfc] dark:bg-blue-950 dark:text-blue-300">
            {styleLabel}
          </span>
        </div>
      </div>
    </div>
  )
}
