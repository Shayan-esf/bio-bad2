import React from 'react'
import { useNavigate } from 'react-router-dom'
import { getRoutineBankCatalog } from '@domains/workout/lib/trial-plan.js'
import { setGhostCoach } from '@domains/coaching/lib/trainer/trainer.js'
import { STARTER_SPLITS } from '@domains/coaching/features/program-bank/data/starter-splits.js'
import { STARTER_TEMPLATES } from '@domains/coaching/lib/coach-trainees-data.js'

// Subcomponents & Features
import CoachHeaderNav from './components/CoachHeaderNav.jsx'
import CoachKpiRibbon from '@domains/coaching/components/CoachKpiRibbon.jsx'
import CoachActionCenterCard from '@domains/coaching/components/CoachActionCenterCard.jsx'
import GymClassesSection from '@domains/coaching/features/gym-classes/GymClassesSection.jsx'
import TraineesDirectorySection from '@domains/coaching/features/trainees-directory/TraineesDirectorySection.jsx'
import CoachStudentRequestsSection from '@domains/coaching/features/requests/CoachStudentRequestsSection.jsx'
import CoachProgramBankSection from '@domains/coaching/features/program-bank/CoachProgramBankSection.jsx'
import CoachTraineeDossierView from './components/CoachTraineeDossierView.jsx'

// Modals
import GhostCoachSwitchModal from './components/GhostCoachSwitchModal.jsx'
import ClassAttendanceModal from './components/ClassAttendanceModal.jsx'
import TraineeIntakeModal from './components/TraineeIntakeModal.jsx'
import PlanExportModal from '@domains/plan/components/PlanExportModal.jsx'
import CoachProfileSettingsModal from '@domains/coaching/features/profile/CoachProfileSettingsModal.jsx'
import CoachRoutineBankModal from '@domains/coaching/features/workout-builder/CoachRoutineBankModal.jsx'
import CoachChallengeCreatorModal from '@domains/coaching/features/challenges/CoachChallengeCreatorModal.jsx'
import QuickFollowUpModal from '@domains/coaching/features/trainees-directory/components/QuickFollowUpModal.jsx'

import { useCoachTrainees } from './hooks/useCoachTrainees.js'

