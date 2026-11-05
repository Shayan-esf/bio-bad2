import React from 'react'
import { STARTER_SPLITS } from '@domains/coaching/features/program-bank/data/starter-splits.js'
import CoachProgramBankSection from '@domains/coaching/features/program-bank/CoachProgramBankSection.jsx'

export default function CoachProgramBankPage({ ct }) {
  const {
    traineesList,
    selectedTrainee,
    handleApplyWorkoutPlanToTrainee,
    handleApplyDietPlanToTrainee,
    handleApplySupplementsToTrainee,
    handleOpenTraineeDossier,
    toast,
  } = ct

  return (
    <CoachProgramBankSection
      traineesList={traineesList}
      selectedTrainee={selectedTrainee}
      starterSplits={STARTER_SPLITS}
      onApplyWorkoutPlan={handleApplyWorkoutPlanToTrainee}
      onApplyDietPlan={handleApplyDietPlanToTrainee}
      onApplySupplements={handleApplySupplementsToTrainee}
      onOpenTraineeDossier={handleOpenTraineeDossier}
      toast={toast}
    />
  )
}
