import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { UPCOMING_MILESTONES } from '../../lib/womens/womens-model.js'

/**
 * CyclePredictionsCard
 * Upcoming milestones in the cycle: ovulation, PMS start, next period countdown.
 */
export default function CyclePredictionsCard({
  day = 14
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const upcoming = UPCOMING_MILESTONES.filter((m) => m.day >= day)

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h4 className="text-[13.5px] font-extrabold text-[#0A090A] dark:text-white m-0">
            {isFa ? 'پیش‌بینی روزهای آینده' : 'Upcoming Milestones'}
          </h4>
          <span className="text-[10px] text-[#777677] dark:text-slate-400">
            {isFa ? 'رویدادهای پیش‌رو در چرخه جاری' : 'Forecast of key physiological events'}
          </span>
        </div>
        <Icon name="calendar" size={16} className="text-slate-400" />
      </div>

      {/* Milestones List */}
      <div className="space-y-2">
        {upcoming.length === 0 ? (
          <p className="text-[11px] text-slate-500 dark:text-slate-400 m-0 py-2 text-center">
            {isFa ? 'چرخه جاری به پایان رسیده است؛ با ثبت پریود چرخه جدید آغاز می‌شود.' : 'Cycle completed.'}
          </p>
        ) : (
          upcoming.slice(0, 4).map((m) => {
            const diff = m.day - day
            return (
              <div
                key={m.id}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-white/5 flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${m.color}15`, color: m.color }}
                  >
                    <Icon name={m.icon || 'circle'} size={14} />
                  </div>
                  <div>
                    <span className="text-[11.5px] font-extrabold text-[#0A090A] dark:text-white block">
                      {m.title}
                    </span>
                    <span className="text-[9.5px] text-[#777677] dark:text-slate-400">
                      {isFa ? `روز ${toPersianDigits(m.day)} چرخه` : `Day ${m.day}`}
                    </span>
                  </div>
                </div>

                <span
                  className="text-[11px] font-extrabold px-2.5 py-1 rounded-lg"
                  style={{ backgroundColor: `${m.color}15`, color: m.color }}
                >
                  {diff === 0
                    ? isFa ? 'امروز' : 'Today'
                    : isFa ? `${toPersianDigits(diff)} روز دیگر` : `in ${diff} days`}
                </span>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
