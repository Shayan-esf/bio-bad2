import React from 'react'
import CoachStudentRequestsSection from '@domains/coaching/features/requests/CoachStudentRequestsSection.jsx'

export default function CoachRequestsPage({ ct }) {
  const { user, ghostCoach, loadApprovedTrainees, fetchPendingCount, toast } = ct

  return (
    <CoachStudentRequestsSection
      coachId={ghostCoach?.id || user?.coachId || ''}
      coachName={ghostCoach?.name || user?.name || 'مربی بیوپاد'}
      onTraineeApproved={() => {
        loadApprovedTrainees()
        fetchPendingCount()
      }}
      toast={toast}
    />
  )
}
