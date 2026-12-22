import { useState, useEffect, useMemo, useCallback } from 'react'

import { useTraineeActionHandlers } from './trainee-actions.js'

import { usePlanCompositionHandlers } from './plan-actions.js'

import { useCoachBank } from './useCoachBank.js'

import { useNavigate } from 'react-router-dom'

import { useStore } from '@store/core/useStore.js'

import { useUI } from '@store/ui/useUI.js'

import { api } from '@shared/api/api.js'

import { DEFAULT_AVATAR_ID, profileOf } from '@shared/lib/profile/profile-model.js'
import { ensureTrainerState, getGhostCoach, isCoachUser } from '@domains/coaching/lib/trainer/trainer.js'

import { DEFAULT_COACHES } from '@domains/coaching/components/CoachBrowsePanel.jsx'

import { EMPTY_LOGS, EMPTY_SUB, INITIAL_CLASSES, INITIAL_TRAINEES } from '@domains/coaching/lib/coach-trainees-data.js'

import { filterTrainees, mergeServerTrainee } from '@domains/coaching/lib/coach-trainees-model.js'

import { DEFAULT_COACH_PACKAGE_CONFIG, getFreeTraineeCap } from '@domains/coaching/lib/coach-packages.js'

import { useCoachPanelNav } from '../coach-panel/useCoachPanelNav.js'

import { DEFAULT_DOSSIER_SUB, resolveDossierTab } from '../components/dossier/dossier-tabs.js'

