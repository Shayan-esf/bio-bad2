import React from 'react'
import { getRoutineBankCatalog } from '@domains/workout/lib/trial-plan.js'
import { setGhostCoach } from '@domains/coaching/lib/trainer/trainer.js'
import { formatJalaliNumeric } from '@shared/lib/i18n/persian-date.js'
import { STARTER_TEMPLATES } from '@domains/coaching/lib/coach-trainees-data.js'

// Modals
import GhostCoachSwitchModal from '../components/GhostCoachSwitchModal.jsx'
import ClassAttendanceModal from '../components/ClassAttendanceModal.jsx'
import TraineeIntakeModal from '../components/TraineeIntakeModal.jsx'
import PlanExportModal from '@domains/plan/components/PlanExportModal.jsx'
import CoachProfileSettingsModal from '@domains/coaching/features/profile/CoachProfileSettingsModal.jsx'
import CoachRoutineBankModal from '@domains/coaching/features/workout-builder/CoachRoutineBankModal.jsx'
import CoachChallengeCreatorModal from '@domains/coaching/features/challenges/CoachChallengeCreatorModal.jsx'
import QuickFollowUpModal from '@domains/coaching/features/trainees-directory/components/QuickFollowUpModal.jsx'

export default function CoachTraineesModals({ ct }) {
  const {
    isAttendanceModalOpen,
    setIsAttendanceModalOpen,
    selectedClassForAttendance,
    handleClassSessionComplete,
    isIntakeModalOpen,
    setIsIntakeModalOpen,
    intakeForm,
    setIntakeForm,
    handleAddTrainee,
    isExportModalOpen,
    setIsExportModalOpen,
    selectedTrainee,
    ghostCoach,
    user,
    showCoachSwitchModal,
    setShowCoachSwitchModal,
    setGhostCoachState,
    availableCoaches,
    toast,
    activeCoach,
    showProfileModal,
    setShowProfileModal,
    setAvailableCoaches,
    isRoutineBankModalOpen,
    setIsRoutineBankModalOpen,
    S,
    handleSelectStarterTemplate,
    handleSelectRoutineBankPlan,
    handleSelectCoachBankRoutine,
    bankByKind,
    showChallengeModal,
    setShowChallengeModal,
    isFollowUpModalOpen,
    setIsFollowUpModalOpen,
    followUpTrainee,
    followUpContext,
    handleAddCoachNote,
  } = ct

  return (
    <>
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
        coach={activeCoach || ghostCoach || availableCoaches[0] || user}
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        onCoachUpdated={(updatedCoach) => {
          if (ghostCoach) {
            setGhostCoach(updatedCoach)
            setGhostCoachState(updatedCoach)
          }
          setAvailableCoaches(prev => {
            const exists = prev.some(c => c.id === updatedCoach.id)
            return exists ? prev.map(c => c.id === updatedCoach.id ? updatedCoach : c) : [updatedCoach, ...prev]
          })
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
        coachBankRoutines={bankByKind?.workout || []}
        onSelectStarterTemplate={handleSelectStarterTemplate}
        onSelectRoutineBankPlan={handleSelectRoutineBankPlan}
        onSelectCoachBankRoutine={handleSelectCoachBankRoutine}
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
        onSendInAppNote={(traineeId, text) =>
          handleAddCoachNote?.(
            { date: formatJalaliNumeric(new Date()), text, tag: 'follow_up' },
            traineeId
          )
        }
      />
    </>
  )
}