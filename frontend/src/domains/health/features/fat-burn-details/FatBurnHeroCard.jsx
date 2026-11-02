import { useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { BiometricDonutChart } from '@shared/ui/charts/index.js'

export default function FatBurnHeroCard({ data }) {
  const isFa = baseLang(getLang()) === 'fa'
  const hasData = data?.hasData
  const z2Mins = data?.fatBurnMinutes || 0
  const aerobicCalories = data?.totalFatCalories || Math.round(z2Mins * 5.2)

  const donutSegments = useMemo(() => {
    if (!data?.zones?.length) return []
    return data.zones.map(z => ({
      id: z.id,
      color: z.color,
      percentage: z.percent,
      value: z.minutes,
      label: isFa ? z.shortFa || z.nameFa : z.shortEn || z.nameEn
    }))
  }, [data?.zones, isFa])

  return (
    <div className="card p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-white/10 shadow-xs text-start">
      {/* Top Header */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
            <Icon name="flame" size={18} />
          </span>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white m-0">
              {isFa ? 'پایش زون ۲ (FatMax) و استقامت هوازی' : 'Zone 2 & Aerobic Base Status'}
            </h3>
            <span className="text-[11px] text-slate-400 dark:text-slate-500">
              {isFa ? 'تحلیل زمان فعالیت در محدوده بهینه ضربان قلب و ظرفیت میتوکندری' : 'Cardiovascular base, mitochondrial pacing & target HR'}
            </span>
          </div>
        </div>

        {/* Quality Score Badge */}
        {hasData && (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-300">
            <Icon name="sparkles" size={13} className="text-amber-500" />
            <span className="text-xs font-black">
              {isFa ? `پایداری: ${toPersianDigits(data.qualityScore || 85)}٪` : `Score: ${data.qualityScore || 85}%`}
            </span>
          </div>
        )}
      </div>

      {/* Donut Chart + Core Overview */}
      <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-white/5 flex flex-col sm:flex-row items-center justify-between gap-5">
        {/* Donut Chart Component */}
        <BiometricDonutChart
          segments={donutSegments}
          size={124}
          strokeWidth={13}
          centerValue={hasData ? `${toPersianDigits(z2Mins)}` : '--'}
          centerLabel={isFa ? 'دقایق زون ۲' : 'Zone 2 Min'}
          empty={!hasData}
        />

        {/* 3 Metric Tiles in Row */}
        <div className="grid grid-cols-3 gap-2 flex-1 w-full text-center">
          <div className="p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-white/5">
            <div className="text-[10.5px] text-slate-400 dark:text-slate-500 font-semibold mb-0.5">
              {isFa ? 'زمان زون ۲' : 'Zone 2 Time'}
            </div>
            <div className="text-base font-black text-emerald-600 dark:text-emerald-400">
              {hasData ? toPersianDigits(z2Mins) : '--'}{' '}
              <span className="text-[10px] font-normal">{isFa ? 'دقیقه' : 'min'}</span>
            </div>
          </div>

          <div className="p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-white/5">
            <div className="text-[10.5px] text-slate-400 dark:text-slate-500 font-semibold mb-0.5">
              {isFa ? 'بازه ضربان بهینه' : 'Target HR'}
            </div>
            <div className="text-base font-black text-slate-900 dark:text-white">
              {isFa ? `${toPersianDigits(110)}-${toPersianDigits(135)}` : '110-135'}{' '}
              <span className="text-[10px] font-normal text-slate-400">BPM</span>
            </div>
          </div>

          <div className="p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-white/5">
            <div className="text-[10.5px] text-slate-400 dark:text-slate-500 font-semibold mb-0.5">
              {isFa ? 'کالری هوازی' : 'Aerobic Cal'}
            </div>
            <div className="text-base font-black text-slate-900 dark:text-white">
              {hasData ? toPersianDigits(aerobicCalories) : '--'}{' '}
              <span className="text-[10px] font-normal text-slate-400">kcal</span>
            </div>
          </div>
        </div>
      </div>

      {/* Evaluation Subtitle */}
      {hasData && (
        <div className="mt-3.5 p-3 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/40 dark:border-emerald-500/10 flex items-center gap-2.5 text-xs text-emerald-900 dark:text-emerald-200">
          <Icon name="checkCircle" size={15} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>
            {isFa
              ? `ثبت ${toPersianDigits(z2Mins)} دقیقه در زون ۲: ضربان در محدوده ایده‌آل هوازی پایه حفظ شده و میتوکندری‌های عضلانی فعال بوده‌اند.`
              : `Logged ${z2Mins} min in Zone 2: heart rate sustained in the optimal aerobic conditioning zone for mitochondrial health.`}
          </span>
        </div>
      )}
    </div>
  )
}
