import {
  MeasurementsShareDialog,
  MeasurementsInfoDialog,
  QuickMeasureModal,
  toastMeasurements as toast,
} from '@domains/stats/index.js'
import { targetLatest } from '@domains/stats/lib/measurements-model.js'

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
  return (
    <>
    {/* Share Dialog */}
    <MeasurementsShareDialog
      isOpen={showShareDialog}
      onClose={() => setShowShareDialog(false)}
      waist={summaryMetrics[0]?.val}
      arm={summaryMetrics[1]?.val}
      chest={summaryMetrics[2]?.val}
      bodyFat={summaryMetrics[3]?.key === 'bodyFat' ? summaryMetrics[3].val : null}
      unit={S?.unit === 'lb' ? 'in' : 'cm'}
      onCopySuccess={msg => toast(msg)}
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