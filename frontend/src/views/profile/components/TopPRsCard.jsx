import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { formatPersianDateShort, toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { ProfileBox } from './ProfileShared.jsx'

const RANK_STYLES = [
  'bg-amber-400/20 text-amber-700 dark:text-amber-300 border-amber-400/30',
  'bg-slate-400/15 text-slate-700 dark:text-slate-300 border-slate-400/25',
  'bg-orange-400/15 text-orange-700 dark:text-orange-300 border-orange-400/25',
]

/**
 * Top Personal Records Card (Top 3 lifts by estimated 1RM from S.workouts)
 */
export default function TopPRsCard({
  records = [],
  unit = 'kg',
  onOpenStats,
  isFa = true,
}) {
  const fmt = n => (isFa ? toPersianDigits(n) : String(n))
  const unitLabel = unit === 'lb' ? (isFa ? 'پوند' : 'lb') : (isFa ? 'کیلو' : 'kg')

  return (
    <ProfileBox
      title={isFa ? 'رکوردهای شخصی برتر' : 'Top Personal Records'}
      count={records.length > 0 ? fmt(records.length) : null}
      onMore={onOpenStats}
      moreLabel={isFa ? 'مشاهده همه' : 'See all'}
      glowColor="rgba(234, 179, 8, 0.14)"
    >
      {records.length > 0 ? (
        <div className="space-y-2">
          {records.map((rec, idx) => {
            const oneRm = Math.round(rec.best1rm || rec.bestWeight || 0)
            const weight = Math.round((rec.bestWeight || 0) * 10) / 10
            const dateStr = rec.lastDate
              ? (isFa ? formatPersianDateShort(rec.lastDate) : rec.lastDate)
              : ''

            return (
              <div
                key={rec.id || idx}
                className="rounded-2xl bg-[var(--surface-card)] border border-black/[0.04] dark:border-white/[0.06] px-3 py-2.5 flex items-center justify-between gap-2.5"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-7 h-7 rounded-xl border text-[12px] font-black flex items-center justify-center shrink-0 tabular-nums ${
                      RANK_STYLES[idx] || RANK_STYLES[2]
                    }`}
                  >
                    {fmt(idx + 1)}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[13px] font-extrabold text-[var(--label)] truncate">
                      {rec.name}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--label-3)]">
                      <span className="tabular-nums">
                        {fmt(weight)} {unitLabel} × {fmt(rec.bestReps || 1)}
                      </span>
                      {dateStr && (
                        <>
                          <span>·</span>
                          <span>{dateStr}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-end shrink-0">
                  <div className="text-[16px] font-black text-[var(--label)] leading-none tabular-nums">
                    {fmt(oneRm)}
                  </div>
                  <div className="mt-1 text-[9.5px] font-bold text-[var(--label-3)] uppercase">
                    {isFa ? `1RM (${unitLabel})` : `1RM ${unitLabel}`}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="py-5 flex flex-col items-center justify-center text-center">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-2">
            <Icon name="trophy" style={{ fontSize: 19 }} />
          </div>
          <div className="text-[12.5px] font-extrabold text-[var(--label)]">
            {isFa ? 'هنوز رکوردی ثبت نشده است' : 'No personal records yet'}
          </div>
          <div className="mt-0.5 text-[11px] font-medium text-[var(--label-3)]">
            {isFa
              ? 'با ثبت اولین ست‌های تمرینی، ۳ رکورد برترت اینجا نمایش داده می‌شوند'
              : 'Log your working sets to showcase your top 3 lifts here'}
          </div>
        </div>
      )}
    </ProfileBox>
  )
}
