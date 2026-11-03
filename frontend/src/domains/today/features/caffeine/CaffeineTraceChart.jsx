import { useState, useRef } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  caffeineRemaining,
  DEFAULT_CAFFEINE_SETTINGS,
} from '../../../nutrition/lib/caffeine/caffeine.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { useCaffeineChartModel } from './chart/useCaffeineChartModel.js'
import CaffeineAnswerCards from './chart/CaffeineAnswerCards.jsx'
import CaffeineFiguresRow from './chart/CaffeineFiguresRow.jsx'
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
    bed, cutoff, start, totalMinutes, nowFraction, cutoffFrac, bedFrac,
    workoutTargetMg,
    width, height, padTop, padBottom, padLeft, padRight, plotWidth, plotHeight,
    getX, getY, thresholdY, workoutTargetY,
    areaPath, pastPath, futurePath,
    clearedTime, clearedFrac,
    drinkMarkers, timeTicks,
    isNowInDangerZone, cutoffStr, clearedStr,
  } = useCaffeineChartModel({ entries, settings, dayDate, now, isFa })

  // Interaction Handler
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

  return (
    <div
      className="card coffee"
      style={{
        padding: '16px',
        marginBottom: 16,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <CardIcon name="chart" tone="coffee" size="md" />
          <div>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: 'var(--label)' }}>
              {isFa ? 'رد کافئین در بدنت' : 'Caffeine Elimination Curve'}
            </h3>
            <div className="muted small" style={{ fontSize: 11, marginTop: 2 }}>
              {isFa
                ? `نیمه‌عمر ${toPersianDigits(settings.halfLifeHours || 5.5)} ساعت · مدل پاکسازی بدن`
                : `Half-life ${settings.halfLifeHours || 5.5}h · CDC Clearance Model`}
            </div>
          </div>
        </div>
      </div>

      {/* Direct Answers to User Needs: 1) Effect End Time & 2) Sleep Danger Zone */}
      <CaffeineAnswerCards
        isFa={isFa}
        clearedStr={clearedStr}
        clearedTime={clearedTime}
        cutoff={cutoff}
        cutoffStr={cutoffStr}
        isNowInDangerZone={isNowInDangerZone}
      />

      {/* Numerical Figures Row (Scrub / Live vs Bedtime) */}
      <CaffeineFiguresRow
        isFa={isFa}
        scrubFraction={scrubFraction}
        activeTime={activeTime}
        activeMg={activeMg}
        bed={bed}
        bedtimeMg={bedtimeMg}
      />

      {/* SVG Interactive Chart with Danger Sleep Zone */}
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

      <CaffeineChartLegend isFa={isFa} workoutTargetMg={workoutTargetMg} />
    </div>
  )
}