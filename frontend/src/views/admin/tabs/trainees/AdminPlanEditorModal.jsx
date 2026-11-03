import React, { useState, useMemo } from 'react'
import PlanEditorHeader from './plan-editor/PlanEditorHeader.jsx'
import PlanMetaFields from './plan-editor/PlanMetaFields.jsx'
import PlanEditorTabs from './plan-editor/PlanEditorTabs.jsx'
import WorkoutTab from './plan-editor/WorkoutTab.jsx'
import NutritionTab from './plan-editor/NutritionTab.jsx'
import TemplateCloneTab from './plan-editor/TemplateCloneTab.jsx'
import PlanEditorFooter from './plan-editor/PlanEditorFooter.jsx'
import {
  DEFAULT_CHANGE_NOTE,
  DEFAULT_PLAN_NAME,
  DEFAULT_SPLIT,
  buildPlanPayload,
  cloneTemplateDraft,
  createExercise,
  createInitialWorkoutDays,
  createWorkoutDay,
  dietPresetUpdates,
  getRoutineBank,
} from './plan-editor/lib/plan-editor-model.js'

export default function AdminPlanEditorModal({
  trainee,
  onClose,
  onSave,
}) {
  const [planName, setPlanName] = useState(trainee?.currentPlanName || DEFAULT_PLAN_NAME)
  const [split, setSplit] = useState(trainee?.split || DEFAULT_SPLIT)
  const [daysPerWeek, setDaysPerWeek] = useState(trainee?.daysPerWeek || 4)
  const [planExpiryDays, setPlanExpiryDays] = useState(trainee?.planExpiryDays || 28)
  const [periodizationPhase, setPeriodizationPhase] = useState(trainee?.periodizationPhase || 'hypertrophy')
  const [changeNotes, setChangeNotes] = useState('')

  // Workout Days
  const [workoutDays, setWorkoutDays] = useState(() => createInitialWorkoutDays(trainee))

  // Nutrition
  const [targetCalories, setTargetCalories] = useState(trainee?.nutrition?.targetCalories || 2400)
  const [proteinGrams, setProteinGrams] = useState(trainee?.nutrition?.proteinGrams || 160)
  const [carbsGrams, setCarbsGrams] = useState(trainee?.nutrition?.carbsGrams || 240)
  const [fatsGrams, setFatsGrams] = useState(trainee?.nutrition?.fatsGrams || 65)

  // Active Tab
  const [editorTab, setEditorTab] = useState('workout') // 'workout' | 'nutrition' | 'template_clone'

  const routineBank = useMemo(() => getRoutineBank(), [])

  // Handlers for Workout Days
  const handleAddDay = () => {
    const newIdx = workoutDays.length + 1
    setWorkoutDays(prev => [...prev, createWorkoutDay(newIdx)])
  }

  const handleRemoveDay = (dayIdx) => {
    setWorkoutDays(prev => prev.filter((_, i) => i !== dayIdx))
  }

  const handleUpdateDayTitle = (dayIdx, field, val) => {
    setWorkoutDays(prev =>
      prev.map((d, i) => (i === dayIdx ? { ...d, [field]: val } : d))
    )
  }

  const handleAddExercise = (dayIdx) => {
    setWorkoutDays(prev =>
      prev.map((d, i) => {
        if (i !== dayIdx) return d
        return {
          ...d,
          exercises: [
            ...(d.exercises || []),
            createExercise(),
          ],
        }
      })
    )
  }

  const handleUpdateExercise = (dayIdx, exIdx, field, val) => {
    setWorkoutDays(prev =>
      prev.map((d, i) => {
        if (i !== dayIdx) return d
        const nextExs = [...(d.exercises || [])]
        nextExs[exIdx] = { ...nextExs[exIdx], [field]: val }
        return { ...d, exercises: nextExs }
      })
    )
  }

  const handleRemoveExercise = (dayIdx, exIdx) => {
    setWorkoutDays(prev =>
      prev.map((d, i) => {
        if (i !== dayIdx) return d
        return { ...d, exercises: (d.exercises || []).filter((_, ei) => ei !== exIdx) }
      })
    )
  }

  // Clone from template
  const handleCloneFromTemplate = (tmpl) => {
    if (!tmpl) return
    const draft = cloneTemplateDraft(tmpl)
    setPlanName(draft.planName)
    setSplit(draft.split)
    setDaysPerWeek(draft.daysPerWeek)
    setWorkoutDays(draft.workoutDays)
    setEditorTab('workout')
  }

  // Apply Diet Preset
  const dietSetters = {
    targetCalories: setTargetCalories,
    proteinGrams: setProteinGrams,
    carbsGrams: setCarbsGrams,
    fatsGrams: setFatsGrams,
  }

  const handleApplyDietPreset = (preset) => {
    for (const [field, value] of dietPresetUpdates(preset)) dietSetters[field](value)
  }

  const handleSaveAll = () => {
    const newPlanData = buildPlanPayload({
      planName,
      split,
      daysPerWeek,
      planExpiryDays,
      periodizationPhase,
      workoutDays,
      targetCalories,
      proteinGrams,
      carbsGrams,
      fatsGrams,
    })

    onSave(trainee.id, newPlanData, changeNotes.trim() || DEFAULT_CHANGE_NOTE)
    onClose()
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '12px 8px',
        direction: 'rtl',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 960,
          maxHeight: '94dvh',
          background: 'var(--surface)',
          borderRadius: 20,
          border: '1px solid var(--sep)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.4)',
        }}
      >
        <PlanEditorHeader trainee={trainee} onClose={onClose} />

        <PlanMetaFields
          planName={planName}
          onPlanNameChange={setPlanName}
          split={split}
          onSplitChange={setSplit}
          periodizationPhase={periodizationPhase}
          onPeriodizationPhaseChange={setPeriodizationPhase}
          planExpiryDays={planExpiryDays}
          onPlanExpiryDaysChange={setPlanExpiryDays}
        />

        <PlanEditorTabs editorTab={editorTab} onChange={setEditorTab} />

        {/* Content Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
          {editorTab === 'workout' && (
            <WorkoutTab
              workoutDays={workoutDays}
              onAddDay={handleAddDay}
              onRemoveDay={handleRemoveDay}
              onUpdateDayTitle={handleUpdateDayTitle}
              onAddExercise={handleAddExercise}
              onUpdateExercise={handleUpdateExercise}
              onRemoveExercise={handleRemoveExercise}
            />
          )}

          {editorTab === 'nutrition' && (
            <NutritionTab
              targetCalories={targetCalories}
              onTargetCaloriesChange={setTargetCalories}
              proteinGrams={proteinGrams}
              onProteinGramsChange={setProteinGrams}
              carbsGrams={carbsGrams}
              onCarbsGramsChange={setCarbsGrams}
              fatsGrams={fatsGrams}
              onFatsGramsChange={setFatsGrams}
              onApplyDietPreset={handleApplyDietPreset}
            />
          )}

          {editorTab === 'template_clone' && (
            <TemplateCloneTab routineBank={routineBank} onCloneFromTemplate={handleCloneFromTemplate} />
          )}
        </div>

        <PlanEditorFooter
          changeNotes={changeNotes}
          onChangeNotes={setChangeNotes}
          onClose={onClose}
          onSave={handleSaveAll}
        />
      </div>
    </div>
  )
}
