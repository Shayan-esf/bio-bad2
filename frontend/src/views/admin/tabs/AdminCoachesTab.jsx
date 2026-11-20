import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUI } from '@store/ui/useUI.js'
import CoachProfileEditorPage from './coach-editor/CoachProfileEditorPage.jsx'
import CoachesListPanel from './CoachesListPanel.jsx'
import CoachPendingQueuePanel from './coaches/CoachPendingQueuePanel.jsx'
import CoachProfileRequestsPanel from './CoachProfileRequestsPanel.jsx'
import CoachStudentRequestsPanel from './CoachStudentRequestsPanel.jsx'
import CoachesSubTabs from './coaches/CoachesSubTabs.jsx'
import CoachAccessPanel from './coaches/CoachAccessPanel.jsx'
import AdminCoachPackagesTab from './coaches/AdminCoachPackagesTab.jsx'
import CoachSubscriptionModal from './coaches/CoachSubscriptionModal.jsx'
import { openRejectReason } from './coaches/RejectReasonModal.jsx'
import { PROFILE_REJECT_REASONS, STUDENT_REJECT_REASONS } from './coaches/coach-reject-reasons.js'
import { useCoachProfileRequests } from './coaches/useCoachProfileRequests.js'
import { useCoachStudentRequests } from './coaches/useCoachStudentRequests.js'
import { useCoachesDirectory } from './coaches/useCoachesDirectory.js'
import { useGhostCoach } from './coaches/useGhostCoach.js'

