import { t } from '@shared/lib/i18n/i18n.js'
import DietRegimenInfoModal from '@domains/today/features/diet-regimen/DietRegimenInfoModal.jsx'
import DietPresetsBottomSheet from './diet/DietPresetsBottomSheet.jsx'
import DietFoodSwapSheet from './diet/DietFoodSwapSheet.jsx'
import DietCopyDaySheet from './diet/DietCopyDaySheet.jsx'
import DietConfirmSheet from './diet/DietConfirmSheet.jsx'
import PlanExportModal from '@domains/plan/components/PlanExportModal.jsx'

export default function DietPlanModals({
  showInfoModal,
  setShowInfoModal,
  isPresetsModalOpen,
  setIsPresetsModalOpen,
  handleApplySportsPreset,
  S,
  isFa,
  swapTarget,
  setSwapTarget,
  handleReplaceMealItem,
  isCopyDayOpen,
  setIsCopyDayOpen,
  plan,
  selectedDayIdx,
  handleCopyToMultipleDays,
  confirmState,
  setConfirmState,
  isExportModalOpen,
  setIsExportModalOpen,
}) {
  return (
    <>
      <DietRegimenInfoModal isOpen={showInfoModal} onClose={() => setShowInfoModal(false)} />

      <DietPresetsBottomSheet
        isOpen={isPresetsModalOpen}
        onClose={() => setIsPresetsModalOpen(false)}
        onApplyPreset={handleApplySportsPreset}
        authorName={S?.profile?.name || (t("Self"))}
        isFa={isFa}
      />

      <DietFoodSwapSheet
        target={swapTarget}
        isFa={isFa}
        onSelectSwap={handleReplaceMealItem}
        onClose={() => setSwapTarget(null)}
      />

      <DietCopyDaySheet
        isOpen={isCopyDayOpen}
        plan={plan}
        sourceDayIdx={selectedDayIdx}
        isFa={isFa}
        onConfirmCopy={handleCopyToMultipleDays}
        onClose={() => setIsCopyDayOpen(false)}
      />

      <DietConfirmSheet
        isOpen={Boolean(confirmState)}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        confirmLabel={confirmState?.confirmLabel}
        tone={confirmState?.tone || 'emerald'}
        isFa={isFa}
        onConfirm={confirmState?.onConfirm}
        onClose={() => setConfirmState(null)}
      />

      <PlanExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        mode="athlete"
        athlete={S?.profile || { name: 'ورزشکار بیوپاد', weightKg: S?.profile?.weight || 75 }}
        routines={S?.routines || []}
        dietPlan={plan}
        nutrition={S?.nutrition}
        coachName={plan?.author || S?.coach?.name || 'مربی رسمی بیوپاد'}
        gymName="سامانه هوشمند بیوپاد (BioPod Performance)"
      />
    </>
  )
}
