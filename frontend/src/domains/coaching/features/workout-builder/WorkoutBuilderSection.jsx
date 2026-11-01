import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { Thumb } from '../../../media/index.js'
import { EXIDX } from '../../../exercises/lib/exercises.js'
import TraineeMuscleAnalyticsSection from '../muscle-analytics/TraineeMuscleAnalyticsSection.jsx'
import { WorkoutSetSchemePicker } from '../../../workout/index.js'
import PeriodizationHeaderCard from './components/PeriodizationHeaderCard.jsx'
import {
  detectContraindication,
  estimateOneRmBase,
} from './lib/workout-builder-helpers.js'

export { PERIODIZATION_PHASES } from './constants/periodization.js'

export default function WorkoutBuilderSection({
  selectedTrainee,
  activeDayIdx,
  setActiveDayIdx,
  onOpenTemplateModal,
  onSaveTemplate,
  onSendPlan,
  onAddWorkoutDay,
  onRemoveWorkoutDay,
  onOpenAddExerciseModal,
  onUpdateExerciseField,
  onRemoveExercise,
}) {
  const [showMuscleReport, setShowMuscleReport] = useState(true)
  const [selectedPhaseKey, setSelectedPhaseKey] = useState(selectedTrainee?.periodizationPhase || 'hypertrophy')
  const [currentWeek, setCurrentWeek] = useState(4)
  const [totalWeeks, setTotalWeeks] = useState(6)

  // 1RM Popover State: { exId, baseOneRm }
  const [activeOneRmCalc, setActiveOneRmCalc] = useState(null)
  // Caution Popover State: { exId, caution }
  const [activeCautionModal, setActiveCautionModal] = useState(null)

  const currentDay = (selectedTrainee.workoutDays || [])[activeDayIdx] || (selectedTrainee.workoutDays || [])[0]

  // Physiological Deload Recommendation trigger
  const isDeloadRecommended = currentWeek >= 5 && selectedPhaseKey !== 'deload'

  const handleApply1RmPct = (exId, pct, baseKg) => {
    const calculatedKg = Math.round(((baseKg * pct) / 100) / 2.5) * 2.5
    onUpdateExerciseField(exId, 'load', `${calculatedKg}kg (${pct}% 1RM)`)
    setActiveOneRmCalc(null)
  }

  const handleToggleSuperset = (ex, groupKey = 'A') => {
    const isAlreadyInGroup = ex.supersetGroup === groupKey
    if (isAlreadyInGroup) {
      onUpdateExerciseField(ex.id, 'supersetGroup', null)
      onUpdateExerciseField(ex.id, 'supersetOrder', null)
      onUpdateExerciseField(ex.id, 'setType', 'normal')
    } else {
      onUpdateExerciseField(ex.id, 'supersetGroup', groupKey)
      onUpdateExerciseField(ex.id, 'supersetOrder', ex.supersetOrder || '1')
      onUpdateExerciseField(ex.id, 'setType', 'superset')
      if (!ex.interExerciseRestSec) onUpdateExerciseField(ex.id, 'interExerciseRestSec', 10)
      if (!ex.interRoundRestSec) onUpdateExerciseField(ex.id, 'interRoundRestSec', 90)
    }
  }

  const handleApplySetScheme = (exId, scheme) => {
    onUpdateExerciseField(exId, 'sets', scheme.sets)
    onUpdateExerciseField(exId, 'reps', scheme.reps)
    onUpdateExerciseField(exId, 'setScheme', scheme.display)
  }

  return (
    <div className="space-y-4 font-sans text-start">
      {/* 1. Periodization Header Card */}
      <PeriodizationHeaderCard
        selectedTrainee={selectedTrainee}
        selectedPhaseKey={selectedPhaseKey}
        setSelectedPhaseKey={setSelectedPhaseKey}
        currentWeek={currentWeek}
        totalWeeks={totalWeeks}
        isDeloadRecommended={isDeloadRecommended}
        showMuscleReport={showMuscleReport}
        setShowMuscleReport={setShowMuscleReport}
        onOpenTemplateModal={onOpenTemplateModal}
        onSaveTemplate={onSaveTemplate}
        onSendPlan={onSendPlan}
      />

      {/* 2. Days Tabs & Exercise List Card (Top Priority Workout Builder) */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-4 min-h-[580px]">
        {/* Days Navigation Bar */}
        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-2 border-b border-[var(--sep)]">
          <div className="flex items-center gap-1.5">
            {(selectedTrainee.workoutDays || []).map((day, idx) => (
              <button
                key={day.dayId || idx}
                type="button"
                onClick={() => setActiveDayIdx(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  activeDayIdx === idx
                    ? 'bg-amber-600 text-white shadow-2xs'
                    : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                {day.title.split(':')[0]}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onAddWorkoutDay}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-2)] hover:bg-black/10 dark:hover:bg-white/10 text-[var(--label)] border border-[var(--sep)] cursor-pointer whitespace-nowrap"
          >
            <Icon name="plus" size={13} />
            <span>جلسه جدید</span>
          </button>
        </div>

        {/* Selected Day Header & Exercise Table */}
        {currentDay && (
          <div className="space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-[var(--label)] m-0">
                  {currentDay.title}
                </h3>
                <p className="text-xs text-[var(--label-3)] m-0 mt-0.5">
                  عضلات هدف: {currentDay.targetMuscles}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenAddExerciseModal}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-amber-600 hover:bg-amber-500 text-white shadow-xs cursor-pointer"
                >
                  <Icon name="plus" size={13} />
                  <span>افزودن حرکت</span>
                </button>

                {(selectedTrainee.workoutDays || []).length > 1 && (
                  <button
                    type="button"
                    onClick={() => onRemoveWorkoutDay(activeDayIdx)}
                    className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                    title="حذف این روز"
                  >
                    <Icon name="trash" size={15} />
                  </button>
                )}
              </div>
            </div>

            {/* Exercises List (Desktop Table + Mobile Responsive Cards) */}
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto rounded-xl border border-[var(--sep)] min-h-[500px] pb-40">
              <table className="w-full text-start text-xs border-collapse">
                <thead>
                  <tr className="bg-[var(--surface-2)] border-b border-[var(--sep)] text-[var(--label-3)] text-[11px] font-bold">
                    <th className="p-3 text-start">حرکت ورزشی و نکات مربی</th>
                    <th className="p-3 text-center w-28">ست و گروه</th>
                    <th className="p-3 text-center w-36">تکرار</th>
                    <th className="p-3 text-center w-16">RPE</th>
                    <th className="p-3 text-center w-24">استراحت</th>
                    <th className="p-3 text-center w-36">بار هدف (% 1RM)</th>
                    <th className="p-3 text-center w-16">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--sep)]">
                  {(currentDay.exercises || []).map((ex, exIdx) => {
                    const catEx = EXIDX[ex.id]
                    const contraindication = detectContraindication(ex.name, selectedTrainee?.notes)
                    const isSuperset = ex.supersetGroup || ex.setType === 'superset'
                    const baseOneRm = estimateOneRmBase(ex.name)

                    return (
                      <tr
                        key={ex.id || exIdx}
                        className={`transition-colors ${
                          isSuperset
                            ? 'bg-purple-500/5 hover:bg-purple-500/10 border-s-4 border-s-purple-500'
                            : 'hover:bg-black/5 dark:hover:bg-white/5'
                        }`}
                      >
                        <td className="p-3">
                          <div className="flex items-center gap-2.5">
                            {catEx ? (
                              <div className="w-9 h-9 rounded-lg overflow-hidden shrink-0 border border-[var(--sep)] bg-[var(--surface-2)] flex items-center justify-center">
                                <Thumb ex={catEx} />
                              </div>
                            ) : (
                              <div className="w-9 h-9 rounded-lg shrink-0 border border-[var(--sep)] bg-amber-500/10 text-amber-600 flex items-center justify-center">
                                <Icon name="dumbbell" size={16} />
                              </div>
                            )}

                            <div className="flex flex-col min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-extrabold text-[var(--label)] text-xs truncate">
                                  {ex.name}
                                </span>

                                {/* Superset Badge (A1, A2, B1, B2) */}
                                {isSuperset && (
                                  <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-purple-600 text-white shadow-2xs">
                                    سوپرست {ex.supersetGroup || 'A'}{ex.supersetOrder || '1'}
                                  </span>
                                )}

                                {catEx?.t && (
                                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--surface-2)] text-[var(--label-2)] border border-[var(--sep)]">
                                    {catEx.t}
                                  </span>
                                )}

                                {/* Biomechanical Caution Badge */}
                                {contraindication && (
                                  <button
                                    type="button"
                                    onClick={() => setActiveCautionModal({ exId: ex.id, exName: ex.name, ...contraindication })}
                                    className={`inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-md border cursor-pointer ${
                                      contraindication.severity === 'critical'
                                        ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30 animate-pulse'
                                        : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30'
                                    }`}
                                    title="مشاهده ملاحظات بیومکانیک آسیب"
                                  >
                                    <Icon name="alertTriangle" size={11} />
                                    <span>{contraindication.label}</span>
                                  </button>
                                )}
                              </div>

                              {ex.cue ? (
                                <div className="text-[10.5px] text-[var(--label-3)] mt-0.5">
                                  نکته: {ex.cue}
                                </div>
                              ) : catEx?.eq ? (
                                <div className="text-[10.5px] text-[var(--label-3)] mt-0.5">
                                  تجهیزات: {catEx.eq}
                                </div>
                              ) : null}

                              {/* Inter-Exercise Rest Cue for Superset */}
                              {isSuperset && (
                                <div className="text-[9.5px] text-purple-600 dark:text-purple-400 mt-0.5 font-bold flex items-center gap-1">
                                  <Icon name="bolt" size={11} />
                                  <span>انتقال سریع به حرکت بعدی (استراحت: {toPersianDigits(ex.interExerciseRestSec || 10)} ثانیه)</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Sets & Superset Order with Integrated Dropdown */}
                        <td className="p-2 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <WorkoutSetSchemePicker
                              mode="input"
                              type="number"
                              value={ex.sets}
                              onChange={val => onUpdateExerciseField(ex.id, 'sets', val)}
                              onSelect={scheme => handleApplySetScheme(ex.id, scheme)}
                              inputWidth="w-12"
                              placeholder="ست"
                            />
                            {/* Superset Toggle Button */}
                            <button
                              type="button"
                              onClick={() => handleToggleSuperset(ex, 'A')}
                              className={`p-1 rounded-md text-[10px] font-bold border transition-colors cursor-pointer shrink-0 ${
                                isSuperset
                                  ? 'bg-purple-600 text-white border-purple-600'
                                  : 'bg-[var(--surface-2)] text-[var(--label-3)] border-[var(--sep)] hover:text-purple-600'
                              }`}
                              title={isSuperset ? 'خروج از سوپرست' : 'باندل کردن به عنوان سوپرست (A1/A2)'}
                            >
                              SS
                            </button>
                          </div>
                        </td>

                        {/* Reps with Integrated Dropdown */}
                        <td className="p-2 text-center">
                          <WorkoutSetSchemePicker
                            mode="input"
                            value={ex.reps}
                            onChange={val => onUpdateExerciseField(ex.id, 'reps', val)}
                            onSelect={scheme => handleApplySetScheme(ex.id, scheme)}
                            inputWidth="w-28"
                            placeholder="تکرار"
                          />
                        </td>

                        {/* RPE */}
                        <td className="p-2 text-center">
                          <input
                            type="text"
                            value={ex.rpe}
                            onChange={e => onUpdateExerciseField(ex.id, 'rpe', e.target.value)}
                            className="w-12 text-center py-1 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] font-bold text-amber-600 dark:text-amber-400 focus:outline-none focus:border-amber-500"
                          />
                        </td>

                        {/* Rest Timer */}
                        <td className="p-2 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <input
                              type="number"
                              value={ex.restSec}
                              onChange={e => onUpdateExerciseField(ex.id, 'restSec', e.target.value)}
                              className="w-14 text-center py-1 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] font-mono text-[var(--label)] focus:outline-none focus:border-amber-500"
                            />
                            <span className="text-[10px] text-[var(--label-3)]">ثانیه</span>
                          </div>
                        </td>

                        {/* Target Load & 1RM Calculator */}
                        <td className="p-2 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <input
                              type="text"
                              value={ex.load}
                              placeholder="مثلاً 85kg"
                              onChange={e => onUpdateExerciseField(ex.id, 'load', e.target.value)}
                              className="w-24 text-center py-1 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] font-bold text-[var(--label)] focus:outline-none focus:border-amber-500"
                            />
                            {/* % 1RM Calculator trigger */}
                            <button
                              type="button"
                              onClick={() => setActiveOneRmCalc(activeOneRmCalc?.exId === ex.id ? null : { exId: ex.id, baseOneRm })}
                              className="p-1 px-1.5 rounded-md text-[10px] font-black bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/25 hover:bg-purple-500/25 cursor-pointer"
                              title="محاسبه‌گر بار بر پایه درصد 1RM"
                            >
                              %1RM
                            </button>
                          </div>

                          {/* 1RM Quick Presets Popover */}
                          {activeOneRmCalc?.exId === ex.id && (
                            <div className="mt-2 p-2 rounded-xl bg-[var(--surface)] border border-purple-500/30 shadow-lg text-[10px] space-y-1.5 z-10 relative">
                              <div className="flex items-center justify-between font-bold text-[var(--label-2)] border-b border-[var(--sep)] pb-1">
                                <span>پایه 1RM تخمینی: {baseOneRm}kg</span>
                                <button
                                  type="button"
                                  onClick={() => setActiveOneRmCalc(null)}
                                  className="text-rose-500 hover:text-rose-600 font-black"
                                >
                                  ×
                                </button>
                              </div>
                              <div className="grid grid-cols-3 gap-1">
                                {[65, 70, 75, 80, 85, 90].map(pct => {
                                  const kg = Math.round(((baseOneRm * pct) / 100) / 2.5) * 2.5
                                  return (
                                    <button
                                      key={pct}
                                      type="button"
                                      onClick={() => handleApply1RmPct(ex.id, pct, baseOneRm)}
                                      className="p-1 rounded bg-[var(--surface-2)] hover:bg-purple-600 hover:text-white border border-[var(--sep)] font-mono transition-colors cursor-pointer text-center"
                                    >
                                      {pct}٪ ({kg}k)
                                    </button>
                                  )
                                })}
                              </div>
                            </div>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="p-2 text-center">
                          <button
                            type="button"
                            onClick={() => onRemoveExercise(ex.id)}
                            className="p-1 rounded-md text-[var(--label-3)] hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer transition-colors"
                            title="حذف حرکت"
                          >
                            <Icon name="trash" size={13} />
                          </button>
                        </td>
                      </tr>
                    )
                  })}

                  {(!currentDay.exercises || currentDay.exercises.length === 0) && (
                    <tr>
                      <td colSpan={7} className="p-6 text-center text-xs text-[var(--label-3)]">
                        حرکتی برای این جلسه ثبت نشده است. روی «افزودن حرکت» کلیک کنید تا از ۱۰۰۰+ حرکت کاتالوگ اضافه نمایید.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards View */}
            <div className="block md:hidden space-y-3">
              {(currentDay.exercises || []).map((ex, exIdx) => {
                const catEx = EXIDX[ex.id]
                const contraindication = detectContraindication(ex.name, selectedTrainee?.notes)
                const isSuperset = ex.supersetGroup || ex.setType === 'superset'
                const baseOneRm = estimateOneRmBase(ex.name)

                return (
                  <div
                    key={ex.id || exIdx}
                    className={`p-3 rounded-2xl border transition-all text-start space-y-2.5 ${
                      isSuperset
                        ? 'bg-purple-500/5 border-purple-500/30'
                        : 'bg-[var(--surface-2)]/60 border-[var(--sep)]'
                    }`}
                  >
                    {/* Header Row */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {catEx ? (
                          <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0 border border-[var(--sep)] bg-[var(--surface)] flex items-center justify-center">
                            <Thumb ex={catEx} />
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded-lg shrink-0 border border-[var(--sep)] bg-amber-500/10 text-amber-600 flex items-center justify-center">
                            <Icon name="dumbbell" size={14} />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-extrabold text-[var(--label)] text-xs truncate">
                            {ex.name}
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                            {isSuperset && (
                              <span className="text-[9.5px] font-black px-1.5 py-0.2 rounded bg-purple-600 text-white">
                                سوپرست {ex.supersetGroup || 'A'}{ex.supersetOrder || '1'}
                              </span>
                            )}
                            {catEx?.t && (
                              <span className="text-[9.5px] px-1.5 py-0.2 rounded bg-[var(--surface)] text-[var(--label-2)] border border-[var(--sep)]">
                                {catEx.t}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleSuperset(ex, 'A')}
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold border transition-colors cursor-pointer ${
                            isSuperset
                              ? 'bg-purple-600 text-white border-purple-600'
                              : 'bg-[var(--surface)] text-[var(--label-3)] border-[var(--sep)]'
                          }`}
                        >
                          SS
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveExercise(ex.id)}
                          className="p-1 rounded text-[var(--label-3)] hover:text-rose-500 cursor-pointer"
                        >
                          <Icon name="trash" size={13} />
                        </button>
                      </div>
                    </div>

                    {/* Biomechanical Caution Alert on mobile */}
                    {contraindication && (
                      <button
                        type="button"
                        onClick={() => setActiveCautionModal({ exId: ex.id, exName: ex.name, ...contraindication })}
                        className={`w-full flex items-center gap-1.5 text-[10.5px] font-bold p-1.5 rounded-lg border text-start ${
                          contraindication.severity === 'critical'
                            ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30'
                            : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30'
                        }`}
                      >
                        <Icon name="alertTriangle" size={12} className="shrink-0" />
                        <span className="truncate">{contraindication.label}</span>
                      </button>
                    )}

                    {/* Suggested Set Scheme Picker for Mobile */}
                    <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[var(--surface)] border border-[var(--sep)]">
                      <span className="text-[10.5px] font-bold text-[var(--label-2)] flex items-center gap-1 shrink-0">
                        <Icon name="sparkles" size={12} className="text-emerald-500" />
                        <span>ست پیشنهادی:</span>
                      </span>
                      <WorkoutSetSchemePicker
                        value={ex.setScheme}
                        onSelect={scheme => handleApplySetScheme(ex.id, scheme)}
                      />
                    </div>

                    {/* Compact Inputs Grid */}
                    <div className="grid grid-cols-4 gap-1.5 text-[11px]">
                      <div className="p-1 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-center">
                        <span className="block text-[9.5px] text-[var(--label-3)] mb-0.5">ست</span>
                        <WorkoutSetSchemePicker
                          mode="input"
                          type="number"
                          value={ex.sets}
                          onChange={val => onUpdateExerciseField(ex.id, 'sets', val)}
                          onSelect={scheme => handleApplySetScheme(ex.id, scheme)}
                          inputWidth="w-full"
                          placeholder="ست"
                        />
                      </div>

                      <div className="p-1 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-center">
                        <span className="block text-[9.5px] text-[var(--label-3)] mb-0.5">تکرار</span>
                        <WorkoutSetSchemePicker
                          mode="input"
                          value={ex.reps}
                          onChange={val => onUpdateExerciseField(ex.id, 'reps', val)}
                          onSelect={scheme => handleApplySetScheme(ex.id, scheme)}
                          inputWidth="w-full"
                          placeholder="تکرار"
                        />
                      </div>

                      <div className="p-1.5 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-center">
                        <span className="block text-[9.5px] text-[var(--label-3)]">RPE</span>
                        <input
                          type="text"
                          value={ex.rpe}
                          onChange={e => onUpdateExerciseField(ex.id, 'rpe', e.target.value)}
                          className="w-full text-center font-bold text-amber-600 dark:text-amber-400 bg-transparent focus:outline-none"
                        />
                      </div>

                      <div className="p-1.5 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-center">
                        <span className="block text-[9.5px] text-[var(--label-3)]">استراحت</span>
                        <input
                          type="number"
                          value={ex.restSec}
                          onChange={e => onUpdateExerciseField(ex.id, 'restSec', e.target.value)}
                          className="w-full text-center font-mono font-bold text-[var(--label)] bg-transparent focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Target Load & 1RM Row on Mobile */}
                    <div className="flex items-center gap-1.5">
                      <div className="flex-1 flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--sep)]">
                        <span className="text-[10px] text-[var(--label-3)]">وزن هدف:</span>
                        <input
                          type="text"
                          value={ex.load}
                          placeholder="مثلاً 85kg"
                          onChange={e => onUpdateExerciseField(ex.id, 'load', e.target.value)}
                          className="text-left font-bold text-xs text-[var(--label)] bg-transparent focus:outline-none w-24"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveOneRmCalc(activeOneRmCalc?.exId === ex.id ? null : { exId: ex.id, baseOneRm })}
                        className="px-2.5 py-1.5 rounded-xl text-[10.5px] font-black bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/25 shrink-0"
                      >
                        %1RM
                      </button>
                    </div>

                    {/* Mobile 1RM popover */}
                    {activeOneRmCalc?.exId === ex.id && (
                      <div className="p-2 rounded-xl bg-[var(--surface)] border border-purple-500/30 shadow-md text-[10px] space-y-1.5">
                        <div className="flex items-center justify-between font-bold text-[var(--label-2)] border-b border-[var(--sep)] pb-1">
                          <span>پایه 1RM تخمینی: {baseOneRm}kg</span>
                          <button
                            type="button"
                            onClick={() => setActiveOneRmCalc(null)}
                            className="text-rose-500 font-black"
                          >
                            ×
                          </button>
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                          {[65, 70, 75, 80, 85, 90].map(pct => {
                            const kg = Math.round(((baseOneRm * pct) / 100) / 2.5) * 2.5
                            return (
                              <button
                                key={pct}
                                type="button"
                                onClick={() => handleApply1RmPct(ex.id, pct, baseOneRm)}
                                className="p-1 rounded bg-[var(--surface-2)] hover:bg-purple-600 hover:text-white border border-[var(--sep)] font-mono transition-colors text-center"
                              >
                                {pct}٪ ({kg}k)
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}

              {(!currentDay.exercises || currentDay.exercises.length === 0) && (
                <div className="p-6 text-center text-xs text-[var(--label-3)] rounded-xl border border-[var(--sep)] bg-[var(--surface-2)]/40">
                  حرکتی برای این جلسه ثبت نشده است. روی «افزودن حرکت» کلیک کنید.
                </div>
              )}
            </div>
          </div>
        )}

        {!currentDay && (
          <div className="text-center py-10 px-4 rounded-xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)]/50 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-600 mx-auto flex items-center justify-center text-xl">
              🏋️‍♂️
            </div>
            <h4 className="text-sm font-extrabold text-[var(--label)] m-0">
              هنوز جلسه‌ای برای این شاگرد طراحی نشده است
            </h4>
            <p className="text-xs text-[var(--label-3)] max-w-sm mx-auto">
              می‌توانید یک جلسه جدید ایجاد کنید یا از الگوهای استاندارد تمرینی (PPL، بالاتنه/پایین‌تنه) استفاده نمایید.
            </p>
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={onAddWorkoutDay}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white shadow-xs cursor-pointer"
              >
                <Icon name="plus" size={13} />
                <span>ایجاد اولین جلسه</span>
              </button>
              <button
                type="button"
                onClick={onOpenTemplateModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-2)] border border-[var(--sep)] text-[var(--label)] cursor-pointer"
              >
                <Icon name="sparkles" size={13} className="text-amber-500" />
                <span>استفاده از الگوهای آماده</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 3. Trainee Muscle Distribution & Biomechanics Heatmap Section (Placed after workout builder) */}
      {showMuscleReport && (
        <div className="pt-1">
          <TraineeMuscleAnalyticsSection
            selectedTrainee={selectedTrainee}
            activeDayIdx={activeDayIdx}
          />
        </div>
      )}

      {/* 4. Biomechanical Caution Modal / Sheet */}
      {activeCautionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-[var(--surface)] border border-rose-500/30 shadow-xl rounded-2xl p-5 w-full max-w-md space-y-4 text-start font-sans">
            <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
                <Icon name="alertTriangle" size={18} />
                <h3 className="text-sm font-extrabold m-0">
                  هشدار بیومکانیک آسیب: {activeCautionModal.exName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveCautionModal(null)}
                className="p-1 rounded-lg text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
              >
                <Icon name="x" size={16} />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-700 dark:text-rose-300 leading-relaxed space-y-2">
              <div className="font-bold flex items-center gap-1.5">
                <span>دسته‌بندی محدودیت:</span>
                <span className="underline">{activeCautionModal.label}</span>
              </div>
              <p className="m-0">{activeCautionModal.cue}</p>
            </div>

            <div className="text-xs text-[var(--label-3)] space-y-1">
              <div><strong>سوابق ثبت‌شده در پرونده:</strong> {selectedTrainee?.notes?.injuries || 'ندارد'}</div>
              <div><strong>پرهیزهای اعلامی مربی:</strong> {selectedTrainee?.notes?.prohibitedExercises || 'ندارد'}</div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--sep)]">
              <button
                type="button"
                onClick={() => setActiveCautionModal(null)}
                className="px-3.5 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs font-bold cursor-pointer"
              >
                بستن و بررسی مجدد
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateExerciseField(activeCautionModal.exId, 'cue', `ملاحظه مربی: با وزنه سبک و تمرکز بر قوس ایمن اجرا شود`)
                  setActiveCautionModal(null)
                }}
                className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-black shadow-xs cursor-pointer"
              >
                تایید مربی و افزودن نکته احتیاطی
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
