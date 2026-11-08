import React from 'react'
import CoachProgramBankSection from '@domains/coaching/features/program-bank/CoachProgramBankSection.jsx'

export default function CoachSupplementBankPage({ ct }) {
  const {
    bankByKind,
    deleteCoachBankItem,
    handleApplySupplementsToTrainee,
    handleOpenTraineeDossier,
    saveCoachBankItem,
    toast,
    traineesList,
    updateCoachBankItem,
  } = ct

  return (
    <CoachProgramBankSection
      bankKind="supplement"
      coachSupplementBank={bankByKind.supplement}
      onDeleteFromBank={deleteCoachBankItem}
      onApplySupplements={handleApplySupplementsToTrainee}
      onOpenTraineeDossier={handleOpenTraineeDossier}
      onSaveToBank={saveCoachBankItem}
      onUpdateBankItem={updateCoachBankItem}
      toast={toast}
      traineesList={traineesList}
    />
  )
}
