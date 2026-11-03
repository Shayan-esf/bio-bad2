import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

import CoachSessionQuotaBanner from '@domains/coaching/components/CoachSessionQuotaBanner.jsx'
import CoachBioPadBanner from '@domains/coaching/components/CoachBioPadBanner.jsx'
import DossierSubTabsBar from './dossier/DossierSubTabsBar.jsx'
import DossierSubTabContent from './dossier/DossierSubTabContent.jsx'

export default function CoachTraineeDossierView({
  selectedTrainee,
  selectedTraineeId,
  setSelectedTraineeId,
  traineesList,
  dossierSubTab,
  setDossierSubTab,
  setIsExportModalOpen,
  handlePunchTraineeSession,
  toast,
  activeDayIdx,
  setActiveDayIdx,
  handleOpenTemplateModal,
  handleSendPlan,
  handleAddWorkoutDay,
  handleRemoveWorkoutDay,
  handleOpenAddExercise,
  handleUpdateExerciseField,
  handleRemoveExercise,
  handleLogMeasurement,
  handleLogWeighIn,
  handleSaveComprehensiveGoals,
  handleSendDietPlan,
  handleUpdateNutrition,
  handleAddCoachNote,
  handleDeleteCoachNote,
  gymClasses,
  setSelectedClassForAttendance,
  setIsAttendanceModalOpen,
  setGymClasses,
  selectedPoseAngle,
  setSelectedPoseAngle,
  compareBeforePhotoId,
  setCompareBeforePhotoId,
  compareAfterPhotoId,
  setCompareAfterPhotoId,
  compareSliderPct,
  setCompareSliderPct,
  bodyweightLogs,
  measurementsLogs,
  subscriptionState,
  handleRenewSubscription,
  handleIssueInvoice,
  handleUpdateMedicalNotes,
}) {
  return (
    <div className="space-y-3.5 sm:space-y-4">
      {/* Dossier Header and Trainee Picker */}
      <div className="p-3 sm:p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white text-xs font-black flex items-center justify-center shrink-0 shadow-2xs">
            {selectedTrainee?.initials || 'ش'}
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 flex-1 sm:flex-initial min-w-0">
            <span className="text-[11px] sm:text-xs font-bold text-[var(--label-3)] shrink-0">شاگرد فعال:</span>
            <div className="relative flex-1 sm:flex-initial min-w-0">
              <select
                value={selectedTraineeId}
                onChange={e => setSelectedTraineeId(e.target.value)}
                className="w-full sm:w-auto appearance-none ps-2.5 pe-7 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[11px] sm:text-xs font-black text-[var(--label)] cursor-pointer focus:outline-none focus:border-amber-500 transition-colors truncate"
              >
                {traineesList.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.membershipTier === 'private' ? 'VIP' : 'نیمه‌خصوصی'})
                  </option>
                ))}
              </select>
              <Icon name="chevronDown" size={13} className="absolute end-2 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--label-3)]" />
            </div>
          </div>
          <span className={`shrink-0 text-[9.5px] sm:text-[10px] font-black px-2 py-0.5 rounded-full border ${selectedTrainee?.membershipTier === 'private' ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30' : 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30'}`}>
            {selectedTrainee?.membershipTier === 'private' ? 'خصوصی VIP' : 'نیمه‌خصوصی'}
          </span>
        </div>

        <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end pt-1.5 sm:pt-0 border-t sm:border-t-0 border-[var(--sep)]">
          <button
            type="button"
            onClick={() => setIsExportModalOpen(true)}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/25 hover:bg-orange-500/20 cursor-pointer transition-colors"
            title="خروجی رسمی و PDF"
          >
            <Icon name="file" size={13} />
            <span>خروجی PDF</span>
          </button>

          <button
            type="button"
            onClick={() => handlePunchTraineeSession(selectedTrainee.id)}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-black bg-amber-600 hover:bg-amber-500 text-white shadow-xs cursor-pointer transition-colors"
            title="پانچ حضور جلسه امروز"
          >
            <Icon name="check" size={13} />
            <span>پانچ حضور<span className="hidden sm:inline"> جلسه امروز</span></span>
          </button>
        </div>
      </div>

      {/* Session Quota Banner */}
      <CoachSessionQuotaBanner
        selectedTrainee={selectedTrainee}
        onPunchSession={() => handlePunchTraineeSession(selectedTrainee.id)}
        onRenewPackage={() => toast(`فرم تمدید پکیج برای «${selectedTrainee.name}» باز شد.`)}
      />

      {/* BioPad Telemetry Banner */}
      <CoachBioPadBanner
        selectedTrainee={selectedTrainee}
        onTriggerDeload={() => toast(`هفته دی‌لود با کاهش ۵۰ درصدی حجم برای «${selectedTrainee.name}» تجویز شد.`)}
      />

      {/* Dossier Sub-tabs (Elevated Segmented Bar) */}
      <DossierSubTabsBar dossierSubTab={dossierSubTab} setDossierSubTab={setDossierSubTab} />

      {/* Sub-tab Content Feature Switcher */}
      <DossierSubTabContent
        selectedTrainee={selectedTrainee}
        dossierSubTab={dossierSubTab}
        setDossierSubTab={setDossierSubTab}
        activeDayIdx={activeDayIdx}
        setActiveDayIdx={setActiveDayIdx}
        handleOpenTemplateModal={handleOpenTemplateModal}
        toast={toast}
        handleSendPlan={handleSendPlan}
        handleAddWorkoutDay={handleAddWorkoutDay}
        handleRemoveWorkoutDay={handleRemoveWorkoutDay}
        handleOpenAddExercise={handleOpenAddExercise}
        handleUpdateExerciseField={handleUpdateExerciseField}
        handleRemoveExercise={handleRemoveExercise}
        handleLogMeasurement={handleLogMeasurement}
        handleLogWeighIn={handleLogWeighIn}
        handleSaveComprehensiveGoals={handleSaveComprehensiveGoals}
        handleSendDietPlan={handleSendDietPlan}
        handleUpdateNutrition={handleUpdateNutrition}
        handleAddCoachNote={handleAddCoachNote}
        handleDeleteCoachNote={handleDeleteCoachNote}
        gymClasses={gymClasses}
        setSelectedClassForAttendance={setSelectedClassForAttendance}
        setIsAttendanceModalOpen={setIsAttendanceModalOpen}
        setGymClasses={setGymClasses}
        selectedPoseAngle={selectedPoseAngle}
        setSelectedPoseAngle={setSelectedPoseAngle}
        compareBeforePhotoId={compareBeforePhotoId}
        setCompareBeforePhotoId={setCompareBeforePhotoId}
        compareAfterPhotoId={compareAfterPhotoId}
        setCompareAfterPhotoId={setCompareAfterPhotoId}
        compareSliderPct={compareSliderPct}
        setCompareSliderPct={setCompareSliderPct}
        bodyweightLogs={bodyweightLogs}
        measurementsLogs={measurementsLogs}
        subscriptionState={subscriptionState}
        handleRenewSubscription={handleRenewSubscription}
        handleIssueInvoice={handleIssueInvoice}
        handleUpdateMedicalNotes={handleUpdateMedicalNotes}
      />
    </div>
  )
}