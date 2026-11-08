import React from 'react'
import CoachProgramBankSection from '@domains/coaching/features/program-bank/CoachProgramBankSection.jsx'

export default function CoachSupplementBankPage({ ct }) {
  const {
    handleApplySupplementsToTrainee,
    handleOpenTraineeDossier,
    toast,
    traineesList,
  } = ct

  return (
    <CoachProgramBankSection
      bankKind="supplement"
      onApplySupplements={handleApplySupplementsToTrainee}
      onOpenTraineeDossier={handleOpenTraineeDossier}
      toast={toast}
      traineesList={traineesList}
    />
  )
}
