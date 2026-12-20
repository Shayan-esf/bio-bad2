import { t } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { useWaterTracker } from './useWaterTracker.js'
import WaterTrackerHeader from './WaterTrackerHeader.jsx'
import WaterMetricsRow from './WaterMetricsRow.jsx'

export default function WaterTrackerCard({
  S,
  care,
  today = todayISO(),
  avgLiters,
  timeframeLabel,
  className = 'card blue',
  style = {},
}) {
  const {
    isFa,
    hyd,
    intraTotal,
    pacing,
  } = useWaterTracker({ S, today })

  return (
    <section
      className={`${className} relative isolate mb-4 p-4`}
      data-tone="blue"
      dir={isFa ? 'rtl' : 'ltr'}
      aria-label={t("Water & Hydration")}
      style={style}
    >
      {/* 1. Standardized Header Row with CardOpenButton */}
      <WaterTrackerHeader
        isFa={isFa}
        hyd={hyd}
        pacing={pacing}
        avgLiters={avgLiters}
      />

      {/* 2. Two-row content: Tinted Hero Summary Block + 3 Glanceable Tiles */}
      <WaterMetricsRow
        care={care}
        isFa={isFa}
        hyd={hyd}
        intraTotal={intraTotal}
        pacing={pacing}
        avgLiters={avgLiters}
        timeframeLabel={timeframeLabel}
      />
    </section>
  )
}
