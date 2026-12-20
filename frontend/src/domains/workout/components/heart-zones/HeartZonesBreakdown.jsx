import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

export function HeartZonesBreakdown({ isFa, zones }) {
  return (
    <div className="space-y-2.5">
      {zones.map(z => (
        <div
          key={z.id}
          className="p-2.5 rounded-xl bg-slate-50/60 dark:bg-slate-800/30 border border-slate-200/40 dark:border-white/5 transition-all"
        >
          <div className="flex items-center justify-between text-xs mb-1.5">
            {/* Zone title & dot */}
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full shrink-0 shadow-xs" style={{ backgroundColor: z.color }} />
              <span className="font-bold text-slate-800 dark:text-slate-200 truncate">
                {isFa ? z.nameFa : z.nameEn}
              </span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium hidden sm:inline">
                ({isFa ? z.rangeFa : z.rangeEn})
              </span>
            </div>

            {/* Time & Percentage */}
            <div className="flex items-center gap-2 shrink-0 font-bold">
              <span className="text-slate-500 dark:text-slate-400 text-[11px]">
                {toPersianDigits(z.minutes)} {t("min")}
              </span>
              <span className="text-slate-900 dark:text-white font-black text-xs min-w-[28px] text-end">
                {toPersianDigits(z.percent)}٪
              </span>
            </div>
          </div>

          {/* Horizontal Progress Bar */}
          <div className="w-full h-2 bg-slate-200/70 dark:bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.max(2, z.percent)}%`,
                backgroundColor: z.color
              }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

export function HeartZonesInsight({ isFa, dominantZone }) {
  if (!dominantZone) return null
  return (
    <div className="mt-3.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/50 dark:border-white/5 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
      <Icon name="sparkles" size={14} className="text-amber-500 shrink-0" />
      <span>
        {isFa
          ? `زون غالب این تمرین «${dominantZone.shortFa}» (${toPersianDigits(dominantZone.percent)}٪ زمان) بوده است؛ ${dominantZone.descFa}.`
          : `Primary focus was ${dominantZone.shortEn} (${dominantZone.percent}% of session); ${dominantZone.descFa}.`}
      </span>
    </div>
  )
}
