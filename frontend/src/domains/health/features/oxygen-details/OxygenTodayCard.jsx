import { useState, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import HeartCardHeader, { HeartCardTabs } from '../heart-details/HeartCardHeader.jsx'
import { BiometricTimelineChart } from '@shared/ui/charts/index.js'
import { OXYGEN_DAY_EVENTS } from '../../lib/oxygen/oxygen-helper.js'
import {
  buildWindowTicks,
  rebaseWindowEvents,
  windowPct
} from '../../lib/sample-clock-window.js'

/**
 * Replicates Figma node 133-4983 and harmonized with Skin Temperature (TemperatureTrendChartCard)
 * Continuous 6h curve with Day/Night pills, 2-hour interval segments, 95% threshold alert split,
 * integrated SVG upper activity markers, highlight bands, and matching 2+1 event cards with left-aligned icons.
 */
export default function OxygenTodayCard({
  dailySeries = [],
  currentSpo2 = 98,
  clockWindow = null,
  hasData = true
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [selectedPeriod, setSelectedPeriod] = useState('روزانه') // 'روزانه' | 'شبانه'
  const [selectedPoint, setSelectedPoint] = useState(null)
  const [selectedEventId, setSelectedEventId] = useState(null)

  const dayEvents = useMemo(
    () => rebaseWindowEvents(OXYGEN_DAY_EVENTS, clockWindow),
    [clockWindow]
  )

  // Filter series based on day vs night and 6-hour timeline
  const activeSeries = useMemo(() => {
    if (!hasData) return []
    let filtered = dailySeries
    if (selectedPeriod === 'شبانه') {
      filtered = dailySeries.filter(p => p.isSleep)
    }
    // Limit to 6-hour duration
    if (filtered.length > 25 && filtered.some(p => p.hour > 6)) {
      return filtered.filter(p => p.hour <= 6)
    }
    return filtered
  }, [dailySeries, selectedPeriod, hasData])

  const selectedEvent = useMemo(() => {
    return dayEvents.find(e => e.id === selectedEventId)
  }, [dayEvents, selectedEventId])

  // Highlight bands from selected event across the visible timeline
  const highlightBands = useMemo(() => {
    if (!hasData || !selectedEvent) return []
    return [{
      startPct: windowPct(selectedEvent.startHour, clockWindow),
      endPct: windowPct(selectedEvent.endHour, clockWindow),
      color: selectedEvent.highlightColor || 'rgba(6, 182, 212, 0.18)'
    }]
  }, [selectedEvent, hasData, clockWindow])

  const activeVal = !hasData
    ? null
    : selectedPoint
    ? selectedPoint.value
    : currentSpo2

  const activeTimeLabel = useMemo(() => {
    if (!hasData) return isFa ? 'داده‌ای ثبت نشده است' : 'No recorded telemetry'
    if (selectedPoint) {
      return isFa
        ? `ساعت ${selectedPoint.persianTime || toPersianDigits(selectedPoint.time)}`
        : `at ${selectedPoint.time}`
    }
    return isFa ? 'آخرین ثبت در بازه استاندارد' : 'Latest reading in optimal band'
  }, [hasData, selectedPoint, isFa])

  const xTicks = useMemo(() => {
    return buildWindowTicks(clockWindow) || ['۰۰:۰۰', '۰۱:۰۰', '۰۲:۰۰', '۰۳:۰۰', '۰۴:۰۰', '۰۵:۰۰', '۰۶:۰۰']
  }, [clockWindow])

  return (
    <section className="w-full bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200/80 dark:border-white/10 shadow-xs relative text-start">
      {/* 1. Standardized Header with Squircle Icon & Accessible Tabs */}
      <HeartCardHeader
        icon="drop"
        tone="cyan"
        title={isFa ? 'اکسیژن خون' : 'Blood Oxygen'}
        controls={
          <HeartCardTabs
            fullWidth
            tone="cyan"
            ariaLabel={isFa ? 'حالت پایش اکسیژن خون' : 'Blood oxygen period'}
            value={selectedPeriod}
            onChange={(nextPeriod) => {
              setSelectedPeriod(nextPeriod)
              setSelectedPoint(null)
              setSelectedEventId(null)
            }}
            options={[
              { id: 'روزانه', label: isFa ? 'روزانه' : 'Daily', icon: 'sun' },
              { id: 'شبانه', label: isFa ? 'شبانه' : 'Nightly', icon: 'moon' },
            ]}
          />
        }
      />

      {/* 2. Value and Time Range */}
      <div className="mb-3 text-start">
        <div className="flex items-baseline gap-1.5">
          <span className="text-[30px] sm:text-[32px] font-black text-[var(--label)] leading-none tracking-tight tabular-nums">
            {hasData && activeVal != null ? toPersianDigits(activeVal) : '--'}
          </span>
          <span className="text-xs font-bold text-slate-400">٪</span>
        </div>
        <div className="text-xs font-medium text-slate-400 dark:text-slate-500 mt-1">
          {activeTimeLabel}
        </div>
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
            xDomain={clockWindow ? { start: 0, end: clockWindow.spanHours } : null}
            focusRange={selectedEvent ? {
              startPct: windowPct(selectedEvent.startHour, clockWindow),
              endPct: windowPct(selectedEvent.endHour, clockWindow)
            } : null}
          >
            {({ valToX, plotTop, plotBottom }) => (
              <>
                {selectedPeriod === 'روزانه' &&
                  dayEvents.map(ev => {
                    const startPct = windowPct(ev.startHour, clockWindow)
                    const endPct = windowPct(ev.endHour, clockWindow)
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

      {/* 5. Updated 3-Column Event Cards (Daily tab only) */}
      {selectedPeriod === 'روزانه' && (
        !hasData ? (
          <div className="mt-3.5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-center text-[11px] text-slate-400 dark:text-slate-500">
            {isFa ? 'رویدادی برای این روز ثبت نشده است' : 'No oxygen events recorded'}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2.5 mt-3.5">
          {/* Card 1: Sleep */}
          <button
            type="button"
            onClick={() => setSelectedEventId(selectedEventId === 'sleep' ? null : 'sleep')}
            data-tone="purple"
            className={`card-header-core mb-0! relative overflow-hidden p-3 rounded-2xl border text-start flex flex-col items-stretch gap-2.5 transition-all cursor-pointer active:scale-[0.98] ${
              selectedEventId === 'sleep'
                ? 'border-purple-400/80 bg-gradient-to-br from-purple-500/12 via-purple-50/80 to-white dark:from-purple-500/20 dark:via-purple-950/30 dark:to-slate-900 shadow-sm'
                : 'border-slate-200/75 dark:border-white/10 bg-gradient-to-br from-purple-500/[0.06] via-slate-50/70 to-white dark:from-purple-500/10 dark:via-slate-800/50 dark:to-slate-900 hover:border-purple-300/80'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="card-header-squircle card-header-squircle--sm" aria-hidden="true">
                <IllustratedIcon name="moon" className="card-header-glyph" />
              </span>
              <span className="text-[12px] font-extrabold text-slate-800 dark:text-slate-100">
                {isFa ? 'خواب' : 'Sleep'}
              </span>
            </div>
            <div className="text-[12px] font-bold text-purple-700 dark:text-purple-300">
              {isFa ? '۷.۲ ساعت' : '7.2 hours'}
            </div>
          </button>

          {/* Card 2: Exercise */}
          <button
            type="button"
            onClick={() => setSelectedEventId(selectedEventId === 'exercise' ? null : 'exercise')}
            data-tone="mint"
            className={`card-header-core mb-0! relative overflow-hidden p-3 rounded-2xl border text-start flex flex-col items-stretch gap-2.5 transition-all cursor-pointer active:scale-[0.98] ${
              selectedEventId === 'exercise'
                ? 'border-emerald-400/80 bg-gradient-to-br from-emerald-500/12 via-emerald-50/80 to-white dark:from-emerald-500/20 dark:via-emerald-950/30 dark:to-slate-900 shadow-sm'
                : 'border-slate-200/75 dark:border-white/10 bg-gradient-to-br from-emerald-500/[0.06] via-slate-50/70 to-white dark:from-emerald-500/10 dark:via-slate-800/50 dark:to-slate-900 hover:border-emerald-300/80'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="card-header-squircle card-header-squircle--sm" aria-hidden="true">
                <IllustratedIcon name="dumbbell" className="card-header-glyph" />
              </span>
              <span className="text-[12px] font-extrabold text-slate-800 dark:text-slate-100">
                {isFa ? 'فعالیت' : 'Activity'}
              </span>
            </div>
            <div className="text-[12px] font-bold text-emerald-700 dark:text-emerald-300">
              {isFa ? '۱.۵ ساعت' : '1.5 hours'}
            </div>
          </button>

          {/* Card 3: Stress */}
          <button
            type="button"
            onClick={() => setSelectedEventId(selectedEventId === 'stress' ? null : 'stress')}
            data-tone="blue"
            className={`card-header-core mb-0! relative overflow-hidden p-3 rounded-2xl border text-start flex flex-col items-stretch gap-2.5 transition-all cursor-pointer active:scale-[0.98] ${
              selectedEventId === 'stress'
                ? 'border-sky-400/80 bg-gradient-to-br from-sky-500/12 via-sky-50/80 to-white dark:from-sky-500/20 dark:via-sky-950/30 dark:to-slate-900 shadow-sm'
                : 'border-slate-200/75 dark:border-white/10 bg-gradient-to-br from-sky-500/[0.06] via-slate-50/70 to-white dark:from-sky-500/10 dark:via-slate-800/50 dark:to-slate-900 hover:border-sky-300/80'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="card-header-squircle card-header-squircle--sm" aria-hidden="true">
                <IllustratedIcon name="bolt" className="card-header-glyph" />
              </span>
              <span className="text-[12px] font-extrabold text-slate-800 dark:text-slate-100">
                {isFa ? 'استرس' : 'Stress'}
              </span>
            </div>
            <div className="text-[12px] font-bold text-sky-700 dark:text-sky-300">
              {isFa ? '۴۵ دقیقه' : '45 min'}
            </div>
          </button>
        </div>
        )
      )}
    </section>
  )
}
