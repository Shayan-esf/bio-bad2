import { useState, useRef } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  caffeineRemaining,
  formatTime24,
  DEFAULT_CAFFEINE_SETTINGS,
  SLEEP_THRESHOLD_MG,
} from '../../../nutrition/lib/caffeine/caffeine.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { useCaffeineChartModel } from './chart/useCaffeineChartModel.js'
import CaffeineChartSvg from './chart/CaffeineChartSvg.jsx'
import CaffeineChartLegend from './chart/CaffeineChartLegend.jsx'

export default function CaffeineTraceChart({
  entries = [],
  settings = DEFAULT_CAFFEINE_SETTINGS,
  dayDate = new Date(),
  now = new Date(),
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const svgRef = useRef(null)
  const [scrubFraction, setScrubFraction] = useState(null)

  const {
    bed, start, totalMinutes, nowFraction, cutoffFrac, bedFrac,
    workoutTargetMg,
    width, height, padTop, padBottom, padLeft, padRight, plotWidth, plotHeight,
    getX, getY, thresholdY, workoutTargetY,
    areaPath, pastPath, futurePath,
    clearedFrac,
    drinkMarkers, timeTicks,
    cutoffStr, clearedStr,
  } = useCaffeineChartModel({ entries, settings, dayDate, now, isFa })

  const handlePointer = e => {
    if (!svgRef.current) return
    const rect = svgRef.current.getBoundingClientRect()
    const clientX = e.clientX || (e.touches && e.touches[0]?.clientX) || 0
    const localX = clientX - rect.left
    const frac = Math.max(0, Math.min(1, (localX - padLeft) / plotWidth))
    setScrubFraction(frac)
  }

  const activeFrac = scrubFraction !== null ? scrubFraction : nowFraction
  const activeTime = new Date(start.getTime() + activeFrac * totalMinutes * 60 * 1000)
  const activeMg = Math.round(caffeineRemaining(entries, activeTime, settings.halfLifeHours))
  const bedtimeMg = Math.round(caffeineRemaining(entries, bed, settings.halfLifeHours))
  const isBedSafe = bedtimeMg <= SLEEP_THRESHOLD_MG

  return (
    <section className="card coffee relative mb-4 overflow-hidden p-4">
      {/* Compact Header + Live/Scrub Readout */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="chart" tone="coffee" size="sm" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">
              {isFa ? 'رد کافئین در بدنت' : 'Caffeine Elimination Curve'}
            </h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
              {isFa
                ? `نیمه‌عمر ${toPersianDigits(settings.halfLifeHours || 5.5)} ساعت · لمس روی نمودار برای بررسی`
                : `Half-life ${settings.halfLifeHours || 5.5}h · Touch curve to scrub`}
            </p>
          </div>
        </div>

        <div className="shrink-0 rounded-xl bg-[#A77450]/10 px-2.5 py-1.5 text-end tabular-nums">
          <div className="text-[10px] font-bold text-(--label-2)">
            {scrubFraction !== null
              ? formatTime24(activeTime, isFa)
              : (isFa ? 'همین حالا' : 'Now')}
          </div>
          <div className="text-xs font-black text-[#A77450]">
            {toPersianDigits(activeMg)} mg
          </div>
        </div>
      </div>

      {/* Interactive SVG Curve */}
      <CaffeineChartSvg
        isFa={isFa}
        svgRef={svgRef}
        handlePointer={handlePointer}
        width={width}
        height={height}
        padTop={padTop}
        padBottom={padBottom}
        padLeft={padLeft}
        padRight={padRight}
        plotWidth={plotWidth}
        plotHeight={plotHeight}
        getX={getX}
        getY={getY}
        thresholdY={thresholdY}
        workoutTargetY={workoutTargetY}
        areaPath={areaPath}
        pastPath={pastPath}
        futurePath={futurePath}
        drinkMarkers={drinkMarkers}
        timeTicks={timeTicks}
        activeFrac={activeFrac}
        activeMg={activeMg}
        clearedFrac={clearedFrac}
        cutoffFrac={cutoffFrac}
        cutoffStr={cutoffStr}
        bedFrac={bedFrac}
        workoutTargetMg={workoutTargetMg}
      />

      {/* Minimal 1-Row Footer Summary */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-black/5 pt-2.5 text-[11px] dark:border-white/10">
        <span className="font-semibold text-(--label-2)">
          {clearedStr
            ? (isFa ? `پاکسازی کامل: ~${clearedStr}` : `Clears: ~${clearedStr}`)
            : (isFa ? 'پاکسازی کامل انجام شده' : 'Cleared')}
        </span>
        <span
          className={`font-extrabold tabular-nums ${
            isBedSafe ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
          }`}
        >
          {isFa
            ? `خواب (${formatTime24(bed, true)}): ${toPersianDigits(bedtimeMg)} mg`
            : `Bed (${formatTime24(bed, false)}): ${bedtimeMg} mg`}
        </span>
      </div>

      <CaffeineChartLegend isFa={isFa} workoutTargetMg={workoutTargetMg} />
    </section>
  )
}
