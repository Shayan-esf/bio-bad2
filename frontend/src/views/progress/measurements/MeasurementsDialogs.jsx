import {
  MeasurementsInfoDialog,
  QuickMeasureModal,
} from '@domains/stats/index.js'
import { targetLatest } from '@domains/stats/lib/measurements-model.js'
import { buildMeasurementsShareCard } from '@domains/stats/lib/proud-share-cards.js'
import { measurementValue, toMeasurementDisplay } from '@domains/workout/lib/history/measurements.js'
import { ShareCardStudio } from '@shared/ui/share/index.js'

export default function MeasurementsDialogs({
  showShareDialog,
  setShowShareDialog,
  summaryMetrics,
  S,
  showInfoDialog,
  setShowInfoDialog,
  activeModalItem,
  setActiveModalItem,
  handleSaveQuickModal,
  isFa,
}) {
  const unit = S?.unit === 'lb' ? 'in' : 'cm'
  const entries = S?.measurements || []
  const waistPoints = entries
    .map((entry, i) => ({ x: i, y: measurementValue(entry, 'waist') }))
    .filter((p) => p.y != null)
    .map((p) => ({ x: p.x, y: toMeasurementDisplay(p.y, S?.unit) }))
  const waistDelta = waistPoints.length > 1
    ? Math.round((waistPoints[waistPoints.length - 1].y - waistPoints[0].y) * 10) / 10
    : null

  return (
    <>
    {/* Share Studio */}
    <ShareCardStudio
      isOpen={showShareDialog}
      onClose={() => setShowShareDialog(false)}
      card={buildMeasurementsShareCard({
        isFa,
        unit,
        waist: summaryMetrics[0]?.val ?? null,
        arm: summaryMetrics[1]?.val ?? null,
        chest: summaryMetrics[2]?.val ?? null,
        bodyFat: summaryMetrics[3]?.key === 'bodyFat' ? summaryMetrics[3].val : null,
        count: entries.length,
        waistDelta,
        points: waistPoints,
      })}
    />

    {/* Info Science Dialog */}
    <MeasurementsInfoDialog
      isOpen={showInfoDialog}
      onClose={() => setShowInfoDialog(false)}
    />

    {/* Quick Measure Modal */}
    {activeModalItem && (
      <QuickMeasureModal
        item={activeModalItem}
        initialVal={targetLatest(S, activeModalItem)?.displayVal}
        isImperial={S.unit === 'lb'}
        isFa={isFa}
        onClose={() => setActiveModalItem(null)}
        onSave={handleSaveQuickModal}
        S={S}
      />
    )}
    </>
  )
}