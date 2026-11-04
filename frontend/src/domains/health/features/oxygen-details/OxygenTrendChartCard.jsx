import OxygenTodayCard from './OxygenTodayCard.jsx'
import OxygenVariationCard from './OxygenVariationCard.jsx'

/**
 * Composite wrapper presenting both the 24-hour timeline card (OxygenTodayCard)
 * and the multi-period trend card (OxygenVariationCard), matching Flutter's stack.
 */
export default function OxygenTrendChartCard({
  dailySeries = [],
  currentSpo2 = 96,
  lastCalculatedTime = '۱۲:۴۵',
  hasData = true,
}) {
  return (
    <div className="space-y-4">
      <OxygenTodayCard
        dailySeries={dailySeries}
        currentSpo2={currentSpo2}
        lastCalculatedTime={lastCalculatedTime}
        hasData={hasData}
      />
      <OxygenVariationCard
        lastCalculatedTime={lastCalculatedTime}
        hasData={hasData}
      />
    </div>
  )
}
