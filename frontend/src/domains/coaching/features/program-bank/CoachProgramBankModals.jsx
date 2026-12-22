import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import AssignToTraineeModal from './components/AssignToTraineeModal.jsx'
import CreateCustomRoutineModal from './components/CreateCustomRoutineModal.jsx'
import CreateCustomExerciseModal from './components/CreateCustomExerciseModal.jsx'
import CreateCustomDietModal from './components/CreateCustomDietModal.jsx'
import CreateCustomSupplementModal from './components/CreateCustomSupplementModal.jsx'
import CreateCustomBundleModal from './components/CreateCustomBundleModal.jsx'

export default function CoachProgramBankModals(props) {
  const {
    bankKind,
    assignModalOpen, setAssignModalOpen, planToAssign, traineesList, handleConfirmAssign, availableSections,
    createRoutineModalOpen, setCreateRoutineModalOpen, designerSeed, setDesignerSeed, effectiveSplits, handleSaveCustomRoutine,
    exerciseDesigner, setExerciseDesigner, handleSaveCustomExercise,
    dietDesigner, setDietDesigner, handleSaveCustomDiet,
    stackDesigner, setStackDesigner, handleSaveCustomStack,
    bundleDesigner, setBundleDesigner, handleSaveCustomBundle,
    bundleWorkoutOptions, bundleDietOptions, bundleStackOptions,
    pendingUndo, handleUndoDelete, setPendingUndo,
  } = props
  return (
    <>
      <AssignToTraineeModal
        isOpen={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        planItem={planToAssign}
        traineesList={traineesList}
        onConfirmAssign={handleConfirmAssign}
        availableSections={availableSections}
      />

      {bankKind === 'workout' && (
        <CreateCustomRoutineModal
          isOpen={createRoutineModalOpen}
          onClose={() => {
            setCreateRoutineModalOpen(false)
            setDesignerSeed(null)
          }}
          onSaveRoutine={handleSaveCustomRoutine}
          initialRoutine={designerSeed?.initial || null}
          starterSplits={effectiveSplits}
        />
      )}

      {bankKind === 'workout' && (
        <CreateCustomExerciseModal
          isOpen={Boolean(exerciseDesigner)}
          onClose={() => setExerciseDesigner(null)}
          onSave={handleSaveCustomExercise}
          initialItem={exerciseDesigner?.initial || null}
        />
      )}

      {bankKind === 'diet' && (
        <CreateCustomDietModal
          isOpen={Boolean(dietDesigner)}
          onClose={() => setDietDesigner(null)}
          onSave={handleSaveCustomDiet}
          initialItem={dietDesigner?.initial || null}
        />
      )}

      {bankKind === 'supplement' && (
        <CreateCustomSupplementModal
          isOpen={Boolean(stackDesigner)}
          onClose={() => setStackDesigner(null)}
          onSave={handleSaveCustomStack}
          initialItem={stackDesigner?.initial || null}
        />
      )}

      {bankKind === 'bundle' && (
        <CreateCustomBundleModal
          isOpen={Boolean(bundleDesigner)}
          onClose={() => setBundleDesigner(null)}
          onSave={handleSaveCustomBundle}
          initialBundle={bundleDesigner?.initial || null}
          workouts={bundleWorkoutOptions}
          diets={bundleDietOptions}
          stacks={bundleStackOptions}
        />
      )}

      {pendingUndo && (
        <div className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--sab,0px)+72px)] z-[70] flex justify-center px-3 lg:bottom-6">
          <div
            key={pendingUndo.key}
            role="status"
            className="bank-bump pointer-events-auto flex w-full max-w-md items-center gap-2 rounded-2xl border border-[var(--sep)] bg-[var(--surface)]/95 p-2.5 shadow-xl backdrop-blur-md"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-rose-500/12 text-rose-500">
              <Icon name="trash" size={14} />
            </span>
            <p className="m-0 min-w-0 flex-1 truncate text-[11px] font-bold text-[var(--label)]">
              «{pendingUndo.record.title}» حذف شد.
            </p>
            <button
              type="button"
              onClick={handleUndoDelete}
              className="bank-lift inline-flex h-9 shrink-0 items-center gap-1 rounded-xl bg-amber-600 px-3 text-[11px] font-black text-white shadow-sm shadow-amber-600/25 hover:bg-amber-500"
            >
              <Icon name="undo" size={13} />
              <span>بازگردانی</span>
            </button>
            <button
              type="button"
              onClick={() => setPendingUndo(null)}
              aria-label="بستن پیام حذف"
              className="bank-lift grid h-8 w-8 shrink-0 place-items-center rounded-xl text-[var(--label-3)] hover:text-[var(--label)]"
            >
              <Icon name="xmark" size={12} />
            </button>
          </div>
        </div>
      )}
    </>
  )
}
