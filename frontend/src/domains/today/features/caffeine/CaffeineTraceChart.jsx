import { useState, useRef } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  caffeineRemaining,
  formatTime24,
  DEFAULT_CAFFEINE_SETTINGS,
  SLEEP_THRESHOLD_MG,
} from '../../../nutrition/lib/caffeine/caffeine.js'
import { CardHeader } from '@shared/ui'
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
    points, workoutTargetMg, maxVal,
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
    const clientX = e.clientX ?? (e.touches && e.touches[0]?.clientX) ?? 0
    const localX = clientX - rect.left
    const normX = (localX / rect.width) * width
    const frac = Math.max(0, Math.min(1, (normX - padLeft) / plotWidth))
    setScrubFraction(frac)
  }

  const activeFrac = scrubFraction !== null ? scrubFraction : nowFraction
  const activeTime = new Date(start.getTime() + activeFrac * totalMinutes * 60 * 1000)
  const activeMg = Math.round(caffeineRemaining(entries, activeTime, settings.halfLifeHours))
  const bedtimeMg = Math.round(caffeineRemaining(entries, bed, settings.halfLifeHours))
  const peakMg = Math.round(points.reduce((m, p) => Math.max(m, p.val), 0))
  const isBedSafe = bedtimeMg <= SLEEP_THRESHOLD_MG
  const isActiveSafe = activeMg <= SLEEP_THRESHOLD_MG
  const num = n => (isFa ? toPersianDigits(String(n)) : String(n))

  return (
    <section className="card coffee relative mb-4 overflow-hidden p-4" dir={isFa ? 'rtl' : 'ltr'}>
      <CardHeader
        title={isFa ? 'منحنی کافئین' : 'Caffeine Curve'}
        icon="chart"
        tone="coffee"
        size="sm"
        showOpen={false}
        className="!mb-3"
      />

      {/* Hero Live / Scrub Readout */}
      <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl border border-[#A77450]/15 bg-[#A77450]/[0.07] px-3.5 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-(--label-2)">
            <span>
              {scrubFraction !== null
                ? (isFa ? `ساعت ${formatTime24(activeTime, true)}` : `At ${formatTime24(activeTime, false)}`)
                : (isFa ? 'فعال در خون الان' : 'Active right now')}
            </span>
            {scrubFraction !== null && (
              <button
                type="button"
                onClick={() => setScrubFraction(null)}
                className="cursor-pointer rounded-md bg-[#A77450]/15 px-1.5 py-0.5 text-[10px] font-black text-[#8A5A38] dark:text-[#E3B896]"
              >
                {t("Now")}
              </button>
            )}
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <bdi dir="ltr" className="text-[28px] font-black leading-none tabular-nums text-[#8A5A38] dark:text-[#E3B896]">
              {num(activeMg)}
            </bdi>
            <span className="text-xs font-extrabold text-(--label-2)">mg</span>
          </div>
        </div>

        <span
          className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-black ${
            isActiveSafe
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
              : activeMg >= workoutTargetMg
                ? 'bg-amber-500/18 text-amber-800 dark:text-amber-300'
                : 'bg-[#A77450]/15 text-[#8A5A38] dark:text-[#E3B896]'
          }`}
        >
          {isActiveSafe
            ? (isFa ? 'ایمن خواب' : 'Sleep safe')
            : activeMg >= workoutTargetMg
              ? (isFa ? 'اوج تمرین' : 'Peak zone')
              : (isFa ? 'فعال' : 'Active')}
        </span>
      </div>

      {/* Interactive SVG Curve */}
      <div className="rounded-2xl bg-black/[0.025] px-1.5 pb-1.5 pt-2 dark:bg-white/[0.03]">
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
          maxVal={maxVal}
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
      </div>

      {/* 3 Glanceable KPI Tiles */}
      <div className="mt-3 grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-black/[0.035] px-2.5 py-2 text-center dark:bg-white/[0.05]">
          <div className="text-[10.5px] font-bold text-(--label-2)">
            {isFa ? 'اوج امروز' : 'Peak'}
          </div>
          <bdi dir="ltr" className="mt-0.5 block text-[13px] font-black tabular-nums text-(--label)">
            {num(peakMg)} mg
          </bdi>
        </div>

        <div className="rounded-xl bg-black/[0.035] px-2.5 py-2 text-center dark:bg-white/[0.05]">
          <div className="text-[10.5px] font-bold text-(--label-2)">
            {isFa ? 'در زمان خواب' : 'At bedtime'}
          </div>
          <bdi
            dir="ltr"
            className={`mt-0.5 block text-[13px] font-black tabular-nums ${
              isBedSafe ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
            }`}
          >
            {num(bedtimeMg)} mg
          </bdi>
        </div>

        <div className="rounded-xl bg-black/[0.035] px-2.5 py-2 text-center dark:bg-white/[0.05]">
          <div className="text-[10.5px] font-bold text-(--label-2)">
            {isFa ? 'پاکسازی' : 'Cleared'}
          </div>
          <div className="mt-0.5 text-[13px] font-black tabular-nums text-(--label)">
            {clearedStr || '—'}
          </div>
        </div>
      </div>

      <CaffeineChartLegend isFa={isFa} workoutTargetMg={workoutTargetMg} cutoffStr={cutoffStr} />
    </section>
  )
}
