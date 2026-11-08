import React from 'react'
import CoachProgramBankSection from '@domains/coaching/features/program-bank/CoachProgramBankSection.jsx'

export default function CoachDietBankPage({ ct }) {
  const {
    handleApplyDietPlanToTrainee,
    handleOpenTraineeDossier,
    toast,
    traineesList,
  } = ct

  return (
    <CoachProgramBankSection
      bankKind="diet"
      onApplyDietPlan={handleApplyDietPlanToTrainee}
      onOpenTraineeDossier={handleOpenTraineeDossier}
      toast={toast}
      traineesList={traineesList}
    />
  )
}
