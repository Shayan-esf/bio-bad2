import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import WorkoutRoutinesTab from './components/WorkoutRoutinesTab.jsx'
import CoachCustomExercisesTab from './components/CoachCustomExercisesTab.jsx'
import NutritionPresetsTab from './components/NutritionPresetsTab.jsx'
import SupplementStacksTab from './components/SupplementStacksTab.jsx'
import BundlesTab from './components/BundlesTab.jsx'
import TraineePlanComparisonEngine from './components/TraineePlanComparisonEngine.jsx'

const fa = toPersianDigits

export default function CoachProgramBankTabs({
  bankKind,
  workoutSubTab,
  setWorkoutSubTab,
  allWorkoutSplits,
  exerciseList,
  handleDeleteCustomRoutine,
  openDesigner,
  handleOpenAssignModal,
  setPreviewDetailItem,
  coachExerciseBank,
  openExerciseDesigner,
  handleDeleteCustomExercise,
  handlePreviewCustomExercise,
  filteredDietPresets,
  sourceFilter,
  setSourceFilter,
  allDietItems,
  customDietItems,
  publicBank,
  openDietDesigner,
  handleDeleteCustomDiet,
  categoryFilter,
  setCategoryFilter,
  filteredStacks,
  filteredSupplementCatalog,
  toast,
  allStackItems,
  customSupplementItems,
  openStackDesigner,
  handleDeleteCustomStack,
  view,
  filteredBundles,
  customBundles,
  publicBundles,
  publicBundleBank,
  openBundleDesigner,
  handleDeleteCustomBundle,
  traineesList,
  onApplyWorkoutPlan,
  onApplyDietPlan,
  onApplySupplements,
  onOpenTraineeDossier,
}) {
  return (
    <>
      {bankKind === 'workout' && (
        <div className="space-y-4">
          <div className="flex w-full items-center gap-1.5 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-1 sm:w-fit">
            <button
              type="button"
              onClick={() => setWorkoutSubTab('routines')}
              className={`bank-lift flex h-9.5 flex-1 sm:flex-initial items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 sm:px-4 text-xs font-black transition-all ${
                workoutSubTab === 'routines'
                  ? 'bg-[var(--surface)] text-[var(--label)] shadow-sm ring-2 ring-amber-500/30'
                  : 'text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              <Icon name="barbell" size={14} className={workoutSubTab === 'routines' ? 'text-amber-500' : 'text-[var(--label-3)]'} />
              <span>روتین‌های تمرینی</span>
              <span className="ms-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] text-amber-700 dark:text-amber-300">
                {fa(allWorkoutSplits.length)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setWorkoutSubTab('exercises')}
              className={`bank-lift flex h-9.5 flex-1 sm:flex-initial items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 sm:px-4 text-xs font-black transition-all ${
                workoutSubTab === 'exercises'
                  ? 'bg-[var(--surface)] text-[var(--label)] shadow-sm ring-2 ring-amber-500/30'
                  : 'text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              <Icon name="video" size={14} className={workoutSubTab === 'exercises' ? 'text-amber-500' : 'text-[var(--label-3)]'} />
              <span>حرکات اختصاصی</span>
              <span className="ms-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] text-amber-700 dark:text-amber-300">
                {fa(exerciseList.length)}
              </span>
            </button>
          </div>

          {workoutSubTab === 'routines' ? (
            <WorkoutRoutinesTab
              allWorkoutSplits={allWorkoutSplits}
              handleDeleteCustomRoutine={handleDeleteCustomRoutine}
              handleEditCustomRoutine={item => openDesigner('edit', item)}
              handleDuplicateCustomRoutine={item => openDesigner('duplicate', item)}
              handleOpenAssignModal={handleOpenAssignModal}
              setPreviewDetailItem={setPreviewDetailItem}
              onCreateCustom={() => openDesigner('create')}
            />
          ) : (
            <CoachCustomExercisesTab
              coachExercises={coachExerciseBank}
              onCreateCustom={() => openExerciseDesigner('create')}
              onEditExercise={item => openExerciseDesigner('edit', item)}
              onDeleteExercise={handleDeleteCustomExercise}
              onPreviewExercise={handlePreviewCustomExercise}
              onAssignToTrainee={ex => handleOpenAssignModal('workout', ex.name || ex.title, { days: [{ dayId: 'd_1', title: 'جلسه تمرینی', exercises: [ex] }] })}
            />
          )}
        </div>
      )}

      {bankKind === 'diet' && (
        <NutritionPresetsTab
          filteredDietPresets={filteredDietPresets}
          handleOpenAssignModal={handleOpenAssignModal}
          setPreviewDetailItem={setPreviewDetailItem}
          sourceFilter={sourceFilter}
          onSourceFilter={setSourceFilter}
          publicCount={allDietItems.filter(i => i.isPublic).length}
          customCount={customDietItems.length}
          offline={publicBank.offline}
          onEditCustom={item => openDietDesigner('edit', item)}
          onDuplicateCustom={item => openDietDesigner('duplicate', item)}
          onDeleteCustom={handleDeleteCustomDiet}
          onCreateCustom={() => openDietDesigner('create')}
        />
      )}

      {bankKind === 'supplement' && (
        <SupplementStacksTab
          categoryFilter={categoryFilter}
          filteredStacks={filteredStacks}
          filteredSupplementCatalog={filteredSupplementCatalog}
          handleOpenAssignModal={handleOpenAssignModal}
          setCategoryFilter={setCategoryFilter}
          setPreviewDetailItem={setPreviewDetailItem}
          toast={toast}
          sourceFilter={sourceFilter}
          onSourceFilter={setSourceFilter}
          publicCount={allStackItems.filter(i => i.isPublic).length}
          customCount={customSupplementItems.length}
          offline={publicBank.offline}
          onEditCustom={item => openStackDesigner('edit', item)}
          onDuplicateCustom={item => openStackDesigner('duplicate', item)}
          onDeleteCustom={handleDeleteCustomStack}
          onCreateCustom={() => openStackDesigner('create')}
        />
      )}

      {bankKind === 'bundle' && view === 'bundles' && (
        <BundlesTab
          filteredBundles={filteredBundles}
          customBundles={customBundles}
          publicBundles={publicBundles}
          handleOpenAssignModal={handleOpenAssignModal}
          setPreviewDetailItem={setPreviewDetailItem}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          sourceFilter={sourceFilter}
          onSourceFilter={setSourceFilter}
          customCount={customBundles.length}
          publicCount={publicBundles.length}
          offline={publicBundleBank.offline}
          onCreateCustom={() => openBundleDesigner('create')}
          onEditBundle={item => openBundleDesigner('edit', item)}
          onDuplicateBundle={item => openBundleDesigner('duplicate', item)}
          onDeleteBundle={handleDeleteCustomBundle}
        />
      )}

      {bankKind === 'bundle' && view === 'compare' && (
        <TraineePlanComparisonEngine
          traineesList={traineesList}
          onApplyWorkoutPlan={onApplyWorkoutPlan}
          onApplyDietPlan={onApplyDietPlan}
          onApplySupplements={onApplySupplements}
          onOpenDossier={onOpenTraineeDossier}
          toast={toast}
        />
      )}
    </>
  )
}
