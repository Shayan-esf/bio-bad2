import { useMemo, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang, t } from '@shared/lib/i18n/i18n.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import { fetchFatBurnSummary, resolveFatBurnData } from '@domains/health/index.js'
import Icon from '@shared/ui/Icon.jsx'

export default function FatBurnStatsCard({ S, nav: navProp, onShare }) {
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
        className="pointer-events-none !absolute -end-6 -bottom-6 w-36 h-36 rounded-full opacity-10 dark:opacity-5 blur-2xl -z-0"
        style={{ position: 'absolute', background: 'radial-gradient(circle, #10B981 0%, #06B6D4 100%)' }}
      />

      {/* Header Row */}
      <div className="flex items-center justify-between gap-2 mb-3 relative z-10">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center shadow-xs shadow-emerald-500/20 shrink-0">
            <Icon name="flame" size={18} />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white m-0 truncate">
                {isFa ? 'چربی‌سوزی هوازی' : 'Aerobic Fat Burn'}
              </h3>
              {!serverData && isDevAdmin && (
                <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/20 shrink-0">
                  {isFa ? 'شبیه‌ساز' : 'Mock'}
                </span>
              )}
            </div>
            <div className="card-spec-sub truncate">
              {isFa ? 'پایش تمرین در محدوده زون ۲ و مصرف کالری هوازی' : t('Zone 2 training and aerobic calorie burn')}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* {onShare && (
            <button
              type="button"
              className="card-circle-open-btn"
              onClick={e => {
                e.stopPropagation()
                onShare({
                  z2Mins,
                  dailyTargetMins,
                  weekZ2Mins: data.weekFatBurnMinutes || 0,
                  weeklyTargetMins: 180,
                  todayKcal: aerobicCalories,
                })
              }}
              aria-label={isFa ? 'اشتراک‌گذاری کارت چربی‌سوزی' : 'Share fat burn card'}
              title={isFa ? 'اشتراک‌گذاری کارت چربی‌سوزی' : 'Share fat burn card'}
            >
              <Icon name="share" className="w-4 h-4" />
            </button>
          )} */}
          <button
            className="card-circle-open-btn"
            onClick={e => {
              e.stopPropagation()
              nav('/fat-burn')
            }}
            aria-label={isFa ? 'مشاهده تحلیل چربی‌سوزی' : t('Fat burn analytics')}
            type="button"
            title={isFa ? 'مشاهده تحلیل چربی‌سوزی' : t('Fat burn analytics')}
          >
            <span className="sr-only">{isFa ? 'مشاهده تحلیل چربی‌سوزی' : t('Fat burn analytics')}</span>
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} />
          </button>
        </div>
      </div>

      {/* Zone 2 Daily Goal Meter */}
      <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 relative z-10">
        <div className="flex items-baseline justify-between gap-2 mb-2">
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
            {isFa ? 'زمان در زون ۲ امروز' : "Today's Zone 2 time"}
          </span>
          <span className="text-sm font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
            {hasData ? (
              <>
                {toPersianDigits(z2Mins)}
                <span className="text-[11px] font-bold text-slate-400">
                  {' / '}{toPersianDigits(dailyTargetMins)} {isFa ? 'دقیقه' : 'min'}
                </span>
              </>
            ) : '--'}
          </span>
        </div>

        <div className="w-full h-1.5 rounded-full bg-slate-200/70 dark:bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-700"
            style={{ width: `${hasData ? targetPct : 0}%` }}
          />
        </div>

        <div className="flex items-center justify-between gap-2 mt-2 text-[10.5px] text-slate-400 font-semibold">
          <span className="flex items-center gap-1.5">
            <Icon name="heartPulse" size={11} />
            {isFa ? 'محدوده بهینه ۱۱۰ تا ۱۳۵ ضربان' : 'Optimal 110–135 BPM'}
          </span>
          {!hasData && (
            <span>{isFa ? 'در انتظار سنسور' : 'Awaiting HR sync'}</span>
          )}
        </div>
      </div>

      {/* Supporting Stats */}
      <div className="flex items-center gap-3 mt-3.5 relative z-10">
        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-semibold text-slate-400 mb-0.5">
            {isFa ? 'کالری هوازی' : 'Aerobic kcal'}
          </div>
          <div className="text-sm font-black text-slate-900 dark:text-white tabular-nums">
            {hasData ? toPersianDigits(aerobicCalories) : '--'}{' '}
            <span className="text-[9px] font-normal text-slate-400">kcal</span>
          </div>
        </div>

        <div className="w-px self-stretch bg-slate-200/70 dark:bg-white/10" />

        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-semibold text-slate-400 mb-0.5">
            {isFa ? 'پایداری' : 'Stability'}
          </div>
          <div className="text-sm font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
            {hasData ? `${toPersianDigits(quality)}٪` : '--'}
          </div>
        </div>
      </div>
    </div>
  )
}
