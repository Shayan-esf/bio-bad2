import Icon from '@shared/ui/Icon.jsx'
import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { WorkoutSetSchemePicker } from '@domains/workout/index.js'
import BankOverlay from './BankOverlay.jsx'
import BankExercisePickerModal from './BankExercisePickerModal.jsx'
import { ExerciseGifThumb } from './ExerciseGifThumb.jsx'
import { RoutineExerciseDetailOverlay, RoutineModalFooter } from './RoutineModalChrome.jsx'
import { RoutineDayEmptyState, RoutineExerciseTitleAndControls } from './RoutineExerciseCardParts.jsx'
import { RoutineMetaSection } from './RoutineMetaSection.jsx'
import { useCustomRoutineForm } from './useCustomRoutineForm.js'

const fa = toPersianDigits

/* The designer is a page, not a dialog: it takes the whole viewport on every size so the day
 * tabs, the exercise search and the per-set controls have room on a phone keyboard-up screen.
 * Draft state is replaced on every open — before this, saving and reopening showed the last
 * routine's title and days as if they were already saved. An initialRoutine carrying an id is
 * an edit (save patches that record); without an id it is a duplicate prefill (save creates). */
export default function CreateCustomRoutineModal({
  isOpen,
  onClose,
  onSaveRoutine,
  initialRoutine = null,
  starterSplits = [],
}) {
  const {
    draft, setDraft, activeDayIdx, setActiveDayIdx,
    searchExQuery, setSearchExQuery, isExercisePickerOpen, setIsExercisePickerOpen,
    error, setError, detailExercise, setDetailExercise,
    editingExKey, setEditingExKey, editingName, setEditingName,
    isEdit, days, currentDay, currentDayIdx, totalExercises, exerciseSearchResults,
    patchDay, patchExercise, handleAddDay, handleRemoveDay, handleMoveDay, handleDuplicateDay,
    handleLoadTemplate, handleAddExercise, handleStartEditExerciseName, handleSaveExerciseName,
    handleResetExerciseName, handleRemoveExercise, handleMoveExercise, handleSubmit,
  } = useCustomRoutineForm({ isOpen, initialRoutine, starterSplits, onSaveRoutine, onClose })

  return (
    <BankOverlay open={isOpen} onClose={onClose} label={isEdit ? 'ویرایش روتین تمرینی' : 'طراحی روتین تمرینی جدید'} full>
      <form onSubmit={handleSubmit} className="flex h-full min-h-0 flex-col">
        <header className="flex items-center gap-3 border-b border-[var(--sep)] bg-gradient-to-l from-amber-500/12 via-transparent to-transparent px-4 pb-3 pt-[calc(var(--sat)+12px)] sm:px-6">
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن صفحه طراحی"
            className="bank-lift grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label)]"
          >
            <Icon name="xmark" size={16} />
          </button>
          <div className="min-w-0 flex-1">
            <h2 className="m-0 truncate text-sm font-black text-[var(--label)] sm:text-base">
              {isEdit ? 'ویرایش الگوی روتین مربی' : 'طراحی و افزودن الگوی روتین جدید مربی'}
            </h2>
            <p className="m-0 mt-0.5 truncate text-[11px] font-bold text-[var(--label-3)]">
              {fa(days.length)} روز · {fa(totalExercises)} حرکت ·{' '}
              {isEdit ? 'ویرایش الگوی ذخیره‌شده در بانک مربی' : 'ذخیره در بانک روتین‌های مربی'}
            </p>
          </div>
          <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-1 text-[10px] font-black text-amber-700 dark:text-amber-300 sm:inline-flex">
            <Icon name="sparkles" size={12} />
            پیش‌نویس زنده
          </span>
        </header>

        <div className="bank-scroll-y min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-4 sm:px-6 sm:py-6">
            <RoutineMetaSection
              draft={draft}
              setDraft={setDraft}
              setError={setError}
              isEdit={isEdit}
              starterSplits={starterSplits}
              onLoadTemplate={handleLoadTemplate}
            />

            <section className="bank-rise space-y-3" style={{ animationDelay: '70ms' }}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-black text-[var(--label)]">
                  <span className="grid h-7 w-7 place-items-center rounded-xl bg-amber-500/12 text-amber-600 dark:text-amber-400">
                    <Icon name="dumbbell" size={14} />
                  </span>
                  <span>روزهای تمرینی ({fa(days.length)} روز)</span>
                </div>
                <button
                  type="button"
                  onClick={handleAddDay}
                  className="bank-lift inline-flex h-9 items-center gap-1 rounded-xl border border-amber-500/30 bg-amber-500/10 px-2.5 text-[11px] font-black text-amber-700 dark:text-amber-300"
                >
                  <Icon name="plus" size={13} />
                  <span>افزودن روز</span>
                </button>
              </div>

              <div className="bank-scroll-x -mx-1 flex snap-x gap-1.5 overflow-x-auto px-1 pb-1">
                {days.map((day, index) => {
                  const isActive = index === activeDayIdx
                  return (
                    <div
                      key={day.dayId}
                      className={`flex shrink-0 snap-start items-center gap-1 rounded-2xl p-1 transition-colors ${
                        isActive
                          ? 'bg-amber-600 text-white shadow-sm shadow-amber-600/25'
                          : 'border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setActiveDayIdx(index)
                          setSearchExQuery('')
                        }}
                        aria-pressed={isActive}
                        className="max-w-[11rem] truncate px-2 py-1 text-[11px] font-bold"
                      >
                        {day.title || `روز ${fa(index + 1)}`}
                      </button>
                      {days.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveDay(index)}
                          aria-label={`حذف ${day.title || `روز ${index + 1}`}`}
                          className={`grid h-5 w-5 place-items-center rounded-full ${
                            isActive ? 'bg-white/20 text-white' : 'bg-[var(--surface-2)] text-[var(--label-3)]'
                          }`}
                        >
                          <Icon name="xmark" size={10} />
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>

              {currentDay && (
                <div className="space-y-3 rounded-3xl border border-[var(--sep)] bg-[var(--surface)] p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/60 px-2.5 py-2">
                    <span className="text-[10px] font-black text-[var(--label-2)]">
                      روز {fa(currentDayIdx + 1)} از {fa(days.length)}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleMoveDay(-1)}
                        disabled={currentDayIdx === 0}
                        aria-label="انتقال این روز به قبل"
                        title="انتقال به روز قبل"
                        className="bank-lift grid h-7 w-7 place-items-center rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <Icon name="chevronRight" size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveDay(1)}
                        disabled={currentDayIdx === days.length - 1}
                        aria-label="انتقال این روز به بعد"
                        title="انتقال به روز بعد"
                        className="bank-lift grid h-7 w-7 place-items-center rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <Icon name="chevronLeft" size={12} />
                      </button>
                      <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-[var(--sep)]" />
                      <button
                        type="button"
                        onClick={handleDuplicateDay}
                        aria-label="تکثیر این روز"
                        className="bank-lift inline-flex h-7 items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 text-[10px] font-black text-amber-700 dark:text-amber-300"
                      >
                        <Icon name="copy" size={11} />
                        <span>تکثیر روز</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="day-title" className="mb-1 block text-[10px] font-bold text-[var(--label-3)]">
                        عنوان روز
                      </label>
                      <input
                        id="day-title"
                        type="text"
                        value={currentDay.title}
                        onChange={event => patchDay(currentDayIdx, { title: event.target.value })}
                        className="h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 text-xs font-bold text-[var(--label)] outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="day-muscles" className="mb-1 block text-[10px] font-bold text-[var(--label-3)]">
                        عضلات هدف
                      </label>
                      <input
                        id="day-muscles"
                        type="text"
                        value={currentDay.targetMuscles}
                        onChange={event => patchDay(currentDayIdx, { targetMuscles: event.target.value })}
                        className="h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 text-xs font-bold text-[var(--label)] outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="exercise-search" className="mb-1 block text-[10px] font-bold text-[var(--label-3)]">
                      جستجوی سریع در کاتالوگ بیوپاد
                    </label>
                    <div className="relative">
                      <Icon
                        name="magnifier"
                        size={15}
                        className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--label-3)]"
                      />
                      <input
                        id="exercise-search"
                        type="text"
                        value={searchExQuery}
                        onChange={event => setSearchExQuery(event.target.value)}
                        placeholder="پرس سینه، اسکوات، دمبل... (حداقل ۲ حرف)"
                        className="h-11 w-full rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] pe-3 ps-9 text-xs font-bold text-[var(--label)] outline-none focus:border-amber-500"
                      />
                    </div>

                    {exerciseSearchResults.length > 0 && (
                      <div className="bank-bump mt-1.5 max-h-56 space-y-0.5 overflow-y-auto rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-1 shadow-lg">
                        {exerciseSearchResults.map(id => {
                          const item = EXIDX[id]
                          return (
                            <button
                              key={id}
                              type="button"
                              onClick={() => handleAddExercise(id)}
                              className="bank-lift flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-start text-xs font-bold text-[var(--label)] hover:bg-amber-500/10 hover:text-amber-700 dark:hover:text-amber-300"
                            >
                              <span className="truncate">{exerciseNameFor(item)}</span>
                              <span className="flex shrink-0 items-center gap-1 text-[10px] font-medium text-[var(--label-3)]">
                                <Icon name="plus" size={11} />
                                افزودن
                              </span>
                            </button>
                          )
                        })}
                        <button
                          type="button"
                          onClick={() => setIsExercisePickerOpen(true)}
                          className="bank-lift flex w-full items-center justify-center gap-1.5 rounded-xl border-t border-[var(--sep)] px-2.5 py-2 text-center text-xs font-black text-amber-600 dark:text-amber-400 hover:bg-amber-500/10"
                        >
                          <Icon name="magnifier" size={12} />
                          <span>مشاهده همه نتایج در کاتالوگ بیوپاد</span>
                        </button>
                      </div>
                    )}

                    {searchExQuery.trim().length >= 2 && exerciseSearchResults.length === 0 && (
                      <div className="mt-1.5 flex items-center justify-between rounded-xl bg-[var(--surface-2)] px-3 py-2 text-[11px] font-bold text-[var(--label-3)]">
                        <span>حرکتی با این نام پیدا نشد.</span>
                        <button
                          type="button"
                          onClick={() => setIsExercisePickerOpen(true)}
                          className="text-amber-600 dark:text-amber-400 hover:underline"
                        >
                          جستجو در بانک کامل حرکات
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-black text-[var(--label)]">
                      <div className="flex items-center gap-1.5">
                        <span>حرکات این جلسه</span>
                        <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-bold text-[var(--label-3)]">
                          {fa(currentDay.exercises.length)} حرکت
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsExercisePickerOpen(true)}
                        className="bank-lift inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-black text-slate-950 shadow-xs shadow-amber-500/20 hover:bg-amber-400"
                      >
                        <Icon name="plus" size={13} />
                        <span>افزودن حرکت از کاتالوگ</span>
                      </button>
                    </div>

                    {currentDay.exercises.length === 0 ? (
                      <RoutineDayEmptyState onOpenPicker={() => setIsExercisePickerOpen(true)} />
                    ) : (
                      currentDay.exercises.map((exercise, exIndex) => (
                        <div
                          key={`${exercise.id}_${exIndex}`}
                          className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/50 p-3"
                        >
                          <div className="flex items-start gap-2">
                            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-[var(--surface)] text-[11px] font-black text-[var(--label-2)]">
                              {fa(exIndex + 1)}
                            </span>
                            <ExerciseGifThumb
                              exercise={exercise}
                              onClick={() => setDetailExercise(EXIDX[exercise.id] || exercise)}
                            />
                            <RoutineExerciseTitleAndControls
                              exercise={exercise}
                              exIndex={exIndex}
                              totalCount={currentDay.exercises.length}
                              isEditing={editingExKey === exIndex}
                              editingName={editingName}
                              setEditingName={setEditingName}
                              onSaveName={() => handleSaveExerciseName(exIndex)}
                              onCancelEdit={() => setEditingExKey(null)}
                              onStartEdit={() => handleStartEditExerciseName(exIndex, exercise.name)}
                              onResetName={() => handleResetExerciseName(exIndex)}
                              onMove={dir => handleMoveExercise(exIndex, dir)}
                              onRemove={() => handleRemoveExercise(exIndex)}
                            />
                          </div>

                          <div className="mt-2 grid grid-cols-2 gap-2">
                            <div className="flex items-center justify-between gap-1 rounded-xl bg-[var(--surface)] px-2 py-1.5 text-[11px] text-[var(--label-2)]">
                              <span className="font-bold text-[var(--label-3)]">ست</span>
                              <WorkoutSetSchemePicker
                                mode="input"
                                type="number"
                                value={exercise.sets}
                                onChange={value => patchExercise(currentDayIdx, exIndex, { sets: value })}
                                onSelect={scheme =>
                                  patchExercise(currentDayIdx, exIndex, { sets: scheme.sets, reps: scheme.reps })
                                }
                                inputWidth="w-12"
                              />
                            </div>
                            <div className="flex items-center justify-between gap-1 rounded-xl bg-[var(--surface)] px-2 py-1.5 text-[11px] text-[var(--label-2)]">
                              <span className="font-bold text-[var(--label-3)]">تکرار</span>
                              <WorkoutSetSchemePicker
                                mode="input"
                                value={exercise.reps}
                                onChange={value => patchExercise(currentDayIdx, exIndex, { reps: value })}
                                onSelect={scheme =>
                                  patchExercise(currentDayIdx, exIndex, { sets: scheme.sets, reps: scheme.reps })
                                }
                                inputWidth="w-16"
                              />
                            </div>
                          </div>
                        </div>
                      ))
                    )}

                    {currentDay.exercises.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setIsExercisePickerOpen(true)}
                        className="bank-lift flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-amber-500/30 bg-amber-500/5 py-3 text-xs font-black text-amber-700 dark:text-amber-300 hover:border-amber-500/50 hover:bg-amber-500/10"
                      >
                        <Icon name="plus" size={14} />
                        <span>افزودن حرکت دیگر از کاتالوگ بیوپاد</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>

        <RoutineModalFooter error={error} isEdit={isEdit} onClose={onClose} />
      </form>

      <BankExercisePickerModal
        isOpen={isExercisePickerOpen}
        onClose={() => setIsExercisePickerOpen(false)}
        dayTitle={currentDay?.title || 'این جلسه'}
        existingExerciseIds={currentDay?.exercises?.map(e => e.id) || []}
        onSelectExercise={handleAddExercise}
      />

      <RoutineExerciseDetailOverlay
        detailExercise={detailExercise}
        onClose={() => setDetailExercise(null)}
      />
    </BankOverlay>
  )
}
