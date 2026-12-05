import { AnimatePresence } from 'framer-motion'
import {
  FoodScanFlow,
  ManualEntryFlow,
  PortionSheet,
  MealSuggestionSheet,
  GoalsSheet,
} from '@domains/nutrition/index.js'
import ComingSoonView from '@shared/ui/ComingSoonView.jsx'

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
            onClose={() => setActiveFlow(null)}
            onApplySuggestion={handleApplySuggestion}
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