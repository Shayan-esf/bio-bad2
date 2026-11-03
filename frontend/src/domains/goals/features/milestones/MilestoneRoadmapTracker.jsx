import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { MILESTONE_PHASES } from '../../lib/sports-science.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

export default function MilestoneRoadmapTracker({ milestones = [] }) {
  return (
    <div className="space-y-4">
      <div className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-500/10 to-indigo-500/10 border border-purple-500/20 flex items-center gap-3">
        <CardIcon name="trophy" tone="purple" size="sm" />
        <div className="text-xs text-[var(--label)] leading-relaxed">
          نقشه راه فیزیولوژیک به <strong>۴ ایستگاه علمی</strong> تقسیم شده است تا پیشرفت به شکل پیوسته و بدون فلات تثبیت شود:
        </div>
      </div>

      {/* Roadmap List */}
      <div className="space-y-3 relative before:absolute before:top-4 before:bottom-4 before:right-6 before:w-0.5 before:bg-black/5 dark:before:bg-white/10">
        {milestones.map((ms, idx) => {
          const phase = MILESTONE_PHASES[idx] || MILESTONE_PHASES[0]

          return (
            <div
              key={ms.id || idx}
              className="p-4 rounded-3xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex items-start gap-3.5 relative z-10 transition-all hover:border-black/10 dark:hover:border-white/10"
            >
              {/* Checkpoint Step Circle */}
              <div
                className={`w-9 h-9 rounded-2xl flex items-center justify-center font-black text-xs shrink-0 shadow-xs ${
                  phase.tone === 'purple'
                    ? 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/30'
                    : phase.tone === 'amber'
                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                    : phase.tone === 'mint'
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                    : 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30'
                }`}
              >
                {toPersianDigits(ms.step)}
              </div>

              {/* Checkpoint Details */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="text-xs font-black text-[var(--label)]">
                    {phase.titleFa}
                  </span>
                  <div className="flex items-baseline gap-1" dir="ltr">
                    <span className="text-sm font-black text-amber-600 dark:text-amber-400 tabular-nums">
                      {toPersianDigits(fmtNum(ms.targetKg))}
                    </span>
                    <span className="text-[10px] text-[var(--label-2)] font-bold">kg</span>
                  </div>
                </div>

                <div className="text-[11px] text-[var(--label-3)] mt-1 leading-snug">
                  {phase.descFa}
                </div>

                <div className="mt-2 flex items-center gap-2">
                  <span className="text-[9.5px] font-black px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/5 text-[var(--label-2)] border border-black/5 dark:border-white/5">
                    {phase.badge} · {toPersianDigits(ms.pct)}٪ کل مسیر
                  </span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
