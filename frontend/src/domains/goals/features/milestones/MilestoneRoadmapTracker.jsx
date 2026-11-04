import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { MILESTONE_PHASES } from '../../lib/sports-science.js'

export default function MilestoneRoadmapTracker({ milestones = [] }) {
  if (!milestones.length) {
    return (
      <div className="py-8 text-center text-xs text-[var(--label-3)]">
        با تعیین وزن هدف، ایستگاه‌های نقشه راه خودکار محاسبه می‌شوند.
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-black text-[var(--label)] block">
          ایستگاه‌های نقشه راه
        </span>
        <span className="text-[10px] text-[var(--label-3)]">
          ۴ فاز تدریجی پیشرفت
        </span>
      </div>

      {/* Roadmap List */}
      <div className="space-y-2">
        {milestones.map((ms, idx) => {
          const phase = MILESTONE_PHASES[idx] || MILESTONE_PHASES[0]

          return (
            <div
              key={ms.id || idx}
              className="p-3.5 rounded-2xl bg-[var(--surface-sunken)] border border-black/5 dark:border-white/5 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[var(--surface)] text-[var(--label)] font-black text-xs flex items-center justify-center border border-black/5 dark:border-white/5 shadow-xs shrink-0">
                  {toPersianDigits(ms.step)}
                </div>

                <div>
                  <div className="text-xs font-bold text-[var(--label)]">
                    {phase.titleFa}
                  </div>
                  <div className="text-[10px] text-[var(--label-3)]">
                    {phase.badge} · {toPersianDigits(ms.pct)}٪ کل مسیر
                  </div>
                </div>
              </div>

              <div className="flex items-baseline gap-1">
                <span className="text-sm font-black text-amber-600 dark:text-amber-400 tabular-nums">
                  {toPersianDigits(fmtNum(ms.targetKg))}
                </span>
                <span className="text-[10px] font-bold text-[var(--label-3)]">kg</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
