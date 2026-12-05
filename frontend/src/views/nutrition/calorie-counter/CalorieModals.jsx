import { AnimatePresence } from 'framer-motion'
import {
  FoodScanFlow,
  ManualEntryFlow,
  PortionSheet,
  MealSuggestionSheet,
  GoalsSheet,
} from '@domains/nutrition/index.js'
import ComingSoonView from '@shared/ui/ComingSoonView.jsx'
import CalorieQuickMacroSheet from './CalorieQuickMacroSheet.jsx'

export default function CalorieModals({
  activeFlow,
  setActiveFlow,
  targetSlot,
  dayTotals,
  goals,
  handleConfirmScanItems,
  handleSelectItemForPortion,
  selectedFoodForPortion,
  setSelectedFoodForPortion,
  editingItemInfo,
  setEditingItemInfo,
  handleSavePortion,
  handleDeleteItem,
  handleApplySuggestion,
  profile,
  handleSaveGoals,
  handleQuickAddMacros,
  activeRestrictions = [],
  fastingStatus = null,
  showScanComingSoon,
  setShowScanComingSoon,
  scanFeatures,
}) {
  return (
    <>
      {/* Modals & Flow Overlays */}
      <AnimatePresence>
        {activeFlow === 'scan' && (
          <FoodScanFlow
            initialSlot={targetSlot}
            dayTotals={dayTotals}
            targetKcal={goals.targetKcal || 2000}
            onClose={() => setActiveFlow(null)}
            onConfirmLog={handleConfirmScanItems}
          />
        )}

        {activeFlow === 'manual' && (
          <ManualEntryFlow
            initialSlot={targetSlot}
            activeRestrictions={activeRestrictions}
            onClose={() => setActiveFlow(null)}
            onSelectItemForPortion={handleSelectItemForPortion}
          />
        )}

        {activeFlow === 'portion' && selectedFoodForPortion && (
          <PortionSheet
            foodItem={selectedFoodForPortion}
            slotKey={targetSlot}
            initialAmount={editingItemInfo?.initialAmount}
            initialUnit={editingItemInfo?.initialUnit}
            existingLogId={editingItemInfo?.existingLogId}
            activeRestrictions={activeRestrictions}
            fastingStatus={fastingStatus}
            onClose={() => {
              setActiveFlow(null)
              setSelectedFoodForPortion(null)
              setEditingItemInfo(null)
            }}
            onSave={handleSavePortion}
            onDelete={editingItemInfo?.existingLogId
              ? () => {
                  handleDeleteItem?.(targetSlot, editingItemInfo.existingLogId)
                  setActiveFlow(null)
                  setSelectedFoodForPortion(null)
                  setEditingItemInfo(null)
                }
              : undefined}
          />
        )}

        {activeFlow === 'suggest' && (
          <MealSuggestionSheet
            remainingKcal={Math.max(250, (goals.targetKcal || 2000) - dayTotals.kcal)}
            initialSlot={targetSlot}
            activeRestrictions={activeRestrictions}
            onClose={() => setActiveFlow(null)}
            onApplySuggestion={handleApplySuggestion}
          />
        )}

        {activeFlow === 'quick_macro' && (
          <CalorieQuickMacroSheet
            initialSlot={targetSlot}
            fastingStatus={fastingStatus}
            onClose={() => setActiveFlow(null)}
            onSave={handleQuickAddMacros}
          />
        )}

        {activeFlow === 'goals' && (
          <GoalsSheet
            initialProfile={profile}
            initialGoals={goals}
            onClose={() => setActiveFlow(null)}
            onSave={handleSaveGoals}
          />
        )}
      </AnimatePresence>

      {/* Food Scan with AI Camera Coming Soon Overlay */}
      {showScanComingSoon && (
        <ComingSoonView
          isOverlay={true}
          title="اسکن هوشمند تصویر غذا با هوش مصنوعی"
          subtitle="در حال تکمیل الگوریتم‌های بینایی ماشین برای تشخیص خودکار غذا، تخمین وزن و تفکیک بلادرنگ درشت‌مغذی‌ها هستیم."
          badgeText="به زودی فعال می‌شود • شمارش معکوس انتشار"
          features={scanFeatures}
          onClose={() => setShowScanComingSoon(false)}
        />
      )}
    </>
  )
}