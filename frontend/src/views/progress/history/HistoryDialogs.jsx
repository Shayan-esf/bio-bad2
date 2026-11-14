import { HistoryInfoDialog } from '@domains/stats/index.js'
import { buildHistoryShareCard } from '@domains/stats/lib/proud-share-cards.js'
import { ShareCardStudio } from '@shared/ui/share/index.js'

export default function HistoryDialogs({
  showShareDialog,
  setShowShareDialog,
  isFa,
  count,
  totalSetsSum,
  exerciseRecords,
  topLiftRecord,
  top1RM,
  displayUnit,
  showInfoDialog,
  setShowInfoDialog,
}) {
  const prCount = exerciseRecords.filter((r) => r.diffWeight > 0 || r.diffSets > 0 || r.diffReps > 0).length
  const liftPoints = (topLiftRecord?.sessionHistory || [])
    .filter((h) => h.maxW > 0)
    .map((h, i) => ({ x: i, y: h.maxW }))

  return (
    <>
      {/* Share Studio */}
      <ShareCardStudio
        isOpen={showShareDialog}
        onClose={() => setShowShareDialog(false)}
        card={buildHistoryShareCard({
          isFa,
          count,
          totalSets: totalSetsSum,
          totalVolume: exerciseRecords.reduce((acc, r) => acc + (r.totalVolume || 0), 0),
          topExerciseName: topLiftRecord?.name,
          top1RM,
          unit: displayUnit,
          prCount,
          points: liftPoints,
        })}
      />

      {/* Info Science Dialog */}
      <HistoryInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
      />
    </>
  )
}