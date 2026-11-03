import { useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { upcomingMilestonesFor } from '../../lib/womens/womens-model.js'

/**
 * CyclePredictionsCard («روزهای پیش رو»)
 * 1:1 port of Flutter `CyclePredictionsCard` from `cycle_cards.dart`.
 * Displays upcoming milestones ahead in the active cycle, days remaining,
 * milestone icons and day markers.
 */
export default function CyclePredictionsCard({
  day = 14
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const upcoming = useMemo(() => upcomingMilestonesFor(day), [day])

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <h4 className="text-[13px] font-extrabold text-[#0A090A] dark:text-white m-0 mb-3">
        {isFa ? 'روزهای پیش رو' : 'Upcoming Milestones'}
      </h4>

      {/* 2. Empty state or List */}
      {upcoming.length === 0 ? (
        <p className="text-[11.5px] leading-[1.8] text-[#777677] dark:text-slate-400 m-0 py-2">
          {isFa
            ? 'چرخه به انتهای خود رسیده؛ با شروع پریود، چرخه‌ی تازه ثبت می‌شود.'
            : 'Cycle reached its end; new cycle will start with the next period.'}
        </p>
      ) : (
        <div className="space-y-3">
          {upcoming.map((m) => (
            <div key={m.id} className="flex items-center gap-2.5">
              {/* Rounded icon box */}
              <div
                className="w-[38px] h-[38px] rounded-[13px] flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: `${m.color}1F`,
                  color: m.color
                }}
              >
                <Icon name={m.icon || 'circle'} size={18} />
              </div>

              {/* Title & Cycle Day */}
              <div className="flex-1 min-w-0">
                <span className="text-[12px] font-extrabold text-[#0A090A] dark:text-white truncate block">
                  {m.title}
                </span>

                <span className="text-[9.5px] text-[#777677] dark:text-slate-400 block mt-0.5">
                  {isFa ? `روز ${toPersianDigits(m.day)} چرخه` : `Day ${m.day} of cycle`}
                </span>
              </div>

              {/* Days left pill badge */}
              <div className="px-2.5 py-1.5 rounded-[10px] bg-[var(--surface-2,#F7F7F7)] dark:bg-slate-800/60 text-[#0A090A] dark:text-white shrink-0">
                <span className="text-[10px] font-extrabold">
                  {isFa ? `${toPersianDigits(m.daysLeft)} روز دیگر` : `${m.daysLeft} days away`}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
