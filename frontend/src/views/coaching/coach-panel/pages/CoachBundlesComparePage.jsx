import React from 'react'
import CoachProgramBankSection from '@domains/coaching/features/program-bank/CoachProgramBankSection.jsx'

export default function CoachBundlesComparePage({ ct }) {
  const {
    handleApplyDietPlanToTrainee,
    handleApplySupplementsToTrainee,
    handleApplyWorkoutPlanToTrainee,
    handleOpenTraineeDossier,
    toast,
    traineesList,
  } = ct

  return (
    <CoachProgramBankSection
      bankKind="bundle"
      onApplyDietPlan={handleApplyDietPlanToTrainee}
      onApplySupplements={handleApplySupplementsToTrainee}
      onApplyWorkoutPlan={handleApplyWorkoutPlanToTrainee}
      onOpenTraineeDossier={handleOpenTraineeDossier}
      toast={toast}
      traineesList={traineesList}
    />
  )
}
