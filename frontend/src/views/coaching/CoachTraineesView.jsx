import React from 'react'
import { useNavigate } from 'react-router-dom'
import { STARTER_SPLITS } from '@domains/coaching/features/program-bank/data/starter-splits.js'

// Subcomponents & Features
import CoachHeaderNav from './components/CoachHeaderNav.jsx'
import CoachStudentRequestsSection from '@domains/coaching/features/requests/CoachStudentRequestsSection.jsx'
import CoachProgramBankSection from '@domains/coaching/features/program-bank/CoachProgramBankSection.jsx'
import CoachTraineesDashboardView from './coach-trainees/CoachTraineesDashboardView.jsx'
import CoachTraineesDossierSection from './coach-trainees/CoachTraineesDossierSection.jsx'

// Modals
import CoachTraineesModals from './coach-trainees/CoachTraineesModals.jsx'

import { useCoachTrainees } from './hooks/useCoachTrainees.js'

export default function CoachTraineesView() {
  const nav = useNavigate()
  const ct = useCoachTrainees()
  const {
    user,
    isCoach,
    activeCoach,
    ghostCoach,
    setShowCoachSwitchModal,
    setShowProfileModal,
    setShowChallengeModal,
    pendingRequestsCount,
    loadApprovedTrainees,
    fetchPendingCount,
    activeMainTab,
    setActiveMainTab,
    selectedTrainee,
    setSelectedTraineeId,
    traineesList,
    handleApplyWorkoutPlanToTrainee,
    handleApplyDietPlanToTrainee,
    handleApplySupplementsToTrainee,
    toast,
  } = ct

  if (!user?.admin && !isCoach && !ghostCoach) return null

  return (
    <div className="w-full max-w-6xl mx-auto px-2.5 py-3 sm:p-6 pb-24 space-y-3.5 sm:space-y-5 text-start font-sans select-text">
      {/* Top Header & Ghost Mode Navigation */}
      <CoachHeaderNav
        ghostCoach={ghostCoach}
        activeCoach={activeCoach}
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
      {activeMainTab === 'dashboard' && <CoachTraineesDashboardView ct={ct} />}

      {/* VIEW 2: Trainee Dossier with Sub-features */}
      {activeMainTab === 'trainee_dossier' && <CoachTraineesDossierSection ct={ct} />}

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

      <CoachTraineesModals ct={ct} />
    </div>
  )
}