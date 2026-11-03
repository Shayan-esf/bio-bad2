import React from 'react'
import CoachKpiRibbon from '@domains/coaching/components/CoachKpiRibbon.jsx'
import CoachActionCenterCard from '@domains/coaching/components/CoachActionCenterCard.jsx'
import GymClassesSection from '@domains/coaching/features/gym-classes/GymClassesSection.jsx'
import TraineesDirectorySection from '@domains/coaching/features/trainees-directory/TraineesDirectorySection.jsx'

export default function CoachTraineesDashboardView({ ct }) {
  const {
    traineesList,
    handleOpenTraineeDossier,
    handleOpenFollowUp,
    handleExtendTraineePlan,
    gymClasses,
    handleAddGymClass,
    handleUpdateGymClass,
    handleDeleteGymClass,
    handleClassSessionComplete,
    handleSaveClassAttendance,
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
    handleReEngageTrainee,
    handlePunchTraineeSession,
  } = ct

  return (
    <div className="space-y-6">
      <CoachKpiRibbon />

      <CoachActionCenterCard
        trainees={traineesList}
        onOpenDossier={handleOpenTraineeDossier}
        onOpenFollowUp={handleOpenFollowUp}
        onExtendPlan={handleExtendTraineePlan}
      />

      <GymClassesSection
        gymClasses={gymClasses}
        traineesList={traineesList}
        onAddClass={handleAddGymClass}
        onUpdateClass={handleUpdateGymClass}
        onDeleteClass={handleDeleteGymClass}
        onClassSessionComplete={handleClassSessionComplete}
        onSaveAttendance={handleSaveClassAttendance}
      />

      <TraineesDirectorySection
        filteredTrainees={filteredTrainees}
        traineesCount={filteredTrainees.length}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        tierFilter={tierFilter}
        setTierFilter={setTierFilter}
        churnRiskFilter={churnRiskFilter}
        setChurnRiskFilter={setChurnRiskFilter}
        traineeFilter={traineeFilter}
        setTraineeFilter={setTraineeFilter}
        onOpenIntakeModal={() => setIsIntakeModalOpen(true)}
        onReEngageTrainee={handleReEngageTrainee}
        onPunchTraineeSession={handlePunchTraineeSession}
        onOpenTraineeDossier={handleOpenTraineeDossier}
        onOpenFollowUp={handleOpenFollowUp}
      />
    </div>
  )
}