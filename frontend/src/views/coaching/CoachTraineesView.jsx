import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { clearGhostCoach } from '@domains/coaching/lib/trainer/trainer.js'
import { summarizeCoachOverview } from '@domains/coaching/lib/trainer/coach-overview.js'

import CoachPanelShell from './coach-panel/CoachPanelShell.jsx'
import CoachStatusBanners from './coach-panel/CoachStatusBanners.jsx'
import CoachOverviewPage from './coach-panel/pages/CoachOverviewPage.jsx'
import CoachStudentsPage from './coach-panel/pages/CoachStudentsPage.jsx'
import CoachClassesPage from './coach-panel/pages/CoachClassesPage.jsx'
import CoachRequestsPage from './coach-panel/pages/CoachRequestsPage.jsx'
import CoachWorkoutBankPage from './coach-panel/pages/CoachWorkoutBankPage.jsx'
import CoachDietBankPage from './coach-panel/pages/CoachDietBankPage.jsx'
import CoachSupplementBankPage from './coach-panel/pages/CoachSupplementBankPage.jsx'
import CoachBundlesComparePage from './coach-panel/pages/CoachBundlesComparePage.jsx'
import CoachChallengePackagesPage from './coach-panel/pages/CoachChallengePackagesPage.jsx'
import CoachVideoStudioPage from './coach-panel/pages/CoachVideoStudioPage.jsx'
import CoachTraineesDossierSection from './coach-trainees/CoachTraineesDossierSection.jsx'
import CoachTraineesModals from './coach-trainees/CoachTraineesModals.jsx'

import { useCoachTrainees } from './hooks/useCoachTrainees.js'
import '@app/styles/coach-panel.css'
import '@app/styles/coach-bank.css'

export default function CoachTraineesView() {
  const nav = useNavigate()
  const ct = useCoachTrainees()
  const {
    user,
    isCoach,
    activeCoach,
    ghostCoach,
    page,
    openPage,
    pendingRequestsCount,
    traineesList,
    gymClasses,
    selectedTrainee,
    setShowCoachSwitchModal,
    setShowProfileModal,
    setShowChallengeModal,
    setIsIntakeModalOpen,
    setSearchQuery,
    setTierFilter,
    setChurnRiskFilter,
    setTraineeFilter,
    handleOpenTraineeDossier,
    handleOpenFollowUp,
    handleExtendTraineePlan,
    toast,
  } = ct

  const { counts } = useMemo(
    () => summarizeCoachOverview({ trainees: traineesList, classes: gymClasses, pendingRequestsCount }),
    [traineesList, gymClasses, pendingRequestsCount]
  )

  const [classesIntent, setClassesIntent] = useState(null)

  const openClassesWithIntent = intent => {
    setClassesIntent({ ...intent, token: Date.now() })
    openPage('classes')
  }

  if (!user?.admin && !isCoach && !ghostCoach) return null

  const profilePending =
    !ghostCoach &&
    (activeCoach?.status === 'pending' ||
      activeCoach?.showInDedicatedSheet === false ||
      activeCoach?.isNewDraft)

  const expiringClasses = gymClasses.filter(
    cls => (Number(cls.totalPlannedSessions) || 0) - (Number(cls.completedSessions) || 0) <= 2
  ).length

  const badges = {
    students: counts.urgent,
    classes: expiringClasses,
    requests: pendingRequestsCount,
    dossier: page === 'dossier' ? selectedTrainee?.name || '' : '',
  }

  const goStudents = filters => {
    setSearchQuery('')
    setTierFilter('all')
    setChurnRiskFilter('all')
    setTraineeFilter('all')
    if (filters.traineeFilter) setTraineeFilter(filters.traineeFilter)
    if (filters.churnRiskFilter) setChurnRiskFilter(filters.churnRiskFilter)
    openPage('students')
  }

  const handleExit = () => {
    if (ghostCoach) {
      clearGhostCoach()
      nav('/admin?tab=coaches')
      return
    }
    nav('/home')
  }

  return (
    <CoachPanelShell
      page={page}
      onSelect={openPage}
      badges={badges}
      coach={activeCoach}
      ghostCoach={ghostCoach}
      profilePending={profilePending}
      subtitle={ghostCoach ? `گوست · ${ghostCoach.name}` : activeCoach?.name || 'پنل مربی'}
      onOpenProfile={() => setShowProfileModal(true)}
      onOpenChallenge={() => setShowChallengeModal(true)}
      onExit={handleExit}
    >
      {page === 'overview' && (
        <div className="flex flex-col gap-3.5">
          <CoachStatusBanners
            activeCoach={activeCoach}
            ghostCoach={ghostCoach}
            user={user}
            onOpenProfile={() => setShowProfileModal(true)}
            onOpenCoachSwitch={() => setShowCoachSwitchModal(true)}
            onExitGhost={() => {
              clearGhostCoach()
              toast('از حالت گوست خارج شدید.')
              nav('/admin?tab=coaches')
            }}
          />

          <CoachOverviewPage
            trainees={traineesList}
            classes={gymClasses}
            pendingRequestsCount={pendingRequestsCount}
            onNavigate={openPage}
            onOpenDossier={handleOpenTraineeDossier}
            onOpenFollowUp={handleOpenFollowUp}
            onExtendPlan={handleExtendTraineePlan}
            onAddTrainee={() => setIsIntakeModalOpen(true)}
            onOpenCheckins={() => goStudents({ traineeFilter: 'pending_checkin' })}
            onOpenAtRisk={() => goStudents({ churnRiskFilter: 'critical' })}
            onOpenSchedule={() => openClassesWithIntent({ view: 'schedule' })}
            onAddClass={() => openClassesWithIntent({ view: 'schedule', add: true })}
            onManageClass={cls => openClassesWithIntent({ classId: cls.id })}
          />
        </div>
      )}

      {page === 'students' && <CoachStudentsPage ct={ct} />}
      {page === 'classes' && (
        <CoachClassesPage
          ct={ct}
          intent={classesIntent}
          onIntentConsumed={() => setClassesIntent(null)}
        />
      )}
      {page === 'requests' && <CoachRequestsPage ct={ct} />}
      {page === 'workout_bank' && <CoachWorkoutBankPage ct={ct} />}
      {page === 'diet_bank' && <CoachDietBankPage ct={ct} />}
      {page === 'supplement_bank' && <CoachSupplementBankPage ct={ct} />}
      {page === 'bundles_compare' && <CoachBundlesComparePage ct={ct} />}
      {page === 'challenge_studio' && <CoachChallengePackagesPage ct={ct} />}
      {page === 'video_studio' && <CoachVideoStudioPage ct={ct} />}
      {page === 'dossier' && <CoachTraineesDossierSection ct={ct} />}

      <CoachTraineesModals ct={ct} />
    </CoachPanelShell>
  )
}
