import React from 'react'
import { STARTER_SPLITS } from '@domains/coaching/features/program-bank/data/starter-splits.js'
import CoachProgramBankSection from '@domains/coaching/features/program-bank/CoachProgramBankSection.jsx'

export default function CoachWorkoutBankPage({ ct }) {
  const {
    bankByKind,
    deleteCoachBankItem,
    handleApplyWorkoutPlanToTrainee,
    handleOpenTraineeDossier,
    saveCoachBankItem,
    toast,
    traineesList,
    updateCoachBankItem,
  } = ct

  return (
    <CoachProgramBankSection
      bankKind="workout"
      coachWorkoutBank={bankByKind.workout}
      coachExerciseBank={bankByKind.exercise}
      onDeleteFromBank={deleteCoachBankItem}
      onApplyWorkoutPlan={handleApplyWorkoutPlanToTrainee}
      onOpenTraineeDossier={handleOpenTraineeDossier}
      onSaveToBank={saveCoachBankItem}
      onUpdateBankItem={updateCoachBankItem}
      starterSplits={STARTER_SPLITS}
      toast={toast}
      traineesList={traineesList}
    />
  )
}