export default function AdminCoachesTab() {
  const toast = useUI(s => s.toast)
  const nav = useNavigate()

  const { activeGhost, setActiveGhost, handleToggleGhostMode } = useGhostCoach({ nav, toast })

  // Sub-tabs: 'coaches' | 'requests'
  const [activeSubTab, setActiveSubTab] = useState('coaches')
  // Full-page coach editor: undefined = closed, null = new coach, object = editing
  const [editorCoach, setEditorCoach] = useState(undefined)
  // Coach subscription modal: null = closed, coach object = open
  const [subscriptionCoach, setSubscriptionCoach] = useState(null)

  const {
    coaches, coachUsers, loading, search, setSearch, statusFilter, setStatusFilter,
    loadCoaches, filteredCoaches, toggleDedicatedSheet, toggleSolar, toggleVerifyCoach, deleteCoach,
    setCoachFeature, applyFeaturesToCoaches,
  } = useCoachesDirectory({ toast })

  const pendingCoachesCount = coaches.filter(
    c => c.status === 'pending' || c.hasPendingUpdate || c.showInDedicatedSheet === false
  ).length

  const {
    requests, loadingRequests, requestFilter, setRequestFilter, processingRequestId,
    loadRequests, handleRequestAction, filteredRequests, pendingRequestsCount,
  } = useCoachStudentRequests({ toast, loadCoaches })

  const {
    profileRequests, loadingProfileRequests, profileRequestFilter, setProfileRequestFilter,
    processingProfileReqId,
    loadProfileRequests, handleProfileRequestAction, filteredProfileRequests, pendingProfileRequestsCount,
  } = useCoachProfileRequests({ toast, loadCoaches })

  useEffect(() => {
    loadCoaches()
    loadRequests()
    loadProfileRequests()
  }, [])

  // Open the full-page Add / Edit profile editor
  const openCoachModal = (coach = null) => {
    setEditorCoach(coach)
  }

  // Each queue's reject dialog. The sheet holds the typed reason and closes only once the
  // request went through, so a failed send leaves what the operator wrote on screen.
  const openStudentRejectModal = (req, defaultNote) => openRejectReason({
    title: 'ثبت علت رد درخواست شاگرد',
    meta: <>کاربر: <strong style={{ color: 'var(--label)' }}>{req.userName}</strong> — مربی: <strong style={{ color: 'var(--label)' }}>{req.coachName}</strong></>,
    noteLabel: 'متن نهایی ارسال‌شده به شاگرد:',
    reasons: STUDENT_REJECT_REASONS,
    initialNote: defaultNote,
    confirmLabel: 'تایید رد درخواست',
    submit: note => handleRequestAction(req.id, 'reject', note),
  })

  const openProfileRejectModal = (req, defaultNote) => openRejectReason({
    title: 'ثبت علت رد ویرایش پروفایل مربی',
    meta: <>مربی: <strong style={{ color: 'var(--label)' }}>{req.coachName}</strong></>,
    noteLabel: 'متن نهایی ارسال‌شده به مربی:',
    reasons: PROFILE_REJECT_REASONS,
    initialNote: defaultNote,
    confirmLabel: 'تایید رد درخواست ویرایش',
    submit: note => handleProfileRequestAction(req.id, 'reject', note),
  })

  if (editorCoach !== undefined) {
    return (
      <CoachProfileEditorPage
        coach={editorCoach}
        onClose={() => setEditorCoach(undefined)}
        onSaved={loadCoaches}
      />
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 1. Sub-Tab Switcher */}
      <CoachesSubTabs
        activeSubTab={activeSubTab}
        onSelect={setActiveSubTab}
        coachCount={coaches.length}
        pendingCoachesCount={pendingCoachesCount}
        pendingProfileRequestsCount={pendingProfileRequestsCount}
        pendingRequestsCount={pendingRequestsCount}
      />

      {/* 2. Sub-Tab 1: Coaches List */}
      {activeSubTab === 'coaches' && (
        <CoachesListPanel
          activeGhost={activeGhost}
          setActiveGhost={setActiveGhost}
          coaches={coaches}
          filteredCoaches={filteredCoaches}
          loading={loading}
          search={search}
          setSearch={setSearch}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          handleToggleGhostMode={handleToggleGhostMode}
          toggleDedicatedSheet={toggleDedicatedSheet}
          toggleSolar={toggleSolar}
          onOpenSubscriptionModal={setSubscriptionCoach}
          toggleVerifyCoach={toggleVerifyCoach}
          deleteCoach={deleteCoach}
          openCoachModal={openCoachModal}
          setActiveSubTab={setActiveSubTab}
        />
      )}

      {/* Sub-Tab 2: Pending Queue & Coach Roles */}
      {activeSubTab === 'pending' && (
        <CoachPendingQueuePanel
          coaches={coaches}
          coachUsers={coachUsers}
          loadCoaches={loadCoaches}
          openCoachModal={openCoachModal}
          toggleDedicatedSheet={toggleDedicatedSheet}
          handleToggleGhostMode={handleToggleGhostMode}
          toast={toast}
        />
      )}

      {/* 2. Sub-Tab: Coach Profile Update Requests (Review & Approval Flow) */}
      {activeSubTab === 'profile-updates' && (
        <CoachProfileRequestsPanel
          profileRequests={profileRequests}
          filteredProfileRequests={filteredProfileRequests}
          loadingProfileRequests={loadingProfileRequests}
          profileRequestFilter={profileRequestFilter}
          setProfileRequestFilter={setProfileRequestFilter}
          processingProfileReqId={processingProfileReqId}
          handleProfileRequestAction={handleProfileRequestAction}
          openRejectModal={openProfileRejectModal}
        />
      )}
      {/* 3. Sub-Tab 2: Student Requests (Requests & Approvals) */}
      {activeSubTab === 'requests' && (
        <CoachStudentRequestsPanel
          requests={requests}
          filteredRequests={filteredRequests}
          loadingRequests={loadingRequests}
          requestFilter={requestFilter}
          setRequestFilter={setRequestFilter}
          processingRequestId={processingRequestId}
          handleRequestAction={handleRequestAction}
          openRejectModal={openStudentRejectModal}
        />
      )}

      {/* 4. Sub-Tab: per-coach / per-group feature access */}
      {activeSubTab === 'access' && (
        <CoachAccessPanel
          coaches={coaches}
          loading={loading}
          setCoachFeature={setCoachFeature}
          applyFeaturesToCoaches={applyFeaturesToCoaches}
        />
      )}

      {/* 5. Sub-Tab: package & pricing config */}
      {activeSubTab === 'packages' && (
        <AdminCoachPackagesTab
          coaches={coaches}
          toast={toast}
          onRefresh={loadCoaches}
        />
      )}

      {/* 6. Coach Subscription Modal */}
      {subscriptionCoach && (
        <CoachSubscriptionModal
          coach={subscriptionCoach}
          onClose={() => setSubscriptionCoach(null)}
          onChanged={() => {
            loadCoaches()
          }}
          onUpdated={() => {
            loadCoaches()
          }}
        />
      )}
    </div>
  )
}
