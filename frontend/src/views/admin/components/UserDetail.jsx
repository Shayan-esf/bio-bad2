import AdminBadgeModal from './AdminBadgeModal.jsx'
import React from 'react'
import { useUserDetail } from './user-detail/useUserDetail.jsx'
import UserDetailSummary from './user-detail/UserDetailSummary.jsx'
import SubscriptionSection from './user-detail/SubscriptionSection.jsx'
import PasswordSection from './user-detail/PasswordSection.jsx'
import BadgeSection from './user-detail/BadgeSection.jsx'
import GhostModeSection from './user-detail/GhostModeSection.jsx'
import RoleToggleSection from './user-detail/RoleToggleSection.jsx'
import BanSection from './user-detail/BanSection.jsx'
import DangerActionsSection from './user-detail/DangerActionsSection.jsx'
import WorkoutHistorySection from './user-detail/WorkoutHistorySection.jsx'

export function UserDetail({ id, onChanged, close }) {
  const {
    d,
    u,
    sub,
    workouts,
    tier,
    setTier,
    role,
    setRole,
    durationDays,
    setDurationDays,
    newPassword,
    setNewPassword,
    savingSub,
    savingPw,
    ghosting,
    ghostReason,
    setGhostReasonState,
    showGhostSheet,
    setShowGhostSheet,
    showBadgeModal,
    setShowBadgeModal,
    showBanSection,
    setShowBanSection,
    banReasonInput,
    setBanReasonInput,
    savingBan,
    canManageAdmins,
    canDelete,
    pwInstance,
    exportUser,
    doDelete,
    setDisabled,
    handleToggleAdmin,
    handleSaveSubscription,
    handleSetDirectPassword,
    handleStartGhostMode,
    handleSaveBadge,
    handleRemoveBadge,
    resetPassword,
  } = useUserDetail({ id, onChanged, close })

  if (!d) return <div className="muted small">Loading…</div>

  return (
    <>
      <UserDetailSummary u={u} sub={sub} d={d} workouts={workouts} />

      {/* Subscription & Role Management */}
      <SubscriptionSection
        u={u}
        sub={sub}
        tier={tier}
        setTier={setTier}
        role={role}
        setRole={setRole}
        durationDays={durationDays}
        setDurationDays={setDurationDays}
        savingSub={savingSub}
        handleSaveSubscription={handleSaveSubscription}
      />

      {/* Direct Password Set */}
      <PasswordSection
        newPassword={newPassword}
        setNewPassword={setNewPassword}
        savingPw={savingPw}
        handleSetDirectPassword={handleSetDirectPassword}
      />

      {/* Exclusive Badge Management Section */}
      <BadgeSection u={u} setShowBadgeModal={setShowBadgeModal} />

      {/* Ghost Mode Impersonation Section */}
      <GhostModeSection
        showGhostSheet={showGhostSheet}
        setShowGhostSheet={setShowGhostSheet}
        ghostReason={ghostReason}
        setGhostReasonState={setGhostReasonState}
        ghosting={ghosting}
        handleStartGhostMode={handleStartGhostMode}
      />

      {/* Role Toggle - Super Admin only */}
      {canManageAdmins && (
        <RoleToggleSection u={u} handleToggleAdmin={handleToggleAdmin} />
      )}

      {!u.admin && (
        <>
          <BanSection
            u={u}
            showBanSection={showBanSection}
            setShowBanSection={setShowBanSection}
            banReasonInput={banReasonInput}
            setBanReasonInput={setBanReasonInput}
            savingBan={savingBan}
            setDisabled={setDisabled}
          />

          <DangerActionsSection
            canDelete={canDelete}
            u={u}
            doDelete={doDelete}
            exportUser={exportUser}
            pwInstance={pwInstance}
            resetPassword={resetPassword}
          />
        </>
      )}

      <WorkoutHistorySection workouts={workouts} d={d} />

      {showBadgeModal && (
        <AdminBadgeModal
          user={u}
          currentBadge={u.badge}
          onSave={handleSaveBadge}
          onRemove={handleRemoveBadge}
          onClose={() => setShowBadgeModal(false)}
        />
      )}
    </>
  )
}