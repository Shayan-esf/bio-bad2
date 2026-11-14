import { useCalorieCounter } from './calorie-counter/useCalorieCounter.js'
import CalorieCounterHeader from './calorie-counter/CalorieCounterHeader.jsx'
import CalorieDateStrip from './calorie-counter/CalorieDateStrip.jsx'
import CalorieCoachRegimenBadge from './calorie-counter/CalorieCoachRegimenBadge.jsx'
import CalorieSyncCard from './calorie-counter/CalorieSyncCard.jsx'
import CalorieCounterCards from './calorie-counter/CalorieCounterCards.jsx'
import CalorieShareDialog from './calorie-counter/CalorieShareDialog.jsx'
import CalorieModals from './calorie-counter/CalorieModals.jsx'

export default function CalorieCounterView() {
  const {
    nav,
    S,
    toast,
    showScanComingSoon,
    setShowScanComingSoon,
    selectedDate,
    setSelectedDate,
    activeFlow,
    setActiveFlow,
    showShareDialog,
    setShowShareDialog,
    showInfoDialog,
    setShowInfoDialog,
    targetSlot,
    selectedFoodForPortion,
    setSelectedFoodForPortion,
    editingItemInfo,
    setEditingItemInfo,
    days,
    goals,
    profile,
    currentDayLogs,
    dayTotals,
    realStreak,
    waterGlasses,
    totalItemCount,
    syncWithRegimen,
    todayRegimenData,
    handleToggleSyncRegimen,
    handleToggleConsumed,
    handleOpenScan,
    handleOpenManual,
    handleOpenSuggest,
    handleSelectItemForPortion,
    handleEditItem,
    handleDeleteItem,
    handleSavePortion,
    handleConfirmScanItems,
    handleApplySuggestion,
    handleUpdateWater,
    handleSaveGoals,
    scanFeatures,
  } = useCalorieCounter({})

  return (
    <div className="narrow px-2 pb-28 select-none" style={{ direction: 'rtl' }}>
      <CalorieCounterHeader
        nav={nav}
        setShowShareDialog={setShowShareDialog}
        setShowInfoDialog={setShowInfoDialog}
        setActiveFlow={setActiveFlow}
      />

      {/* 1. Date Selector Week Strip */}
      <CalorieDateStrip
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
        S={S}
      />

      {/* Cards Stack */}
      <div className="space-y-4">
        <CalorieCoachRegimenBadge
          todayRegimenData={todayRegimenData}
          S={S}
          goals={goals}
          nav={nav}
        />

        <CalorieSyncCard
          syncWithRegimen={syncWithRegimen}
          todayRegimenData={todayRegimenData}
          handleToggleSyncRegimen={handleToggleSyncRegimen}
          nav={nav}
        />

        <CalorieCounterCards
          dayTotals={dayTotals}
          goals={goals}
          handleOpenManual={handleOpenManual}
          setActiveFlow={setActiveFlow}
          handleOpenScan={handleOpenScan}
          handleOpenSuggest={handleOpenSuggest}
          currentDayLogs={currentDayLogs}
          handleEditItem={handleEditItem}
          handleDeleteItem={handleDeleteItem}
          handleToggleConsumed={handleToggleConsumed}
          waterGlasses={waterGlasses}
          realStreak={realStreak}
          selectedDate={selectedDate}
          S={S}
          days={days}
          handleUpdateWater={handleUpdateWater}
        />
      </div>

      <CalorieShareDialog
        showShareDialog={showShareDialog}
        setShowShareDialog={setShowShareDialog}
        dayTotals={dayTotals}
        goals={goals}
        totalItemCount={totalItemCount}
        toast={toast}
        showInfoDialog={showInfoDialog}
        setShowInfoDialog={setShowInfoDialog}
      />

      <CalorieModals
        activeFlow={activeFlow}
        setActiveFlow={setActiveFlow}
        targetSlot={targetSlot}
        dayTotals={dayTotals}
        goals={goals}
        handleConfirmScanItems={handleConfirmScanItems}
        handleSelectItemForPortion={handleSelectItemForPortion}
        selectedFoodForPortion={selectedFoodForPortion}
        setSelectedFoodForPortion={setSelectedFoodForPortion}
        editingItemInfo={editingItemInfo}
        setEditingItemInfo={setEditingItemInfo}
        handleSavePortion={handleSavePortion}
        handleApplySuggestion={handleApplySuggestion}
        profile={profile}
        handleSaveGoals={handleSaveGoals}
        showScanComingSoon={showScanComingSoon}
        setShowScanComingSoon={setShowScanComingSoon}
        scanFeatures={scanFeatures}
      />
    </div>
  )
}