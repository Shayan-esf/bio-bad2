import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { BiometricDonutChart } from '@shared/ui/charts/index.js'

// 1. Header Row
export function HeartZonesHeader({ isFa, isMockActive }) {
  return (
    <div className="flex items-center justify-between gap-2 mb-4">
      <div className="flex items-center gap-2">
        <span className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center shrink-0">
          <Icon name="heart" size={16} />
        </span>
        <div>
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white m-0 leading-tight">
            {isFa ? 'زون‌های ضربان قلب و چربی‌سوزی' : 'Heart Rate & Fat Burn Zones'}
          </h3>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">
            {isFa ? 'تحلیل راندمان مصرف چربی و شدت تمرین' : 'Metabolic burn & exertion distribution'}
          </span>
        </div>
      </div>

      {/* Source Badge */}
      {isMockActive ? (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200/60 dark:border-amber-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
          <span>{isFa ? 'شبیه‌ساز (Admin/Local)' : 'Mock Telemetry'}</span>
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span>Health Connect</span>
        </span>
      )}
    </div>
  )
}

// 2. Donut Chart + Core Metrics
export function HeartZonesMetrics({ isFa, activeData, donutSegments }) {
  return (
    <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-white/5 mb-4 flex flex-col sm:flex-row items-center justify-between gap-4">
      {/* SVG Donut Component */}
      <BiometricDonutChart
        segments={donutSegments}
        size={116}
        strokeWidth={13}
        centerValue={activeData.avgBpm}
        centerLabel={`BPM ${isFa ? 'میانگین' : 'AVG'}`}
      />

      {/* Core KPI Metrics Grid */}
      <div className="grid grid-cols-3 gap-2 flex-1 w-full text-center">
        <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-white/5">
          <div className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold mb-0.5">
            {isFa ? 'بیشینه ضربان' : 'Peak BPM'}
          </div>
          <div className="text-sm font-black text-slate-900 dark:text-white">
            {toPersianDigits(activeData.maxBpm)} <span className="text-[9px] font-normal text-slate-400">bpm</span>
          </div>
        </div>

        <div className="p-2 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/50 dark:border-emerald-500/10">
          <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mb-0.5">
            {isFa ? 'زون چربی‌سوزی' : 'Fat Burn Zone'}
          </div>
          <div className="text-sm font-black text-emerald-700 dark:text-emerald-300">
            {toPersianDigits(activeData.zones[1]?.minutes || 0)} <span className="text-[9px] font-normal">{isFa ? 'دقیقه' : 'min'}</span>
          </div>
        </div>

        <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-white/5">
          <div className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold mb-0.5">
            {isFa ? 'کالری فعال' : 'Active Cal'}
          </div>
          <div className="text-sm font-black text-slate-900 dark:text-white">
            {toPersianDigits(activeData.activeCalories)} <span className="text-[9px] font-normal text-slate-400">kcal</span>
          </div>
        </div>
      </div>
    </div>
  )
}
