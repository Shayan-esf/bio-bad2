import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'

export default function FatBurnZonesChartCard({ zones = [], hasData = true }) {
  const isFa = baseLang(getLang()) === 'fa'
  const isEmpty = !hasData || !zones.length || zones.every(z => !z.minutes)

  return (
    <div className="card p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-white/10 shadow-xs text-start">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div>
          <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white m-0">
            {isFa ? 'تفکیک ۵ زون ضربان قلب و استقامت' : '5-Zone Heart Rate & Exertion'}
          </h4>
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            {isFa ? 'توزیع زمانی ضربان در زون‌های تمرینی بر پایه ضربان ذخیره (HRR)' : 'Time distribution across exertion tiers based on Heart Rate Reserve'}
          </span>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
          Karvonen HRR
        </span>
      </div>

      {isEmpty ? (
        <div className="h-36 rounded-2xl border border-dashed border-slate-200 dark:border-white/10 flex flex-col items-center justify-center p-4 text-center bg-slate-50/50 dark:bg-slate-800/40">
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
            {isFa ? 'داده‌ای برای تفکیک زون‌های تمرینی ثبت نشده است' : 'No exertion zones recorded'}
          </span>
          <span className="text-[10px] text-slate-400 mt-1">
            {isFa ? 'با اتصال حسگر ضربان قلب، زمان سپری‌شده در هر زون مشخص می‌شود' : 'Connect heart rate sensor to track time in zones'}
          </span>
        </div>
      ) : (
        <div className="space-y-3">
          {zones.map(z => (
            <div
              key={z.id}
              className="p-3 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/50 dark:border-white/5 transition-all"
            >
              {/* Top row: Name, minutes, percentage */}
              <div className="flex items-center justify-between text-xs mb-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0 shadow-xs" style={{ backgroundColor: z.color }} />
                  <span className="font-bold text-slate-800 dark:text-slate-200 truncate">
                    {isFa ? z.nameFa : z.nameEn}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium hidden sm:inline">
                    ({isFa ? z.rangeFa : z.rangeEn})
                  </span>
                </div>

                <div className="flex items-center gap-2.5 font-bold shrink-0">
                  <span className="text-slate-500 text-[11px]">
                    {toPersianDigits(z.minutes || 0)} {isFa ? 'دقیقه' : 'min'}
                  </span>
                  <span className="text-slate-900 dark:text-white font-black text-xs min-w-[28px] text-end">
                    {toPersianDigits(z.percent || 0)}٪
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full h-2.5 bg-slate-200/70 dark:bg-white/10 rounded-full overflow-hidden mb-2">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.max(2, z.percent || 0)}%`,
                    backgroundColor: z.color
                  }}
                />
              </div>

              {/* Physiological description tag */}
              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span className="truncate">{isFa ? z.descFa : z.descEn}</span>
                <span className="font-bold shrink-0 text-slate-600 dark:text-slate-300">
                  {z.id === 'z2' ? (isFa ? '🎯 محدوده FatMax' : '🎯 FatMax Zone') : (isFa ? z.rangeFa : z.rangeEn)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
