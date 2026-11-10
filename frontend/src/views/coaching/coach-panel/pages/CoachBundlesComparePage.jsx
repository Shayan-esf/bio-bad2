import React from 'react'
import CoachProgramBankSection from '@domains/coaching/features/program-bank/CoachProgramBankSection.jsx'

export default function CoachBundlesComparePage({ ct }) {
  const {
    bankByKind,
    deleteCoachBankItem,
    handleApplyDietPlanToTrainee,
    handleApplySupplementsToTrainee,
    handleApplyWorkoutPlanToTrainee,
    handleOpenTraineeDossier,
    saveCoachBankItem,
    toast,
    traineesList,
    updateCoachBankItem,
  } = ct

  return (
    <CoachProgramBankSection
      bankKind="bundle"
      coachBundleBank={bankByKind?.bundle || []}
      coachWorkoutBank={bankByKind?.workout || []}
      coachDietBank={bankByKind?.diet || []}
      coachSupplementBank={bankByKind?.supplement || []}
      onApplyDietPlan={handleApplyDietPlanToTrainee}
      onApplySupplements={handleApplySupplementsToTrainee}
      onApplyWorkoutPlan={handleApplyWorkoutPlanToTrainee}
      onOpenTraineeDossier={handleOpenTraineeDossier}
      onSaveToBank={saveCoachBankItem}
      onUpdateBankItem={updateCoachBankItem}
      onDeleteFromBank={deleteCoachBankItem}
      toast={toast}
      traineesList={traineesList}
    />
  )
}
