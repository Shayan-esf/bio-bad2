import React from 'react'

import DossierSubTabsBar from './dossier/DossierSubTabsBar.jsx'
import DossierSubTabContent from './dossier/DossierSubTabContent.jsx'
import CoachDossierHeader from '../coach-panel/dossier/CoachDossierHeader.jsx'
import DossierContextStrip from '../coach-panel/dossier/DossierContextStrip.jsx'

export default function CoachTraineeDossierView({
  selectedTrainee,
  selectedTraineeId,
  setSelectedTraineeId,
  traineesList,
  dossierSubTab,
  setDossierSubTab,
  setIsExportModalOpen,
  handlePunchTraineeSession,
  handleExtendTraineePlan,
  handleOpenFollowUp,
  toast,
  activeDayIdx,
  setActiveDayIdx,
  handleOpenTemplateModal,
  handleSendPlan,
  handleAddWorkoutDay,
  handleRemoveWorkoutDay,
  handleOpenAddExercise,
  handleUpdateExerciseField,
  handleUpdatePlanField,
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
      <CoachDossierHeader
        trainee={selectedTrainee}
        traineesList={traineesList}
        selectedTraineeId={selectedTraineeId}
        setSelectedTraineeId={setSelectedTraineeId}
        setDossierSubTab={setDossierSubTab}
        setIsExportModalOpen={setIsExportModalOpen}
        handlePunchTraineeSession={handlePunchTraineeSession}
        handleExtendTraineePlan={handleExtendTraineePlan}
        handleOpenFollowUp={handleOpenFollowUp}
      />

      {dossierSubTab !== 'summary' && (
        <DossierContextStrip trainee={selectedTrainee} onOpenSummary={() => setDossierSubTab('summary')} />
      )}

      <DossierSubTabsBar dossierSubTab={dossierSubTab} setDossierSubTab={setDossierSubTab} />

      <DossierSubTabContent
        selectedTrainee={selectedTrainee}
        dossierSubTab={dossierSubTab}
        setDossierSubTab={setDossierSubTab}
        setIsExportModalOpen={setIsExportModalOpen}
        activeDayIdx={activeDayIdx}
        setActiveDayIdx={setActiveDayIdx}
        handleOpenTemplateModal={handleOpenTemplateModal}
        toast={toast}
        handleSendPlan={handleSendPlan}
        handleAddWorkoutDay={handleAddWorkoutDay}
        handleRemoveWorkoutDay={handleRemoveWorkoutDay}
        handleOpenAddExercise={handleOpenAddExercise}
        handleUpdateExerciseField={handleUpdateExerciseField}
        handleUpdatePlanField={handleUpdatePlanField}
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