export default function CoachTraineesView() {
  const nav = useNavigate()
  const {
    S,
    user,
    isCoach,
    ghostCoach,
    setGhostCoachState,
    availableCoaches,
    setAvailableCoaches,
    showCoachSwitchModal,
    setShowCoachSwitchModal,
    showProfileModal,
    setShowProfileModal,
    showChallengeModal,
    setShowChallengeModal,
    pendingRequestsCount,
    loadApprovedTrainees,
    fetchPendingCount,
    bodyweightLogs,
    measurementsLogs,
    subscriptionState,
    activeMainTab,
    setActiveMainTab,
    selectedTraineeId,
    setSelectedTraineeId,
    dossierSubTab,
    setDossierSubTab,
    traineesList,
    setTraineesList,
    gymClasses,
    setGymClasses,
    searchQuery,
    setSearchQuery,
    tierFilter,
    setTierFilter,
    churnRiskFilter,
    setChurnRiskFilter,
    traineeFilter,
    setTraineeFilter,
    activeDayIdx,
    setActiveDayIdx,
    selectedPoseAngle,
    setSelectedPoseAngle,
    compareBeforePhotoId,
    setCompareBeforePhotoId,
    compareAfterPhotoId,
    setCompareAfterPhotoId,
    compareSliderPct,
    setCompareSliderPct,
    isAttendanceModalOpen,
    setIsAttendanceModalOpen,
    selectedClassForAttendance,
    setSelectedClassForAttendance,
    isIntakeModalOpen,
    setIsIntakeModalOpen,
    isExportModalOpen,
    setIsExportModalOpen,
    isRoutineBankModalOpen,
    setIsRoutineBankModalOpen,
    isFollowUpModalOpen,
    setIsFollowUpModalOpen,
    followUpTrainee,
    followUpContext,
    intakeForm,
    setIntakeForm,
    selectedTrainee,
    filteredTrainees,
    handleOpenTraineeDossier,
    handlePunchTraineeSession,
    handleOpenFollowUp,
    handleExtendTraineePlan,
    handleReEngageTrainee,
    handleAddGymClass,
    handleUpdateGymClass,
    handleDeleteGymClass,
    handleClassSessionComplete,
    handleSaveClassAttendance,
    handleSendPlan,
    handleUpdateNutrition,
    handleSendDietPlan,
    handleLogWeighIn,
    handleLogMeasurement,
    handleRenewSubscription,
    handleIssueInvoice,
    handleUpdateMedicalNotes,
    handleAddCoachNote,
    handleDeleteCoachNote,
    handleOpenAddExercise,
    handleOpenTemplateModal,
    handleSelectStarterTemplate,
    handleSelectRoutineBankPlan,
    handleUpdateExerciseField,
    handleRemoveExercise,
    handleAddWorkoutDay,
    handleRemoveWorkoutDay,
    handleApplyWorkoutPlanToTrainee,
    handleApplyDietPlanToTrainee,
    handleApplySupplementsToTrainee,
    handleSaveComprehensiveGoals,
    handleAddTrainee,
    toast,
  } = useCoachTrainees()

  if (!user?.admin && !isCoach && !ghostCoach) return null

  return (
    <div className="w-full max-w-6xl mx-auto px-2.5 py-3 sm:p-6 pb-24 space-y-3.5 sm:space-y-5 text-start font-sans select-text">
      {/* Top Header & Ghost Mode Navigation */}
      <CoachHeaderNav
        ghostCoach={ghostCoach}
        user={user}
        setShowCoachSwitchModal={setShowCoachSwitchModal}
        setShowChallengeModal={setShowChallengeModal}
        setShowProfileModal={setShowProfileModal}
        activeMainTab={activeMainTab}
        setActiveMainTab={setActiveMainTab}
        pendingRequestsCount={pendingRequestsCount}
        nav={nav}
        toast={toast}
      />

      {/* VIEW: Coach Student Requests Section */}
      {activeMainTab === 'requests' && (
        <CoachStudentRequestsSection
          coachId={ghostCoach?.id || user?.coachId || ''}
          coachName={ghostCoach?.name || user?.name || 'مربی بیوپاد'}
          onTraineeApproved={() => {
            loadApprovedTrainees()
            fetchPendingCount()
          }}
          toast={toast}
        />
      )}

      {/* VIEW 1: Integrated Dashboard (KPI Hub + Gym Classes + Trainees Directory) */}
      {activeMainTab === 'dashboard' && (
        <div className="space-y-6">
          <CoachKpiRibbon />

          <CoachActionCenterCard
            trainees={traineesList}
            onOpenDossier={handleOpenTraineeDossier}
            onOpenFollowUp={handleOpenFollowUp}
            onExtendPlan={handleExtendTraineePlan}
          />

          <GymClassesSection
            gymClasses={gymClasses}
            traineesList={traineesList}
            onAddClass={handleAddGymClass}
            onUpdateClass={handleUpdateGymClass}
            onDeleteClass={handleDeleteGymClass}
            onClassSessionComplete={handleClassSessionComplete}
            onSaveAttendance={handleSaveClassAttendance}
          />

          <TraineesDirectorySection
            filteredTrainees={filteredTrainees}
            traineesCount={filteredTrainees.length}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            tierFilter={tierFilter}
            setTierFilter={setTierFilter}
            churnRiskFilter={churnRiskFilter}
            setChurnRiskFilter={setChurnRiskFilter}
            traineeFilter={traineeFilter}
            setTraineeFilter={setTraineeFilter}
            onOpenIntakeModal={() => setIsIntakeModalOpen(true)}
            onReEngageTrainee={handleReEngageTrainee}
            onPunchTraineeSession={handlePunchTraineeSession}
            onOpenTraineeDossier={handleOpenTraineeDossier}
            onOpenFollowUp={handleOpenFollowUp}
          />
        </div>
      )}

      {/* VIEW 2: Trainee Dossier with Sub-features */}
      {activeMainTab === 'trainee_dossier' && (
        <CoachTraineeDossierView
          selectedTrainee={selectedTrainee}
          selectedTraineeId={selectedTraineeId}
          setSelectedTraineeId={setSelectedTraineeId}
          traineesList={traineesList}
          dossierSubTab={dossierSubTab}
          setDossierSubTab={setDossierSubTab}
          setIsExportModalOpen={setIsExportModalOpen}
          handlePunchTraineeSession={handlePunchTraineeSession}
          toast={toast}
          activeDayIdx={activeDayIdx}
          setActiveDayIdx={setActiveDayIdx}
          handleOpenTemplateModal={handleOpenTemplateModal}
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
      )}

      {/* VIEW 3: Coach Program Bank & Templates */}
      {activeMainTab === 'program_bank' && (
        <CoachProgramBankSection
          traineesList={traineesList}
          selectedTrainee={selectedTrainee}
          starterSplits={STARTER_SPLITS}
          onApplyWorkoutPlan={handleApplyWorkoutPlanToTrainee}
          onApplyDietPlan={handleApplyDietPlanToTrainee}
          onApplySupplements={handleApplySupplementsToTrainee}
          onOpenTraineeDossier={tId => {
            setSelectedTraineeId(tId)
            setActiveMainTab('trainee_dossier')
          }}
          toast={toast}
        />
      )}

      {/* Class Attendance Modal */}
      <ClassAttendanceModal
        isOpen={isAttendanceModalOpen}
        onClose={() => setIsAttendanceModalOpen(false)}
        selectedClass={selectedClassForAttendance}
        onClassSessionComplete={handleClassSessionComplete}
      />

      {/* Intake Modal */}
      <TraineeIntakeModal
        isOpen={isIntakeModalOpen}
        onClose={() => setIsIntakeModalOpen(false)}
        intakeForm={intakeForm}
        setIntakeForm={setIntakeForm}
        onAddTrainee={handleAddTrainee}
      />

      {/* Official Plan Export to PDF / Share Modal */}
      <PlanExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        mode="coach"
        selectedTrainee={selectedTrainee}
        routines={selectedTrainee?.planDays || []}
        nutrition={selectedTrainee?.nutrition}
        dietPlan={selectedTrainee?.dietPlan}
        coachName={ghostCoach?.name || user?.name || 'مربی ارشد شایان اصفهانی‌زاده'}
        gymName="باشگاه ورزشی بیوپاد (BioPod High-Performance)"
      />

      {/* Switch Coach Modal in Ghost Mode */}
      <GhostCoachSwitchModal
        isOpen={showCoachSwitchModal}
        onClose={() => setShowCoachSwitchModal(false)}
        ghostCoach={ghostCoach}
        setGhostCoachState={setGhostCoachState}
        availableCoaches={availableCoaches}
        toast={toast}
      />

      {/* Coach Profile, Packages & Pricing Settings Modal */}
      <CoachProfileSettingsModal
        coach={ghostCoach || availableCoaches.find(c => c.id === user?.coachId) || availableCoaches[0] || user}
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        onCoachUpdated={(updatedCoach) => {
          if (ghostCoach) {
            setGhostCoach(updatedCoach)
            setGhostCoachState(updatedCoach)
          }
          setAvailableCoaches(prev => prev.map(c => c.id === updatedCoach.id ? updatedCoach : c))
          toast('پروفایل و تعرفه‌های مربی به‌روزرسانی شد.')
        }}
        toast={toast}
      />

      {/* Coach Routine Bank & Templates Modal */}
      <CoachRoutineBankModal
        isOpen={isRoutineBankModalOpen}
        onClose={() => setIsRoutineBankModalOpen(false)}
        starterTemplates={STARTER_TEMPLATES}
        routineBankCatalog={getRoutineBankCatalog(selectedTrainee?.profile || {}, S)}
        onSelectStarterTemplate={handleSelectStarterTemplate}
        onSelectRoutineBankPlan={handleSelectRoutineBankPlan}
      />

      {/* Coach Challenge Creator Modal */}
      {showChallengeModal && (
        <CoachChallengeCreatorModal
          onClose={() => setShowChallengeModal(false)}
          onCreated={() => {
            setShowChallengeModal(false)
            toast('چالش اختصاصی مربی با موفقیت برای شاگردان ثبت شد.')
          }}
        />
      )}

      {/* Smart WhatsApp Follow-up Modal */}
      <QuickFollowUpModal
        isOpen={isFollowUpModalOpen}
        onClose={() => setIsFollowUpModalOpen(false)}
        trainee={followUpTrainee}
        initialContext={followUpContext}
        coachName={ghostCoach?.name || user?.name || 'مربی شما'}
      />
    </div>
  )
}
