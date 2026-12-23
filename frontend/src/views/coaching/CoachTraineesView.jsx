import React, { Suspense, lazy, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { clearGhostCoach } from '@domains/coaching/lib/trainer/trainer.js'
import { isCoachPageAllowed, GYM_PAGE_ID } from '@domains/coaching/lib/coach-access.js'
import { summarizeCoachOverview } from '@domains/coaching/lib/trainer/coach-overview.js'

import CoachPanelShell from './coach-panel/CoachPanelShell.jsx'
import CoachStatusBanners from './coach-panel/CoachStatusBanners.jsx'
import CoachOverviewPage from './coach-panel/pages/CoachOverviewPage.jsx'
import CoachTraineesModals from './coach-trainees/CoachTraineesModals.jsx'

import { useCoachTrainees } from './hooks/useCoachTrainees.js'
import '@app/styles/coach-panel.css'
import '@app/styles/coach-bank.css'

// Lazy-load secondary coach panel pages so opening /coach/trainees only fetches the shell + overview.
const CoachStudentsPage = lazy(() => import('./coach-panel/pages/CoachStudentsPage.jsx'))
const CoachClassesPage = lazy(() => import('./coach-panel/pages/CoachClassesPage.jsx'))
const CoachRequestsPage = lazy(() => import('./coach-panel/pages/CoachRequestsPage.jsx'))
const CoachShopPage = lazy(() => import('./coach-panel/pages/CoachShopPage.jsx'))
const CoachWorkoutBankPage = lazy(() => import('./coach-panel/pages/CoachWorkoutBankPage.jsx'))
const CoachDietBankPage = lazy(() => import('./coach-panel/pages/CoachDietBankPage.jsx'))
const CoachSupplementBankPage = lazy(() => import('./coach-panel/pages/CoachSupplementBankPage.jsx'))
const CoachBundlesComparePage = lazy(() => import('./coach-panel/pages/CoachBundlesComparePage.jsx'))
const CoachChallengePackagesPage = lazy(() => import('./coach-panel/pages/CoachChallengePackagesPage.jsx'))
const CoachVideoStudioPage = lazy(() => import('./coach-panel/pages/CoachVideoStudioPage.jsx'))
const CoachSolarPage = lazy(() => import('./coach-panel/pages/CoachSolarPage.jsx'))
const CoachPackagesPage = lazy(() => import('./coach-panel/pages/CoachPackagesPage.jsx'))
const CoachTraineesDossierSection = lazy(() => import('./coach-trainees/CoachTraineesDossierSection.jsx'))

function CoachPageFallback() {
  return (
    <div className="flex items-center justify-center py-16 text-sm text-[var(--label-3)]" role="status" aria-busy="true">
      در حال بارگذاری...
    </div>
  )
}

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

  // Feature access: the ghost coach (admin impersonation) wins over the matched profile,
  // so an admin previewing a coach sees exactly what that coach is allowed to see.
  const gatingCoach = ghostCoach || activeCoach
  const pageAllowed = isCoachPageAllowed(gatingCoach, page)

  const handleSelectPage = p => {
    if (p === GYM_PAGE_ID) {
      nav('/gym-portal')
      return
    }
    openPage(p)
  }

  return (
    <CoachPanelShell
      page={page}
      onSelect={handleSelectPage}
      badges={badges}
      coach={activeCoach}
      ghostCoach={ghostCoach}
      profilePending={profilePending}
      subtitle={ghostCoach ? `گوست · ${ghostCoach.name}` : activeCoach?.name || 'پنل مربی'}
      onOpenProfile={() => setShowProfileModal(true)}
      onOpenChallenge={() => setShowChallengeModal(true)}
      onExit={handleExit}
    >
      {!pageAllowed ? (
        <div dir="rtl" className="flex flex-col items-center justify-center gap-2.5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Icon name="lock" size={22} />
          </div>
          <h3 className="text-[13px] font-black text-[var(--label)]">دسترسی به این بخش فعال نیست</h3>
          <p className="max-w-60 text-[11px] font-medium leading-relaxed text-[var(--label-3)]">
            این ویژگی برای حساب مربی شما توسط مدیریت بیوپاد فعال نشده است. برای دریافت دسترسی با پشتیبانی هماهنگ کنید.
          </p>
          <button
            type="button"
            onClick={() => openPage('overview')}
            className="mt-1 rounded-xl bg-[var(--surface-2)] px-4 py-2 text-[11px] font-black text-[var(--label)]"
          >
            بازگشت به داشبورد
          </button>
        </div>
      ) : (
        <>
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

      <Suspense fallback={<CoachPageFallback />}>
      {page === 'students' && <CoachStudentsPage ct={ct} />}
      {page === 'classes' && (
        <CoachClassesPage
          ct={ct}
          intent={classesIntent}
          onIntentConsumed={() => setClassesIntent(null)}
        />
      )}
      {page === 'requests' && <CoachRequestsPage ct={ct} />}
      {page === 'shop' && <CoachShopPage ct={ct} />}
      {page === 'workout_bank' && <CoachWorkoutBankPage ct={ct} />}
      {page === 'diet_bank' && <CoachDietBankPage ct={ct} />}
      {page === 'supplement_bank' && <CoachSupplementBankPage ct={ct} />}
      {page === 'bundles_compare' && <CoachBundlesComparePage ct={ct} />}
      {page === 'challenge_studio' && <CoachChallengePackagesPage ct={ct} />}
      {page === 'video_studio' && <CoachVideoStudioPage ct={ct} />}
      {page === 'dossier' && <CoachTraineesDossierSection ct={ct} />}
      {page === 'solar' && <CoachSolarPage ct={ct} />}
      {page === 'packages' && <CoachPackagesPage ct={ct} />}
      </Suspense>
        </>
      )}

      <CoachTraineesModals ct={ct} />
    </CoachPanelShell>
  )
}
