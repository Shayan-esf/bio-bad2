import { useMemo, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import { fetchFatBurnSummary, resolveFatBurnData } from '@domains/health/index.js'
import Icon from '@shared/ui/Icon.jsx'

export default function FatBurnStatsCard({ S, nav: navProp }) {
  const navigate = useNavigate()
  const nav = navProp || navigate
  const isFa = baseLang(getLang()) === 'fa'

  const [loading, setLoading] = useState(true)
  const [serverData, setServerData] = useState(null)

  // Dev/Admin mock detection
  const isDevAdmin = isLocalhost() || (typeof window !== 'undefined' && window.location.search.includes('dev=1'))

  useEffect(() => {
    let mounted = true
    setLoading(true)

    fetchFatBurnSummary()
      .then(res => {
        if (!mounted) return
        if (res?.ok && res.analysis) setServerData(res.analysis)
        else setServerData(null)
      })
      .catch(() => {
        if (mounted) setServerData(null)
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [])

  // Resolve data
  const data = useMemo(() => {
    if (serverData) return resolveFatBurnData({ liveAnalysis: serverData, mode: 'live' })
    if (isDevAdmin) return resolveFatBurnData({ mode: 'sample' })
    return resolveFatBurnData({ mode: 'empty' })
  }, [serverData, isDevAdmin])

  const hasData = data.hasData
  const z2Mins = data.fatBurnMinutes || 0
  const dailyTargetMins = 45
  const targetPct = Math.min(100, Math.round((z2Mins / dailyTargetMins) * 100))
  const aerobicCalories = data.totalFatCalories || Math.round(z2Mins * 5.2)
  const quality = data.qualityScore || 85

  return (
    <div
      className="card relative overflow-hidden transition-all duration-200 cursor-pointer p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-white/10 shadow-xs text-start active:scale-[0.99] select-none"
      onClick={() => nav('/fat-burn')}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          nav('/fat-burn')
        }
      }}
    >
      {/* Background Accent Mesh */}
      <div
        className="pointer-events-none absolute -end-6 -bottom-6 w-36 h-36 rounded-full opacity-10 dark:opacity-5 blur-2xl -z-0"
        style={{ background: 'radial-gradient(circle, #10B981 0%, #06B6D4 100%)' }}
      />

      {/* Header Row */}
      <div className="flex items-center justify-between gap-2 mb-3.5 relative z-10">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center shadow-xs shadow-emerald-500/20 shrink-0">
            <Icon name="flame" size={18} />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white m-0">
                {isFa ? 'پایش زون ۲ (FatMax) و استقامت هوازی' : 'Zone 2 Aerobic Base (FatMax)'}
              </h3>
              {!serverData && isDevAdmin && (
                <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/20">
                  {isFa ? 'شبیه‌ساز' : 'Mock'}
                </span>
              )}
            </div>
            <span className="text-[11px] text-slate-400 dark:text-slate-500">
              {isFa ? 'پایش ضربان بهینه چربی‌سوزی و تقویت میتوکندری' : 'Optimal aerobic heart rate & cardiovascular conditioning'}
            </span>
          </div>
        </div>

        <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-slate-700 dark:group-hover:text-white transition-colors">
          <Icon name="chevronRight" size={14} />
        </div>
      </div>

      {/* Main Meter / Gauge Section: Zone 2 Aerobic Goal Adherence */}
      <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-white/5 mb-3.5 relative z-10">
        <div className="flex items-center justify-between text-xs mb-1.5 font-bold">
          <span className="text-slate-600 dark:text-slate-300">
            {isFa ? 'زمان در زون ۲ هوازی امروز' : "Today's Zone 2 Aerobic Time"}
          </span>
          <span className="text-emerald-600 dark:text-emerald-400 font-black text-sm">
            {hasData ? `${toPersianDigits(z2Mins)} ${isFa ? 'از' : 'of'} ${toPersianDigits(dailyTargetMins)} ${isFa ? 'دقیقه' : 'min'}` : '--'}
          </span>
        </div>

        {/* Progress Bar towards Zone 2 Daily Target */}
        <div className="w-full h-3 rounded-full bg-slate-200/70 dark:bg-white/10 overflow-hidden flex items-center">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 rounded-full transition-all duration-700"
            style={{ width: `${hasData ? targetPct : 0}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[10.5px] text-slate-400 mt-2 font-semibold">
          <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            {hasData
              ? isFa ? `${toPersianDigits(targetPct)}٪ از هدف روزانه ۴۵ دقیقه` : `${targetPct}% of 45-min goal`
              : isFa ? 'در انتظار سنسور ضربان قلب' : 'Awaiting HR sync'}
          </span>
          <span className="flex items-center gap-1 text-teal-600 dark:text-teal-400">
            <Icon name="heartPulse" size={11} />
            {isFa ? 'محدوده بهینه: ۱۱۰ تا ۱۳۵ ضربان' : 'Target: 110-135 BPM'}
          </span>
        </div>
      </div>

      {/* 4 Mini KPI Tiles */}
      <div className="grid grid-cols-4 gap-2 text-center relative z-10">
        <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-white/5">
          <div className="text-[10px] text-slate-400 font-semibold mb-0.5 truncate">
            {isFa ? 'زمان زون ۲' : 'Zone 2'}
          </div>
          <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
            {hasData ? toPersianDigits(z2Mins) : '--'}{' '}
            <span className="text-[9px] font-normal text-slate-400">{isFa ? 'دقیقه' : 'min'}</span>
          </div>
        </div>

        <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-white/5">
          <div className="text-[10px] text-slate-400 font-semibold mb-0.5 truncate">
            {isFa ? 'بازه ضربان' : 'HR Range'}
          </div>
          <div className="text-xs sm:text-sm font-black text-emerald-600 dark:text-emerald-400">
            {isFa ? `${toPersianDigits(110)}-${toPersianDigits(135)}` : '110-135'}
          </div>
        </div>

        <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-white/5">
          <div className="text-[10px] text-slate-400 font-semibold mb-0.5 truncate">
            {isFa ? 'کالری هوازی' : 'Aerobic Cal'}
          </div>
          <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
            {hasData ? toPersianDigits(aerobicCalories) : '--'}{' '}
            <span className="text-[9px] font-normal text-slate-400">kcal</span>
          </div>
        </div>

        <div className="p-2 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/50 dark:border-emerald-500/10">
          <div className="text-[10px] text-emerald-700 dark:text-emerald-300 font-semibold mb-0.5 truncate">
            {isFa ? 'پایداری' : 'Stability'}
          </div>
          <div className="text-xs sm:text-sm font-black text-emerald-700 dark:text-emerald-300">
            {hasData ? `${toPersianDigits(quality)}٪` : '--'}
          </div>
        </div>
      </div>
    </div>
  )
}
