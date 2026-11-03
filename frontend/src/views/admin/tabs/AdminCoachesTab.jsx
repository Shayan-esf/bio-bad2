import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUI } from '@store/ui/useUI.js'
import { AddEditCoachSheet } from './AddEditCoachSheet.jsx'
import CoachesListPanel from './CoachesListPanel.jsx'
import CoachPendingQueuePanel from './coaches/CoachPendingQueuePanel.jsx'
import CoachProfileRequestsPanel from './CoachProfileRequestsPanel.jsx'
import CoachStudentRequestsPanel from './CoachStudentRequestsPanel.jsx'
import CoachesSubTabs from './coaches/CoachesSubTabs.jsx'
import RejectReasonModal from './coaches/RejectReasonModal.jsx'
import { PROFILE_REJECT_REASONS, STUDENT_REJECT_REASONS } from './coaches/coach-reject-reasons.js'
import { useCoachProfileRequests } from './coaches/useCoachProfileRequests.js'
import { useCoachStudentRequests } from './coaches/useCoachStudentRequests.js'
import { useCoachesDirectory } from './coaches/useCoachesDirectory.js'
import { useGhostCoach } from './coaches/useGhostCoach.js'

export default function AdminCoachesTab() {
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)
  const nav = useNavigate()

  const { activeGhost, setActiveGhost, handleToggleGhostMode } = useGhostCoach({ nav, toast })

  // Sub-tabs: 'coaches' | 'requests'
  const [activeSubTab, setActiveSubTab] = useState('coaches')

  const {
    coaches, coachUsers, loading, search, setSearch, statusFilter, setStatusFilter,
    loadCoaches, filteredCoaches, toggleDedicatedSheet, toggleVerifyCoach, deleteCoach,
  } = useCoachesDirectory({ toast })

  const pendingCoachesCount = coaches.filter(
    c => c.status === 'pending' || c.hasPendingUpdate || c.showInDedicatedSheet === false
  ).length

  const {
    requests, loadingRequests, requestFilter, setRequestFilter, processingRequestId,
    rejectModalReq, setRejectModalReq, rejectReason, setRejectReason,
    loadRequests, handleRequestAction, filteredRequests, pendingRequestsCount,
  } = useCoachStudentRequests({ toast, loadCoaches })

  const {
    profileRequests, loadingProfileRequests, profileRequestFilter, setProfileRequestFilter,
    processingProfileReqId, rejectProfileModalReq, setRejectProfileModalReq, profileRejectNote, setProfileRejectNote,
    loadProfileRequests, handleProfileRequestAction, filteredProfileRequests, pendingProfileRequestsCount,
  } = useCoachProfileRequests({ toast, loadCoaches })

  useEffect(() => {
    loadCoaches()
    loadRequests()
    loadProfileRequests()
  }, [])

  // Open Add / Edit Modal
  const openCoachModal = (coach = null) => {
    openSheet(close => <AddEditCoachSheet coach={coach} close={close} onSaved={loadCoaches} />)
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
        />
      )}

      {/* Rejection Reason Modal */}
      {rejectModalReq && (
        <RejectReasonModal
          title="ثبت علت رد درخواست شاگرد"
          meta={<>کاربر: <strong style={{ color: 'var(--label)' }}>{rejectModalReq.userName}</strong> — مربی: <strong style={{ color: 'var(--label)' }}>{rejectModalReq.coachName}</strong></>}
          noteLabel="متن نهایی ارسال‌شده به شاگرد:"
          reasons={STUDENT_REJECT_REASONS}
          value={rejectReason}
          onChange={setRejectReason}
          confirmLabel="تایید رد درخواست"
          busy={processingRequestId === rejectModalReq.id}
          onCancel={() => setRejectModalReq(null)}
          onConfirm={() => handleRequestAction(rejectModalReq.id, 'reject', rejectReason)}
        />
      )}

      {/* Profile Update Rejection Reason Modal */}
      {rejectProfileModalReq && (
        <RejectReasonModal
          title="ثبت علت رد ویرایش پروفایل مربی"
          meta={<>مربی: <strong style={{ color: 'var(--label)' }}>{rejectProfileModalReq.coachName}</strong></>}
          noteLabel="متن نهایی ارسال‌شده به مربی:"
          reasons={PROFILE_REJECT_REASONS}
          value={profileRejectNote}
          onChange={setProfileRejectNote}
          confirmLabel="تایید رد درخواست ویرایش"
          busy={processingProfileReqId === rejectProfileModalReq.id}
          onCancel={() => setRejectProfileModalReq(null)}
          onConfirm={() => handleProfileRequestAction(rejectProfileModalReq.id, 'reject', profileRejectNote)}
        />
      )}
    </div>
  )
}
