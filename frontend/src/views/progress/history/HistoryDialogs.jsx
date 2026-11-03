import { HistoryShareDialog, HistoryInfoDialog } from '@domains/stats/index.js'

export default function HistoryDialogs({
  showShareDialog,
  setShowShareDialog,
  count,
  totalSetsSum,
  exerciseRecords,
  topLiftRecord,
  top1RM,
  displayUnit,
  toast,
  showInfoDialog,
  setShowInfoDialog,
}) {
  return (
    <>
      {/* Share Dialog */}
      <HistoryShareDialog
        isOpen={showShareDialog}
        onClose={() => setShowShareDialog(false)}
        totalSessions={count}
        totalSets={totalSetsSum}
        totalVolume={exerciseRecords.reduce((acc, r) => acc + (r.totalVolume || 0), 0)}
        topExerciseName={topLiftRecord?.name}
        topExercise1RM={top1RM}
        unit={displayUnit}
        onCopySuccess={msg => toast?.(msg)}
      />

      {/* Info Science Dialog */}
      <HistoryInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
      />
    </>
  )
}