import { useState } from 'react'
import { CaloriesOverviewCard } from '@domains/nutrition/index.js'
import { useCalorieCounter } from './calorie-counter/useCalorieCounter.js'
import CalorieCounterHeader from './calorie-counter/CalorieCounterHeader.jsx'
import CalorieSectionNav from './calorie-counter/CalorieSectionNav.jsx'
import CalorieTodayTab from './calorie-counter/CalorieTodayTab.jsx'
import CalorieStatsTab from './calorie-counter/CalorieStatsTab.jsx'
import CalorieSettingsTab from './calorie-counter/CalorieSettingsTab.jsx'
import CalorieShareDialog from './calorie-counter/CalorieShareDialog.jsx'
import CalorieModals from './calorie-counter/CalorieModals.jsx'

export default function CalorieCounterView() {
  const [viewTab, setViewTab] = useState('today')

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
    baseGoals,
    profile,
    currentDayLogs,
    dayTotals,
    hasWorkoutToday,
    workoutBurnKcal,
    workoutBurnSummary,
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
    handleLogWaterMl,
    handleSaveGoals,
    handleQuickAddMacros,
    handleToggleSyncPref,
    handleToggleExcludeSyncedItem,
    syncPrefs,
    syncedInputs,
    activeRestrictions,
    medicationHints,
    glp1Guardrails,
    fastingStatus,
    hydrationSync,
    weeklyBanking,
    proteinPacing,
    scanFeatures,
  } = useCalorieCounter({})

  return (
    <div className="narrow px-2 pb-28 select-none relative isolate min-h-screen" style={{ direction: 'rtl' }}>
      <CalorieCounterHeader
        nav={nav}
        setShowShareDialog={setShowShareDialog}
        setShowInfoDialog={setShowInfoDialog}
        onOpenSettings={() => setViewTab('settings')}
        showSettingsButton={viewTab !== 'settings'}
      />

      {/* Today's Calorie Hero Card — Full on Today, Compact on Stats & Settings */}
      <CaloriesOverviewCard
        dayTotals={dayTotals}
        goals={goals}
        tdee={goals.tdee || 2300}
        workoutBurnKcal={workoutBurnKcal}
        workoutBurnSummary={workoutBurnSummary}
        onSelectSlot={slot => handleOpenManual(slot)}
        onOpenGoals={() => setActiveFlow('goals')}
        compact={viewTab !== 'today'}
      />

      {/* 2. 3-Tab Segmented Navigation (Today / Stats / Settings) */}
      <CalorieSectionNav active={viewTab} onSelect={setViewTab} />

      {/* 3. Active Tab Content */}
      <div id="calorie-tab-panel">
        {viewTab === 'today' && (
          <CalorieTodayTab
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            S={S}
            todayRegimenData={todayRegimenData}
            goals={goals}
            dayTotals={dayTotals}
            hasWorkoutToday={hasWorkoutToday}
            workoutBurnKcal={workoutBurnKcal}
            workoutBurnSummary={workoutBurnSummary}
            nav={nav}
            handleOpenScan={handleOpenScan}
            handleOpenManual={handleOpenManual}
            handleOpenSuggest={handleOpenSuggest}
            handleOpenQuickMacro={() => setActiveFlow('quick_macro')}
            currentDayLogs={currentDayLogs}
            handleEditItem={handleEditItem}
            handleDeleteItem={handleDeleteItem}
            handleToggleConsumed={handleToggleConsumed}
            days={days}
            waterGlasses={waterGlasses}
            realStreak={realStreak}
            handleUpdateWater={handleUpdateWater}
            handleLogWaterMl={handleLogWaterMl}
            syncedInputs={syncedInputs}
            activeRestrictions={activeRestrictions}
            medicationHints={medicationHints}
            glp1Guardrails={glp1Guardrails}
            fastingStatus={fastingStatus}
            hydrationSync={hydrationSync}
            handleToggleExcludeSyncedItem={handleToggleExcludeSyncedItem}
          />
        )}

        {viewTab === 'stats' && (
          <CalorieStatsTab
            dayTotals={dayTotals}
            goals={goals}
            days={days}
            waterGlasses={waterGlasses}
            realStreak={realStreak}
            selectedDate={selectedDate}
            weeklyBanking={weeklyBanking}
            proteinPacing={proteinPacing}
            S={S}
          />
        )}

        {viewTab === 'settings' && (
          <CalorieSettingsTab
            profile={profile}
            goals={baseGoals}
            onSaveGoals={handleSaveGoals}
            syncWithRegimen={syncWithRegimen}
            todayRegimenData={todayRegimenData}
            handleToggleSyncRegimen={handleToggleSyncRegimen}
            syncPrefs={syncPrefs}
            onToggleSyncPref={handleToggleSyncPref}
            nav={nav}
          />
        )}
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
        handleDeleteItem={handleDeleteItem}
        handleApplySuggestion={handleApplySuggestion}
        profile={profile}
        handleSaveGoals={handleSaveGoals}
        handleQuickAddMacros={handleQuickAddMacros}
        activeRestrictions={activeRestrictions}
        fastingStatus={fastingStatus}
        showScanComingSoon={showScanComingSoon}
        setShowScanComingSoon={setShowScanComingSoon}
        scanFeatures={scanFeatures}
      />
    </div>
  )
}