export function useCoachTrainees() {
  const toast = useUI(s => s.toast)
  const nav = useNavigate()

  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const isCoach = isCoachUser(user, S)

  // Ghost Mode state & listener
  const [ghostCoach, setGhostCoachState] = useState(() => getGhostCoach())
  const [availableCoaches, setAvailableCoaches] = useState(DEFAULT_COACHES)
  const [showCoachSwitchModal, setShowCoachSwitchModal] = useState(false)
  const [showProfileModal, setShowProfileModal] = useState(false)
  const [showChallengeModal, setShowChallengeModal] = useState(false)
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0)

  useEffect(() => {
    const handleGhost = () => setGhostCoachState(getGhostCoach())
    window.addEventListener('ghost-coach-change', handleGhost)
    return () => window.removeEventListener('ghost-coach-change', handleGhost)
  }, [])

  // Guard access: strictly for admin, actual coach user, or active ghost mode
  useEffect(() => {
    if (!user?.admin && !isCoach && !ghostCoach) {
      nav('/home', { replace: true })
    }
  }, [user, isCoach, ghostCoach, nav])

  // Fetch coach list for ghost switcher and active coach resolution
  useEffect(() => {
    if (!user?.admin && !isCoach) return
    let active = true
    const fetchUrl = user?.admin ? '/api/admin/coaches' : '/api/coaches?mine=1'
    api(fetchUrl)
      .then(res => {
        if (active && Array.isArray(res?.coaches)) {
          setAvailableCoaches(res.coaches)
        }
      })
      .catch(() => {})
    return () => { active = false }
  }, [user?.admin, user?.id, user?.coachId, isCoach, ghostCoach])

  // Resolve current active coach profile
  const activeCoach = useMemo(() => {
    if (ghostCoach) return ghostCoach
    const profile = profileOf(S, user)
    const found = availableCoaches.find(c =>
      (user?.coachId && c.id === user.coachId) ||
      (user?.id && c.userId === user.id) ||
      (user?.phone && c.phone === user.phone)
    )
    const photoUrl =
      profile.photoUrl ||
      user?.photoUrl ||
      (typeof user?.avatar === 'string' && (user.avatar.startsWith('data:') || user.avatar.includes('/')) ? user.avatar : '') ||
      found?.photoUrl ||
      ''
    const avatarId =
      profile.avatarId ||
      user?.avatarId ||
      found?.avatarId ||
      DEFAULT_AVATAR_ID
    const name = found?.name || profile.fullName || user?.name || 'مربی'

    if (found) {
      return {
        ...found,
        name,
        photoUrl,
        avatarId,
      }
    }
    if (user?.id) {
      return {
        id: user.coachId || `c_${user.id}`,
        userId: user.id,
        name,
        phone: profile.phone || user.phone || '',
        email: profile.email || user.email || '',
        photoUrl,
        avatarId,
        specialty: profile.specialty || 'مربی بدنسازی و فیتنس',
        status: 'pending',
        showInDedicatedSheet: false,
        isNewDraft: true,
      }
    }
    const fallback = availableCoaches[0] || null
    if (fallback) {
      return {
        ...fallback,
        photoUrl: profile.photoUrl || fallback.photoUrl,
        avatarId: profile.avatarId || fallback.avatarId,
      }
    }
    return null
  }, [ghostCoach, availableCoaches, user, S])

  const coachBankApi = useCoachBank({ coachId: activeCoach?.id || null })

  // Fetch pending student requests count
  const fetchPendingCount = () => {
    const coachId = ghostCoach?.id || user?.coachId || ''
    api(`/api/coach/requests?coachId=${encodeURIComponent(coachId)}`)
      .then(res => {
        if (Array.isArray(res?.requests)) {
          const count = res.requests.filter(r => r.status === 'pending').length
          setPendingRequestsCount(count)
        }
      })
      .catch(() => {})
  }

  useEffect(() => {
    fetchPendingCount()
  }, [ghostCoach, user])

  // Reload approved trainees from server
  const loadApprovedTrainees = () => {
    const coachId = ghostCoach?.id || user?.coachId || ''
    api(`/api/coach/my-trainees?coachId=${encodeURIComponent(coachId)}`)
      .then(res => {
        if (Array.isArray(res?.trainees) && res.trainees.length > 0) {
          setTraineesList(prev => {
            const map = new Map(prev.map(t => [t.id, t]))
            res.trainees.forEach(serverT => {
              map.set(serverT.id, mergeServerTrainee(map.get(serverT.id), serverT))
            })
            return Array.from(map.values())
          })
        }
      })
      .catch(() => {})
  }

  useEffect(() => {
    loadApprovedTrainees()
  }, [ghostCoach, user])

  // Subscription for the active coach: the tier decides whether the free trainee cap applies.
  const [packageSub, setPackageSub] = useState(null)
  useEffect(() => {
    const coachId = ghostCoach?.id || user?.coachId || ''
    api(`/api/coach/my-subscription${coachId ? `?coachId=${encodeURIComponent(coachId)}` : ''}`)
      .then(res => { if (res?.ok) setPackageSub(res) })
      .catch(() => {})
  }, [ghostCoach, user])

  const isPro = Boolean(
    packageSub?.subscription?.tier === 'pro' &&
    (!packageSub.subscription.expiresAt || new Date(packageSub.subscription.expiresAt).getTime() > Date.now())
  )
  const freeTraineeCap = getFreeTraineeCap(packageSub?.config || DEFAULT_COACH_PACKAGE_CONFIG)

  const bodyweightLogs = S?.bodyweight || EMPTY_LOGS
  const measurementsLogs = S?.measurements || EMPTY_LOGS
  const subscriptionState = S?.subscription || EMPTY_SUB

  // Navigation lives in the URL (?tab=&trainee=&sub=) so back/forward and deep links work.
  const { page, traineeId, sub, navigate: navigatePanel } = useCoachPanelNav()

  const activeMainTab =
    page === 'dossier' ? 'trainee_dossier' : page === 'overview' ? 'dashboard' : page

  const setActiveMainTab = useCallback(
    next => {
      navigatePanel(next === 'trainee_dossier' ? 'dossier' : next === 'dashboard' ? 'overview' : next)
    },
    [navigatePanel]
  )

  const [traineesList, setTraineesList] = useState(INITIAL_TRAINEES)

  const selectedTraineeId = traineeId || traineesList[0]?.id || INITIAL_TRAINEES[0].id

  const setSelectedTraineeId = useCallback(
    nextId => navigatePanel(page, { trainee: nextId }),
    [navigatePanel, page]
  )

  const dossierSubTab = resolveDossierTab(sub).id

  const setDossierSubTab = useCallback(
    next => navigatePanel(page, { sub: next }),
    [navigatePanel, page]
  )

  const openDossier = useCallback(
    (id, nextSub = DEFAULT_DOSSIER_SUB) => navigatePanel('dossier', { trainee: id, sub: nextSub }),
    [navigatePanel]
  )

  const [gymClasses, setGymClasses] = useState(() => {
    const storeClasses = useStore.getState().S?.trainer?.classes
    if (storeClasses && Array.isArray(storeClasses) && storeClasses.length > 0) {
      return storeClasses
    }
    useStore.getState().update(draft => {
      ensureTrainerState(draft)
      if (!draft.trainer.classes || draft.trainer.classes.length === 0) {
        draft.trainer.classes = INITIAL_CLASSES
      }
    })
    return INITIAL_CLASSES
  })

  // Filters & search
  const [searchQuery, setSearchQuery] = useState('')
  const [tierFilter, setTierFilter] = useState('all')
  const [churnRiskFilter, setChurnRiskFilter] = useState('all')
  const [traineeFilter, setTraineeFilter] = useState('all')

  // Builder active day & unsaved workout plan drafts
  const [activeDayIdx, setActiveDayIdx] = useState(0)
  const [unsavedPlanTraineeIds, setUnsavedPlanTraineeIds] = useState(() => new Set())

  const markPlanDraft = useCallback(id => {
    if (!id) return
    setUnsavedPlanTraineeIds(prev => {
      if (prev.has(id)) return prev
      const next = new Set(prev)
      next.add(id)
      return next
    })
  }, [])

  const clearPlanDraft = useCallback(id => {
    if (!id) return
    setUnsavedPlanTraineeIds(prev => {
      if (!prev.has(id)) return prev
      const next = new Set(prev)
      next.delete(id)
      return next
    })
  }, [])

  // Photos comparator state
  const [selectedPoseAngle, setSelectedPoseAngle] = useState('front')
  const [compareBeforePhotoId, setCompareBeforePhotoId] = useState('ph_1')
  const [compareAfterPhotoId, setCompareAfterPhotoId] = useState('ph_2')
  const [compareSliderPct, setCompareSliderPct] = useState(50)

  // Modals state
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false)
  const [selectedClassForAttendance, setSelectedClassForAttendance] = useState(null)
  const [isIntakeModalOpen, setIsIntakeModalOpen] = useState(false)
  const [isExportModalOpen, setIsExportModalOpen] = useState(false)
  const [isRoutineBankModalOpen, setIsRoutineBankModalOpen] = useState(false)
  const [isFollowUpModalOpen, setIsFollowUpModalOpen] = useState(false)
  const [followUpTrainee, setFollowUpTrainee] = useState(null)
  const [followUpContext, setFollowUpContext] = useState('at_risk')
  const [intakeForm, setIntakeForm] = useState({
    name: '',
    age: '',
    phone: '',
    goal: '',
    tier: 'private',
    packageSessions: 12,
  })

  const selectedTrainee = traineesList.find(t => t.id === selectedTraineeId) || traineesList[0]

  // Filter trainees
  const filteredTrainees = filterTrainees(traineesList, { searchQuery, tierFilter, churnRiskFilter, traineeFilter })

  // Handlers
  const handlerScope = {
    activeDayIdx,
    clearPlanDraft,
    ghostCoach,
    markPlanDraft,
    saveCoachBankItem: coachBankApi.saveCoachBankItem,
    selectedTrainee,
    setActiveDayIdx,
    setActiveMainTab,
    setDossierSubTab,
    openDossier,
    setFollowUpContext,
    setFollowUpTrainee,
    setGymClasses,
    setIsFollowUpModalOpen,
    setIsRoutineBankModalOpen,
    setSelectedTraineeId,
    setTraineesList,
    toast,
    user,
    isPro,
    freeTraineeCap,
    traineesList,
  }

  const {
    handleAddCoachNote,
    handleAddGymClass,
    handleBulkExtendPlans,
    handleBulkSendCheckinReminder,
    handleCheckinReviewed,
    handleClassSessionComplete,
    handleDeleteCoachNote,
    handleDeleteGymClass,
    handleExtendTraineePlan,
    handleIssueInvoice,
    handleLogMeasurement,
    handleLogWeighIn,
    handleOpenFollowUp,
    handleOpenTraineeDossier,
    handlePunchTraineeSession,
    handleRenewSubscription,
    handleSaveClassAttendance,
    handleSendDietPlan,
    handleSendPlan,
    handleUpdateGymClass,
    handleUpdateMedicalNotes,
    handleUpdateNutrition,
  } = useTraineeActionHandlers(handlerScope)
  const {
    handleAddTrainee,
    handleAddWorkoutDay,
    handleApplyDietPlanToTrainee,
    handleApplySupplementsToTrainee,
    handleApplyWorkoutPlanToTrainee,
    handleBulkApplyWorkoutTemplate,
    handleCopyPlanToTrainees,
    handleDuplicateWorkoutDay,
    handleOpenAddExercise,
    handleOpenTemplateModal,
    handleRemoveExercise,
    handleRemoveWorkoutDay,
    handleSaveComprehensiveGoals,
    handleSaveTemplateToBank,
    handleSelectCoachBankRoutine,
    handleSelectRoutineBankPlan,
    handleSelectStarterTemplate,
    handleUpdateExerciseField,
    handleUpdatePlanField,
  } = usePlanCompositionHandlers(handlerScope)

  const isSelectedPlanUnsaved = Boolean(selectedTrainee?.id && unsavedPlanTraineeIds.has(selectedTrainee.id))

  return {
    S,
    user,
    isCoach,
    isPro,
    freeTraineeCap,
    activeCoach,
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
    page,
    openPage: navigatePanel,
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
    ...coachBankApi,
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
    handleSaveTemplateToBank,
    handleSelectStarterTemplate,
    handleSelectRoutineBankPlan,
    handleSelectCoachBankRoutine,
    handleUpdateExerciseField,
    handleUpdatePlanField,
    handleRemoveExercise,
    handleAddWorkoutDay,
    handleDuplicateWorkoutDay,
    handleCopyPlanToTrainees,
    handleRemoveWorkoutDay,
    handleApplyWorkoutPlanToTrainee,
    handleBulkApplyWorkoutTemplate,
    handleBulkExtendPlans,
    handleBulkSendCheckinReminder,
    handleCheckinReviewed,
    isSelectedPlanUnsaved,
    handleApplyDietPlanToTrainee,
    handleApplySupplementsToTrainee,
    handleSaveComprehensiveGoals,
    handleAddTrainee,
    toast,
  }
}
