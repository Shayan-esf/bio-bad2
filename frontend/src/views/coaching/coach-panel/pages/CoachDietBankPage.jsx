import React from 'react'
import CoachProgramBankSection from '@domains/coaching/features/program-bank/CoachProgramBankSection.jsx'

export default function CoachDietBankPage({ ct }) {
  const {
    bankByKind,
    deleteCoachBankItem,
    handleApplyDietPlanToTrainee,
    handleOpenTraineeDossier,
    saveCoachBankItem,
    toast,
    traineesList,
    updateCoachBankItem,
  } = ct

  return (
    <CoachProgramBankSection
      bankKind="diet"
      coachDietBank={bankByKind.diet}
      onDeleteFromBank={deleteCoachBankItem}
      onApplyDietPlan={handleApplyDietPlanToTrainee}
      onOpenTraineeDossier={handleOpenTraineeDossier}
      onSaveToBank={saveCoachBankItem}
      onUpdateBankItem={updateCoachBankItem}
      toast={toast}
      traineesList={traineesList}
    />
  )
}
