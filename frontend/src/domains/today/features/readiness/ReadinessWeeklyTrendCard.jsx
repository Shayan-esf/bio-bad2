import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { calculateWeeklyReadinessHistory } from '../../../../lib/readiness/readiness-model.js'
import Icon from '../../../../components/ui/Icon.jsx'

export default function ReadinessWeeklyTrendCard({ S, targetIso }) {
  const isFa = baseLang(getLang()) === 'fa'
  const weekData = calculateWeeklyReadinessHistory(S, targetIso, 7)

  const avgScore = Math.round(
    weekData.reduce((acc, d) => acc + d.score, 0) / weekData.length
  )

  return (
    <section className="card p-5 mb-4 rounded-3xl bg-gradient-to-br from-blue-500/[0.07] via-[var(--surface)] to-[var(--surface)] border border-blue-500/20 dark:border-blue-400/20 text-start shadow-xs">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-sky-500/15 text-[#0284C7] flex items-center justify-center">
            <Icon name="bolt" style={{ fontSize: 14 }} />
          </div>
          <div>
            <h3 className="m-0 text-[13.5px] font-black text-[var(--label)]">
              {isFa ? 'روند شارژ باتری در ۷ روز گذشته' : '7-Day Battery Charge Trend'}
            </h3>
            <span className="text-[11px] text-[var(--label-2)]">
              {isFa ? 'نوسان توان ریکاوری سیستم عصبی و عضلانی' : 'CNS recovery trajectory'}
            </span>
          </div>
        </div>

        <div className="text-end">
          <span className="text-[10.5px] text-[var(--label-2)] block font-medium">
            {isFa ? 'میانگین شارژ:' : 'Avg:'}
          </span>
          <span className="text-[13px] font-black text-[#0284C7]">
            {toPersianDigits(avgScore)}٪
          </span>
        </div>
      </div>

      {/* 7-Day Battery Columns */}
      <div className="grid grid-cols-7 gap-1.5 pt-2">
        {weekData.map((d, idx) => {
          const isToday = d.dateIso === targetIso
          return (
            <div
              key={d.dateIso}
              className={`flex flex-col items-center p-1.5 rounded-xl transition-all ${
                isToday
                  ? 'bg-[#0284C7]/15 border border-[#0284C7]/40 scale-[1.03]'
                  : 'bg-[var(--surface-card)] border border-black/[0.03] dark:border-white/[0.04]'
              }`}
            >
              {/* Score on top */}
              <span
                className="text-[11px] font-black leading-tight mb-1"
                style={{ color: d.tone }}
              >
                {toPersianDigits(d.score)}
              </span>

              {/* Vertical Battery Bar */}
              <div className="w-full max-w-[20px] h-18 rounded-lg bg-black/5 dark:bg-white/5 p-0.5 flex flex-col justify-end relative overflow-hidden">
                {/* Positive Anode Cap simulation */}
                <div className="absolute top-0 inset-x-1.5 h-1 rounded-t-xs bg-slate-400/40" />

                {/* Filled Liquid Bar */}
                <div
                  className="w-full rounded-md transition-all duration-500"
                  style={{
                    height: `${d.score}%`,
                    backgroundColor: d.tone,
                  }}
                />
              </div>

              {/* Day Name */}
              <span
                className={`text-[10px] mt-1.5 truncate ${
                  isToday ? 'font-black text-[#0284C7]' : 'font-medium text-[var(--label-2)]'
                }`}
              >
                {d.dayName}
              </span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
