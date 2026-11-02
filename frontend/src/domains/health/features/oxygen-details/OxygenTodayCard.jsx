import { useState, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { BiometricTimelineChart } from '@shared/ui/charts/index.js'
import { OXYGEN_DAY_EVENTS } from '../../lib/oxygen/oxygen-helper.js'

const INTERVAL_BLOCKS = [
  { id: 'all', labelFa: 'همه', labelEn: 'All', startH: 0, endH: 24 },
  { id: '00-06', labelFa: '۰۰ - ۰۶', labelEn: '00 - 06', startH: 0, endH: 6 },
  { id: '06-12', labelFa: '۰۶ - ۱۲', labelEn: '06 - 12', startH: 6, endH: 12 },
  { id: '12-18', labelFa: '۱۲ - ۱۸', labelEn: '12 - 18', startH: 12, endH: 18 },
  { id: '18-24', labelFa: '۱۸ - ۲۴', labelEn: '18 - 24', startH: 18, endH: 24 },
]

/**
 * Replicates Figma node 133-4983 and harmonized with Skin Temperature (TemperatureTrendChartCard)
 * Continuous 24h curve with Day/Night pills, 6-hour interval segments, 95% threshold alert split,
 * integrated SVG upper activity markers, highlight bands, and matching 2+1 event cards with left-aligned icons.
 */
export default function OxygenTodayCard({
  dailySeries = [],
  currentSpo2 = 98,
  lastCalculatedTime = '۱۲:۴۵',
  hasData = true
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [selectedPeriod, setSelectedPeriod] = useState('روزانه') // 'روزانه' | 'شبانه'
  const [selectedInterval, setSelectedInterval] = useState('18-24') // default to last 6 hours (۱۸:۰۰ - ۲۴:۰۰)
  const [selectedPoint, setSelectedPoint] = useState(null)
  const [selectedEventId, setSelectedEventId] = useState(null)

  // Map 6-hour interval to scroll ratio
  const targetScrollRatio = useMemo(() => {
    switch (selectedInterval) {
      case '00-06': return 0.0
      case '06-12': return 0.33
      case '12-18': return 0.67
      case '18-24': return 1.0
      default: return 1.0
    }
  }, [selectedInterval])

  // Filter series based on day vs night
  const activeSeries = useMemo(() => {
    if (!hasData) return []
    if (selectedPeriod === 'شبانه') {
      return dailySeries.filter(p => p.isSleep)
    }
    return dailySeries
  }, [dailySeries, selectedPeriod, hasData])

  const selectedEvent = useMemo(() => {
    return OXYGEN_DAY_EVENTS.find(e => e.id === selectedEventId)
  }, [selectedEventId])

  // Highlight bands from selected event or 6-hour block
  const highlightBands = useMemo(() => {
    const bands = []
    if (selectedEvent) {
      bands.push({
        startPct: (selectedEvent.startHour / 24) * 100,
        endPct: (selectedEvent.endHour / 24) * 100,
        color: selectedEvent.highlightColor || 'rgba(6, 182, 212, 0.18)'
      })
    }
    if (selectedPeriod === 'روزانه' && selectedInterval !== 'all') {
      const block = INTERVAL_BLOCKS.find(b => b.id === selectedInterval)
      if (block) {
        bands.push({
          startPct: (block.startH / 24) * 100,
          endPct: (block.endH / 24) * 100,
          color: 'rgba(65, 176, 241, 0.14)'
        })
      }
    }
    return bands
  }, [selectedEvent, selectedInterval, selectedPeriod])

  const activeVal = !hasData
    ? null
    : selectedPoint
    ? selectedPoint.value
    : currentSpo2

  const activeTimeLabel = useMemo(() => {
    if (!hasData) return isFa ? 'داده‌ای ثبت نشده است' : 'No recorded telemetry'
    if (selectedPoint) {
      const hour = selectedPoint.hour != null ? selectedPoint.hour : (
        selectedPoint.time ? parseInt(selectedPoint.time.split(':')[0], 10) : 0
      )
      const slot = INTERVAL_BLOCKS.slice(1).find(b => hour >= b.startH && hour < b.endH) || INTERVAL_BLOCKS[1]
      return isFa
        ? `بازه ۶ ساعته ${slot.labelFa} (ساعت ${selectedPoint.persianTime || toPersianDigits(selectedPoint.time)})`
        : `6-Hour Interval ${slot.labelEn} (${selectedPoint.time})`
    }
    if (selectedInterval !== 'all') {
      const block = INTERVAL_BLOCKS.find(b => b.id === selectedInterval)
      return isFa ? `بازه زمانی ۶ ساعته: ${block?.labelFa}` : `6-Hour Window: ${block?.labelEn}`
    }
    return isFa ? 'آخرین ثبت در بازه استاندارد' : 'Latest reading in optimal band'
  }, [hasData, selectedPoint, selectedInterval, isFa])

  const xTicks = useMemo(() => {
    if (selectedPeriod === 'شبانه') {
      return ['۲۳:۳۰', '۰۱:۳۰', '۰۳:۳۰', '۰۵:۳۰', '۰۷:۱۵']
    }
    return ['۰۰:۰۰', '۰۶:۰۰', '۱۲:۰۰', '۱۸:۰۰', '۲۴:۰۰']
  }, [selectedPeriod])

  return (
    <div className="w-full bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/70 dark:border-white/10 shadow-xs relative text-start">
      {/* 1. Header with Title on Start and Tabs on End */}
      <div className="flex items-center justify-between gap-3 mb-4">
        {/* Title & Note */}
        <div className="text-start">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white m-0">
            {isFa ? 'اکسیژن خون' : 'Blood Oxygen'}
          </h4>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
            {isFa ? `آخرین محاسبه در ${lastCalculatedTime}` : `Last measured at ${lastCalculatedTime}`}
          </span>
        </div>

        {/* Period Tabs Pill (روزانه / شبانه) */}
        <div className="inline-flex p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/40 dark:border-white/5">
          <button
            type="button"
            onClick={() => {
              setSelectedPeriod('روزانه')
              setSelectedPoint(null)
              setSelectedEventId(null)
            }}
            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              selectedPeriod === 'روزانه'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {isFa ? 'روزانه' : 'Daily'}
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedPeriod('شبانه')
              setSelectedPoint(null)
              setSelectedEventId('sleep')
            }}
            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              selectedPeriod === 'شبانه'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {isFa ? 'شبانه' : 'Nightly'}
          </button>
        </div>
      </div>

      {/* 2. Value and Time Range on Start */}
      <div className="mb-3 text-start">
        <div className="flex items-baseline gap-1.5 font-mono">
          <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {hasData && activeVal != null ? toPersianDigits(activeVal) : '--'}
          </span>
          <span className="text-xs font-bold text-slate-400">٪</span>
        </div>
        <div className="text-xs font-medium text-slate-400 dark:text-slate-500 mt-0.5">
          {activeTimeLabel}
        </div>

        {/* 6-Hour Interval Chips */}
        {selectedPeriod === 'روزانه' && (
          <div className="flex items-center gap-1.5 mt-2.5 overflow-x-auto no-scrollbar py-0.5">
            {INTERVAL_BLOCKS.map(block => {
              const isActive = selectedInterval === block.id
              return (
                <button
                  key={block.id}
                  type="button"
                  onClick={() => {
                    setSelectedInterval(block.id)
                    setSelectedPoint(null)
                  }}
                  className={`px-2.5 py-1 rounded-xl text-[10.5px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-cyan-500 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {isFa ? block.labelFa : block.labelEn}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* 3. Kit Chart Canvas / Empty State */}
      {!hasData || activeSeries.length === 0 ? (
        <div className="h-[155px] rounded-2xl border border-dashed border-slate-200 dark:border-white/10 flex flex-col items-center justify-center p-4 text-center bg-slate-50 dark:bg-slate-800/40">
          <Icon name="drop" size={24} className="text-cyan-500/40 mb-1.5" />
          <span className="text-xs font-bold text-slate-900 dark:text-white">
            {isFa ? 'داده‌ای برای این روز ثبت نشده است' : 'No oxygen data recorded for this day'}
          </span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
            {isFa ? 'ساعت هوشمند را برای همگام‌سازی اکسیژن متصل کنید' : 'Connect wearable to sync oxygen readings'}
          </span>
        </div>
      ) : (
        <>
          <BiometricTimelineChart
            data={activeSeries}
            minVal={87}
            maxVal={100}
            guidelines={[
              { value: 100, label: '۱۰۰٪' },
              { value: 95, label: '۹۵٪', dashed: true, color: '#9E9E9E' },
              { value: 90, label: '۹۰٪' }
            ]}
            baseline={{ value: 95, label: '۹۵٪', dashed: true, color: '#9E9E9E' }}
            alertThreshold={95}
            lineColor="#41B0F1"
            alertColor="#E02523"
            gradientId="oxygenTimelineGradient"
            showArea={true}
            highlightBands={highlightBands}
            pulseLastPoint={true}
            xTicks={xTicks}
            selectedPoint={selectedPoint}
            onPointSelect={setSelectedPoint}
            height={155}
            unit="٪"
            scrollable={true}
            minWidth={580}
            initialScroll="end"
            scrollRatio={targetScrollRatio}
          >
            {({ valToX, plotTop, plotBottom }) => (
              <>
                {selectedPeriod === 'روزانه' &&
                  OXYGEN_DAY_EVENTS.map(ev => {
                    const startPct = (ev.startHour / 24) * 100
                    const endPct = (ev.endHour / 24) * 100
                    const startX = valToX(startPct)
                    const endX = valToX(endPct)
                    const isSelected = selectedEventId === ev.id
                    const badgeBg = ev.id === 'sleep' ? '#F3E8FF' : ev.id === 'exercise' ? '#DCFCE7' : '#DBEAFE'

                    return (
                      <g key={`oxy-ev-${ev.id}`}>
                        {/* Vertical Event Guide Line */}
                        <line
                          x1={endX}
                          y1={plotTop + 8}
                          x2={endX}
                          y2={plotBottom}
                          stroke={ev.color}
                          strokeWidth={isSelected ? 1.5 : 1}
                          strokeDasharray="2 3"
                          opacity={isSelected ? 0.85 : 0.45}
                        />

                        {/* Top Pin Badge at plotTop */}
                        <g
                          transform={`translate(${endX}, ${plotTop - 2})`}
                          onClick={() => setSelectedEventId(selectedEventId === ev.id ? null : ev.id)}
                          className="cursor-pointer select-none"
                        >
                          <circle
                            cx="0"
                            cy="0"
                            r={isSelected ? 10.5 : 9.5}
                            fill={badgeBg}
                            stroke={ev.color}
                            strokeWidth={isSelected ? 1.6 : 1.2}
                            opacity={isSelected ? 1 : 0.95}
                          />

                          {/* Event Icon Glyph */}
                          <g
                            transform="translate(-6, -6) scale(0.5)"
                            stroke={ev.color}
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            fill="none"
                          >
                            {ev.id === 'sleep' && (
                              <path
                                d="M19.4 14.2A7.8 7.8 0 0 1 9.8 4.6a8.2 8.2 0 1 0 9.6 9.6Z"
                                fill={ev.color}
                                stroke="none"
                              />
                            )}
                            {ev.id === 'exercise' && (
                              <g>
                                <rect x="5.9" y="7.9" width="3.2" height="8.2" rx="1.3" fill={ev.color} stroke="none" />
                                <rect x="14.9" y="7.9" width="3.2" height="8.2" rx="1.3" fill={ev.color} stroke="none" />
                                <path d="M9.1 12h5.8M3.6 9.9v4.2M20.4 9.9v4.2" stroke={ev.color} strokeWidth="2" />
                              </g>
                            )}
                            {ev.id === 'stress' && (
                              <path
                                d="M13.4 3.4 5.6 13.6h5.2l-.2 7 7.8-10.2h-5.2Z"
                                fill={ev.color}
                                stroke="none"
                              />
                            )}
                          </g>
                        </g>

                        {/* Bottom Interval Rail */}
                        <line
                          x1={startX}
                          y1={plotBottom}
                          x2={endX}
                          y2={plotBottom}
                          stroke={ev.color}
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          opacity={selectedEventId == null || isSelected ? 0.95 : 0.35}
                        />
                        <circle cx={endX} cy={plotBottom} r="2.2" fill="#FFFFFF" />
                        <circle
                          cx={endX}
                          cy={plotBottom}
                          r="2.2"
                          fill="none"
                          stroke={ev.color}
                          strokeWidth="1.2"
                        />
                      </g>
                    )
                  })}
              </>
            )}
          </BiometricTimelineChart>

          {/* 4. Legend Matching Skin Temp (Right Aligned) */}
          <div className="flex items-center justify-end gap-4 text-[11px] text-slate-500 dark:text-slate-400 mt-3">
            <div className="flex items-center gap-1.5">
              <span>{isFa ? 'خط میانگین' : 'Baseline'}</span>
              <span className="w-4 h-0 border-b border-dashed border-slate-400 inline-block" />
            </div>
            <div className="flex items-center gap-1.5">
              <span>{isFa ? 'کمتر از ۹۵٪' : 'Under 95%'}</span>
              <span className="w-3.5 h-0.5 rounded-full bg-rose-500 inline-block" />
            </div>
            <div className="flex items-center gap-1.5">
              <span>{isFa ? 'میزان اکسیژن' : 'Oxygen saturation'}</span>
              <span className="w-3.5 h-0.5 rounded-full bg-cyan-500 inline-block" />
            </div>
          </div>
        </>
      )}

      {/* 5. Event Cards Matching Skin Temperature Layout (2+1, Left-aligned Icon) */}
      {!hasData ? (
        <div className="mt-3.5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-center text-[11px] text-slate-400 dark:text-slate-500">
          {isFa ? 'رویدادی برای این روز ثبت نشده است' : 'No oxygen events recorded'}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 mt-3.5">
          {/* Card 1: Sleep */}
          <button
            type="button"
            onClick={() => setSelectedEventId(selectedEventId === 'sleep' ? null : 'sleep')}
            className={`p-3 rounded-2xl border text-start flex items-center justify-between gap-3 transition-all cursor-pointer ${
              selectedEventId === 'sleep'
                ? 'border-purple-500 bg-purple-50/50 dark:bg-purple-950/20 shadow-xs'
                : 'border-slate-200/70 dark:border-white/10 bg-white dark:bg-slate-800/60 hover:border-purple-300'
            }`}
          >
            {/* Text on Right in RTL */}
            <div className="min-w-0 flex-1 text-start">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                {isFa ? 'خواب' : 'Sleep'}
              </div>
              <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500 truncate mt-0.5 font-mono">
                {isFa ? '۷.۲ ساعت' : '7.2 hours'}
              </div>
            </div>

            {/* Icon on Left in RTL */}
            <div className="w-9 h-9 rounded-full bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-300 flex items-center justify-center shrink-0">
              <Icon name="moon" size={16} />
            </div>
          </button>

          {/* Card 2: Exercise */}
          <button
            type="button"
            onClick={() => setSelectedEventId(selectedEventId === 'exercise' ? null : 'exercise')}
            className={`p-3 rounded-2xl border text-start flex items-center justify-between gap-3 transition-all cursor-pointer ${
              selectedEventId === 'exercise'
                ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 shadow-xs'
                : 'border-slate-200/70 dark:border-white/10 bg-white dark:bg-slate-800/60 hover:border-emerald-300'
            }`}
          >
            {/* Text on Right in RTL */}
            <div className="min-w-0 flex-1 text-start">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                {isFa ? 'فعالیت' : 'Activity'}
              </div>
              <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500 truncate mt-0.5 font-mono">
                {isFa ? '۱.۵ ساعت' : '1.5 hours'}
              </div>
            </div>

            {/* Icon on Left in RTL */}
            <div className="w-9 h-9 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <Icon name="activity" size={16} />
            </div>
          </button>

          {/* Card 3: Stress */}
          <button
            type="button"
            onClick={() => setSelectedEventId(selectedEventId === 'stress' ? null : 'stress')}
            className={`p-3 rounded-2xl border text-start flex items-center justify-between gap-3 transition-all cursor-pointer col-span-2 sm:col-span-1 ${
              selectedEventId === 'stress'
                ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20 shadow-xs'
                : 'border-slate-200/70 dark:border-white/10 bg-white dark:bg-slate-800/60 hover:border-blue-300'
            }`}
          >
            {/* Text on Right in RTL */}
            <div className="min-w-0 flex-1 text-start">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                {isFa ? 'استرس' : 'Stress'}
              </div>
              <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500 truncate mt-0.5 font-mono">
                {isFa ? '۴۵ دقیقه' : '45 min'}
              </div>
            </div>

            {/* Icon on Left in RTL */}
            <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 flex items-center justify-center shrink-0">
              <Icon name="bolt" size={16} />
            </div>
          </button>
        </div>
      )}

      {/* 6. AI Clinical Context Insight */}
      <div className="mt-3.5 p-3 rounded-2xl bg-[#F7F7F7] dark:bg-slate-800/60 border border-slate-200/40 dark:border-white/5 flex items-start gap-2.5 text-right">
        <Icon name="sparkles" size={14} className="text-cyan-500 shrink-0 mt-0.5" />
        <p className="text-[10px] text-[#0A090A] dark:text-slate-300 leading-[1.6] m-0 text-right">
          {isFa
            ? 'اکسیژن خونت بیشتر روز نزدیک به محدوده همیشگی‌ات بوده. حوالی صبح یک کاهش کوتاه ثبت شده و بعد دوباره به سطح قبلی برگشته.'
            : 'Blood oxygen remained within usual baseline across most hours. Brief morning drop stabilized shortly after.'}
        </p>
      </div>
    </div>
  )
}
