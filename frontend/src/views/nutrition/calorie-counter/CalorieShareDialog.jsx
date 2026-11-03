import { ShareSummaryDialog, CaloriesPreviewDialog } from '@domains/nutrition/index.js'

export default function CalorieShareDialog({
  showShareDialog,
  setShowShareDialog,
  dayTotals,
  goals,
  totalItemCount,
  toast,
  showInfoDialog,
  setShowInfoDialog,
}) {
  return (
    <>
      {/* Share Summary Modal */}
      <ShareSummaryDialog
        isOpen={showShareDialog}
        onClose={() => setShowShareDialog(false)}
        eatenKcal={dayTotals.kcal}
        targetKcal={goals.targetKcal || 2000}
        protein={Math.round(dayTotals.protein)}
        carbs={Math.round(dayTotals.carbs)}
        fat={Math.round(dayTotals.fat)}
        itemCount={totalItemCount}
        onCopySuccess={msg => toast?.(msg)}
      />

      {/* Info / About Preview Notice */}
      <CaloriesPreviewDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
      />
    </>
  )
}