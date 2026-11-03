import { todayISO } from '@shared/lib/i18n/format.js'
import { useWaterTracker } from './useWaterTracker.js'
import WaterTrackerHeader from './WaterTrackerHeader.jsx'
import WaterMetricsRow from './WaterMetricsRow.jsx'
import WaterQuickAddPresets from './WaterQuickAddPresets.jsx'

export default function WaterTrackerCard({
  S,
  today = todayISO(),
  avgLiters,
  timeframeLabel,
  className = 'card blue',
  style = {},
}) {
  const {
    nav,
    isFa,
    hyd,
    intraTotal,
    handleQuickAdd,
  } = useWaterTracker({ S, today })

  return (
    <div
      className={className}
      onClick={() => nav('/hydration')}
      style={{
        padding: '16px',
        marginBottom: 16,
        position: 'relative',
        overflow: 'hidden',
        cursor: 'pointer',
        ...style,
      }}
    >
      {/* 1. Standardized Header Row */}
      <WaterTrackerHeader isFa={isFa} hyd={hyd} avgLiters={avgLiters} nav={nav} />

      {/* 2. Focused Metrics & 3D Animated Water Glass Row */}
      <WaterMetricsRow
        isFa={isFa}
        hyd={hyd}
        intraTotal={intraTotal}
        avgLiters={avgLiters}
        timeframeLabel={timeframeLabel}
      />

      {/* 3. Streamlined Quick Add Presets (3-column grid matching Caffeine) */}
      <WaterQuickAddPresets isFa={isFa} handleQuickAdd={handleQuickAdd} />
    </div>
  )
}