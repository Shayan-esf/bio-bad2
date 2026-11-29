import { useState, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { BiometricTimelineChart } from '@shared/ui/charts/index.js'
import { TEMPERATURE_DAY_EVENTS } from '../../lib/temperature/temperature-helper.js'
import {
  buildWindowTicks,
  formatClockHour,
  formatClockNow,
  rebaseWindowEvents,
  windowPct
} from '../../lib/sample-clock-window.js'

export default function TemperatureTrendChartCard({
  dailySeries = [],
  currentDelta = 0.2,
  clockWindow = null,
  sample = true,
  hasData = true
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [activeTab, setActiveTab] = useState('daily') // 'daily' | 'nightly'
  const [selectedEventId, setSelectedEventId] = useState(null)
  const [selectedPoint, setSelectedPoint] = useState(null)

  const rawSeries = useMemo(() => {
    if (!hasData) return []
    if (activeTab === 'nightly') {
      return dailySeries.filter(p => p.isSleep)
    }
    return dailySeries
  }, [dailySeries, activeTab, hasData])

  const chartData = useMemo(() => {
    return rawSeries.map(p => ({
      value: p.delta,
      hour: p.hour,
      time: p.time,
      persianTime: toPersianDigits(p.time),
      absTemp: p.absTemp
    }))
  }, [rawSeries])

  const dayEvents = useMemo(
    () => sample ? rebaseWindowEvents(TEMPERATURE_DAY_EVENTS, clockWindow) : [],
    [clockWindow, sample]
  )

  const selectedEvent = useMemo(() => {
    return dayEvents.find(e => e.id === selectedEventId)
  }, [dayEvents, selectedEventId])

  const highlightBands = useMemo(() => {
    if (!hasData || !selectedEvent) return []
    // Highlight event band across the visible timeline
    return [{
      startPct: windowPct(selectedEvent.startHour, clockWindow),
      endPct: windowPct(selectedEvent.endHour, clockWindow),
      color: selectedEvent.color ? `${selectedEvent.color}25` : 'rgba(255, 169, 21, 0.15)'
    }]
  }, [selectedEvent, clockWindow, hasData])

  const activeVal = !hasData ? null : (selectedPoint ? selectedPoint.value : currentDelta)
  const displayValue = activeVal != null
    ? `${activeVal > 0 ? '+' : ''}${toPersianDigits(activeVal.toFixed(2))}`
    : '--'

  const xTicks = useMemo(() => {
    return buildWindowTicks(clockWindow) || ['۰۰:۰۰', '۰۱:۰۰', '۰۲:۰۰', '۰۳:۰۰', '۰۴:۰۰', '۰۵:۰۰', '۰۶:۰۰']
  }, [clockWindow])

  return (
    <div className="w-full bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/70 dark:border-white/10 shadow-xs relative text-start">
      {/* 1. Header with Title on Start (Right in RTL) and Tabs on End (Left in RTL) */}
      <div className="flex items-center justify-between gap-3 mb-4">
        {/* Title & Note (First Child = Start/Right in RTL) */}
        <div className="text-start">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white m-0">
            {isFa ? 'تغییرات دما' : 'Temperature Changes'}
          </h4>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
            {isFa ? `آخرین محاسبه در ${formatClockNow()}` : `Last calculated at ${formatClockNow(new Date(), { persian: false })}`}
          </span>
        </div>

        {/* Period Tabs Pill (Second Child = End/Left in RTL) */}
        <div className="inline-flex p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/40 dark:border-white/5">
          <button
            type="button"
            onClick={() => {
              setActiveTab('daily')
              setSelectedEventId(null)
              setSelectedPoint(null)
            }}
            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'daily'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {isFa ? 'روزانه' : 'Daily'}
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('nightly')
              setSelectedEventId('sleep')
              setSelectedPoint(null)
            }}
            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'nightly'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {isFa ? 'شبانه' : 'Nightly'}
          </button>
        </div>
      </div>

      {/* 2. Value and Time Range on Start (Right in RTL) */}
      <div className="mb-3 text-start">
        <div className="flex items-baseline gap-2">
          <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {displayValue}
          </span>
          <span className="text-xs font-bold text-slate-400">°C</span>
        </div>
        <div className="text-xs font-medium text-slate-400 dark:text-slate-500 mt-0.5">
          {!hasData
            ? (isFa ? 'داده‌ای ثبت نشده است' : 'No recorded telemetry')
            : selectedPoint
            ? (isFa ? `ساعت ثبت: ${selectedPoint.persianTime}` : `Reading at ${selectedPoint.time}`)
            : clockWindow
            ? `${formatClockHour(clockWindow.startHour)} - ${formatClockHour(clockWindow.anchorHour)}`
            : (activeTab === 'nightly'
                ? (isFa ? '۰۳:۰۰ - ۱۰:۱۲' : '03:00 - 10:12')
                : (isFa ? '۱۱:۰۰ - ۱۲:۲۳' : '11:00 - 12:23'))}
        </div>
      </div>

      {/* 3. Biometric Timeline Chart / Empty State */}
      {!hasData || chartData.length === 0 ? (
        <div className="h-[155px] rounded-2xl border border-dashed border-slate-200 dark:border-white/10 flex flex-col items-center justify-center p-4 text-center bg-slate-50/50 dark:bg-slate-800/40">
          <span className="text-[11px] font-bold text-slate-900 dark:text-white">
            {isFa ? 'داده دمای مچ دست برای این روز ثبت نشده است' : 'No wrist temperature data recorded for this day'}
          </span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
            {isFa ? 'ساعت هوشمند را برای همگام‌سازی حسگر دما متصل کنید' : 'Connect smartwatch to stream temperature telemetry'}
          </span>
        </div>
      ) : (
        <>
          <BiometricTimelineChart
            data={chartData}
            minVal={-1.5}
            maxVal={1.5}
            guidelines={[
              { value: 1.5, label: '+۱.۵' },
              { value: 1.0, label: '+۱', dashed: true, color: '#94A3B8' },
              { value: 0, label: 'مرجع', dashed: true, color: '#94A3B8', isBaseline: true },
              { value: -1.0, label: '-۱', dashed: true, color: '#94A3B8' },
              { value: -1.5, label: '-۱.۵' }
            ]}
            baseline={{ value: 0, label: 'مرجع', dashed: true, color: '#94A3B8' }}
            alertThreshold={{ high: 1.0, low: -1.0 }}
            lineColor="#FFA915"
            alertColor="#EF4444"
            gradientId="tempTrendGradient"
            showArea={true}
            areaBaseline={0}
            highlightBands={highlightBands}
            pulseLastPoint={true}
            xTicks={xTicks}
            selectedPoint={selectedPoint}
            onPointSelect={setSelectedPoint}
            height={155}
            unit=" °C"
            scrollable={true}
            minWidth={580}
            xDomain={{ start: 0, end: clockWindow?.spanHours ?? 24 }}
            focusRange={selectedEvent ? {
              startPct: windowPct(selectedEvent.startHour, clockWindow),
              endPct: windowPct(selectedEvent.endHour, clockWindow)
            } : null}
          >
            {({ valToX, plotTop, plotBottom }) => (
              <>
                {activeTab === 'daily' &&
                  dayEvents.map(ev => {
                    const startPct = windowPct(ev.startHour, clockWindow)
                    const endPct = windowPct(ev.endHour, clockWindow)
                    const startX = valToX(startPct)
                    const endX = valToX(endPct)
                    const isSelected = selectedEventId === ev.id
                    const badgeBg = ev.id === 'sleep' ? '#F3E8FF' : ev.id === 'exercise' ? '#DCFCE7' : '#DBEAFE'

                    return (
                      <g key={`temp-ev-${ev.id}`}>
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

          {/* 4. Legend Matching Figma (Right Aligned) */}
          <div className="flex items-center justify-end gap-5 text-[11px] text-slate-500 dark:text-slate-400 mt-3">
            <div className="flex items-center gap-1.5">
              <span>{isFa ? 'خط میانگین' : 'Baseline'}</span>
              <span className="w-4 h-0 border-b border-dashed border-slate-400 inline-block" />
            </div>
            <div className="flex items-center gap-1.5">
              <span>{isFa ? 'تغییر دمای پوست' : 'Skin Temp Delta'}</span>
              <span className="w-3.5 h-0.5 rounded-full bg-amber-500 inline-block" />
            </div>
          </div>
        </>
      )}

      {/* 5. Event Cards Matching Figma (2+1 Layout) */}
      {!hasData ? (
        <div className="mt-3.5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-center text-[11px] text-slate-400 dark:text-slate-500">
          {isFa ? 'رویدادی برای این روز شناسایی نشده است' : 'No temperature events detected for this day'}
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
              <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500 truncate mt-0.5">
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
                {isFa ? 'ورزش' : 'Workout'}
              </div>
              <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500 truncate mt-0.5">
                {isFa ? '۳ ساعت فعال' : '3h active'}
              </div>
            </div>

            {/* Icon on Left in RTL */}
            <div className="w-9 h-9 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <Icon name="dumbbell" size={16} />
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
              <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500 truncate mt-0.5">
                {isFa ? 'میانگین ۴۰' : 'Avg 40'}
              </div>
            </div>

            {/* Icon on Left in RTL */}
            <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 flex items-center justify-center shrink-0">
              <Icon name="bolt" size={16} />
            </div>
          </button>
        </div>
      )}

      {/* 6. AI Context Insight Matching Figma */}
      <div className="mt-3.5 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-white/5 flex items-start gap-2.5 text-start">
        <div className="w-7 h-7 rounded-full bg-white dark:bg-slate-700 shadow-2xs flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0">
          <Icon name="chat" size={14} />
        </div>
        <p className="flex-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed m-0">
          {!hasData || chartData.length === 0
            ? (isFa
                ? 'برای تحلیل هوشمند روند دما، نیاز به ثبت داده‌های شبانه از ساعت هوشمند است.'
                : 'Connect smartwatch to stream temperature insights.')
            : (isFa
                ? 'دمای پوستت دیشب کمی بالاتر از محدوده همیشگی‌ات بوده. این تغییر کوچک بوده و همراه با خواب کوتاه‌تر ثبت شده.'
                : 'Overnight skin temperature was slightly above normal baseline, correlating with shorter sleep duration.')}
        </p>
        <div className="text-amber-500 shrink-0 mt-0.5">
          <Icon name="sparkles" size={15} />
        </div>
      </div>
    </div>
  )
}
