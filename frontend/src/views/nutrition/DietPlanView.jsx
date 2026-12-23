import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { DIETARY_STYLE_OPTIONS } from '@shared/lib/profile/profile-model.js'
import { DietPromoSlider } from './diet/DietPromoSlider.jsx'
import { EmptyDietPlan } from './diet/EmptyDietPlan.jsx'
import { CoachPrescriptionBanner } from './diet/CoachPrescriptionBanner.jsx'
import { WeeklyIntelligenceCard } from './diet/WeeklyIntelligenceCard.jsx'
import { WeekDayStrip } from './diet/WeekDayStrip.jsx'
import DietToolsSection from './diet/DietToolsSection.jsx'
import DietPlanModals from './DietPlanModals.jsx'
import DietPlanSyncAndEditors from './DietPlanSyncAndEditors.jsx'
import { DietPlanTabBar, DietPlanActiveDaySection } from './DietPlanSections.jsx'
import { useDietPlanController } from './useDietPlanController.js'

export default function DietPlanView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const isFa = baseLang(getLang()) === 'fa'

  const c = useDietPlanController({ S, update, toast, isFa })

  return (
    <div className="narrow pb-24 relative isolate min-h-screen" dir="rtl">
      {c.editingDayIdx === null && (
        <PageHeader
          title={t("Diet plan")}
          subtitle={t("Meals and weekly targets")}
          backTo="/"
          showBack={true}
          icon="dietPlan"
          iconColor="emerald"
          iconSize="lg"
          heroImage="hero-diet-plan.webp"
          onInfo={() => c.setShowInfoModal(true)}
          infoTitle={t("Diet regimen guide")}
          onShare={c.plan ? () => c.setShowUgcShareModal(true) : undefined}
          shareTitle={t("Share today regimen")}
          actions={
            <button
              type="button"
              onClick={() => nav('/calories')}
              className="iconbtn text-emerald-600 dark:text-emerald-400"
              aria-label={t("Calorie counter")}
            >
              <Icon name="apple" size={17} />
            </button>
          }
        />
      )}

      {c.editingDayIdx === null && (
        <DietPlanTabBar activeTab={c.activeTab} setActiveTab={c.setActiveTab} isFa={isFa} />
      )}

      {(c.activeTab === 'plan' || c.editingDayIdx !== null) && (
        <>
          {!c.plan && !c.hasLoadedRemote ? (
            <div className="card emerald mb-4 rounded-3xl p-5 text-sm text-[var(--label-2)]" data-tone="emerald" role="status">
              {t("Checking your meal plan...")}
            </div>
          ) : !c.plan ? (
            <EmptyDietPlan
              isFa={isFa}
              isSyncing={c.isSyncing}
              dietaryStyle={c.dietaryStyle}
              dietaryOptions={DIETARY_STYLE_OPTIONS}
              onSelectDietaryStyle={c.handleSelectDietaryStyle}
              onOpenPresets={() => c.setIsPresetsModalOpen(true)}
              onLoadCoachTemplate={c.handleLoadCoachTemplate}
              onCreateBlankPlan={c.handleCreateBlankPlan}
              onPullFromBackend={c.handlePullFromBackend}
            />
          ) : (
            <>
              {(c.plan.isCoachPrescribed || c.plan.authorRole === 'coach') && (
                <CoachPrescriptionBanner plan={c.plan} />
              )}

              <WeekDayStrip
                plan={c.plan}
                S={S}
                selectedIso={c.selectedIso}
                onSelectIso={c.setSelectedIso}
                isFa={isFa}
              />

              <DietPlanActiveDaySection
                activeDayRegimen={c.activeDayRegimen}
                activeDayTotals={c.activeDayTotals}
                todayActualNutrition={c.todayActualNutrition}
                todayCalorieLogs={c.todayCalorieLogs}
                selectedDayIdx={c.selectedDayIdx}
                currentDayIdx={c.currentDayIdx}
                isEditingCeiling={c.isEditingCeiling}
                tempCeilingInput={c.tempCeilingInput}
                setTempCeilingInput={c.setTempCeilingInput}
                setIsEditingCeiling={c.setIsEditingCeiling}
                handleUpdateCalorieCeiling={c.handleUpdateCalorieCeiling}
                setEditingDayIdx={c.setEditingDayIdx}
                setIsCopyDayOpen={c.setIsCopyDayOpen}
                handleSyncSelectedDayGoals={c.handleSyncSelectedDayGoals}
                handleLogSelectedDayMeals={c.handleLogSelectedDayMeals}
                setSwapTarget={c.setSwapTarget}
                handleLogSingleMeal={c.handleLogSingleMeal}
              />

              <WeeklyIntelligenceCard
                plan={c.plan}
                isFa={isFa}
                syncStatus={c.syncStatus}
                weeklyStats={c.weeklyStats}
                autoSync={c.autoSync}
                onOpenPresets={() => c.setIsPresetsModalOpen(true)}
                onLoadCoachTemplate={c.handleLoadCoachTemplate}
                onDeletePlan={c.handleDeletePlan}
                onToggleAutoSync={c.handleToggleAutoSync}
              />

              <DietPlanSyncAndEditors
                editingDayIdx={c.editingDayIdx}
                setEditingDayIdx={c.setEditingDayIdx}
                isSyncing={c.isSyncing}
                handlePullFromBackend={c.handlePullFromBackend}
                setIsExportModalOpen={c.setIsExportModalOpen}
                plan={c.plan}
                activeDayRegimen={c.activeDayRegimen}
                handleSaveDay={c.handleSaveDay}
                handleDuplicateToDay={c.handleDuplicateToDay}
                todayRegimenData={c.todayRegimenData}
                showUgcShareModal={c.showUgcShareModal}
                setShowUgcShareModal={c.setShowUgcShareModal}
                toast={toast}
              />
            </>
          )}

          {c.editingDayIdx === null && <DietPromoSlider className="mb-3" />}
        </>
      )}

      {c.activeTab === 'tools' && c.editingDayIdx === null && (
        <DietToolsSection
          S={S}
          plan={c.plan}
          todayRegimen={c.todayRegimenData?.dayRegimen || c.activeDayRegimen}
          currentDayIdx={c.currentDayIdx}
          isFa={isFa}
          uTurnLogs={c.uTurnLogs}
          todayTemptationScore={c.todayTemptationScore}
          onNavigateTemptations={() => nav('/temptations')}
          onAddUTurnLog={c.handleAddUserUTurnLog}
          onDeleteUTurnLog={c.handleDeleteUserUTurnLog}
          onApplyTdeeTargets={c.handleApplyTdeeTargets}
          onApplyBanking={c.handleApplyCalorieBanking}
          onUpdateMealTiming={c.handleUpdateMealTiming}
          onUpdatePrepChecklist={c.handleUpdatePrepChecklist}
          onToggleGroceryChecked={c.handleToggleGroceryChecked}
          onClearGroceryChecked={c.handleClearGroceryChecked}
          onAddSatietyLog={c.handleAddSatietyLog}
          onDeleteSatietyLog={c.handleDeleteSatietyLog}
          onToast={toast}
        />
      )}

      <DietPlanModals
        showInfoModal={c.showInfoModal}
        setShowInfoModal={c.setShowInfoModal}
        isPresetsModalOpen={c.isPresetsModalOpen}
        setIsPresetsModalOpen={c.setIsPresetsModalOpen}
        handleApplySportsPreset={c.handleApplySportsPreset}
        S={S}
        isFa={isFa}
        swapTarget={c.swapTarget}
        setSwapTarget={c.setSwapTarget}
        handleReplaceMealItem={c.handleReplaceMealItem}
        isCopyDayOpen={c.isCopyDayOpen}
        setIsCopyDayOpen={c.setIsCopyDayOpen}
        plan={c.plan}
        selectedDayIdx={c.selectedDayIdx}
        handleCopyToMultipleDays={c.handleCopyToMultipleDays}
        confirmState={c.confirmState}
        setConfirmState={c.setConfirmState}
        isExportModalOpen={c.isExportModalOpen}
        setIsExportModalOpen={c.setIsExportModalOpen}
      />
    </div>
  )
}
