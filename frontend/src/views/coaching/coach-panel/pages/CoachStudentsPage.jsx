import React from 'react'
import TraineesDirectorySection from '@domains/coaching/features/trainees-directory/TraineesDirectorySection.jsx'

export default function CoachStudentsPage({ ct }) {
  const {
    traineesList,
    filteredTrainees,
    searchQuery,
    setSearchQuery,
    tierFilter,
    setTierFilter,
    churnRiskFilter,
    setChurnRiskFilter,
    traineeFilter,
    setTraineeFilter,
    setIsIntakeModalOpen,
    handlePunchTraineeSession,
    handleOpenTraineeDossier,
    handleOpenFollowUp,
    handleBulkExtendPlans,
    handleBulkSendCheckinReminder,
    handleBulkApplyWorkoutTemplate,
    bankByKind,
  } = ct

  return (
    <TraineesDirectorySection
      filteredTrainees={filteredTrainees}
      traineesCount={traineesList.length}
      searchQuery={searchQuery}
      setSearchQuery={setSearchQuery}
      tierFilter={tierFilter}
      setTierFilter={setTierFilter}
      churnRiskFilter={churnRiskFilter}
      setChurnRiskFilter={setChurnRiskFilter}
      traineeFilter={traineeFilter}
      setTraineeFilter={setTraineeFilter}
      onOpenIntakeModal={() => setIsIntakeModalOpen(true)}
      onPunchTraineeSession={handlePunchTraineeSession}
      onOpenTraineeDossier={handleOpenTraineeDossier}
      onOpenFollowUp={handleOpenFollowUp}
      onBulkExtendPlans={handleBulkExtendPlans}
      onBulkSendCheckinReminder={handleBulkSendCheckinReminder}
      onBulkApplyWorkoutTemplate={handleBulkApplyWorkoutTemplate}
      coachBankWorkouts={bankByKind?.workout || []}
    />
  )
}
