import { useState, useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { getRoutineBankCatalog } from '../../../workout/lib/trial-plan.js'
import { SPORTS_DIET_PRESETS } from '../../../nutrition/lib/diet/sports-diet-presets.js'
import {
  SUPPLEMENT_STACKS,
  SUPPLEMENT_CATALOG,
  filterSupplements,
} from '../../../nutrition/lib/supplements/supplement-catalog.js'
import AssignToTraineeModal from './components/AssignToTraineeModal.jsx'
import BankPageHeader from './components/BankPageHeader.jsx'
import CreateCustomRoutineModal from './components/CreateCustomRoutineModal.jsx'
import TraineePlanComparisonEngine from './components/TraineePlanComparisonEngine.jsx'
import { STARTER_SPLITS as DEFAULT_STARTER_SPLITS } from './data/starter-splits.js'
import { buildAllInOneBundles } from './lib/program-bank-bundles.js'
import { COACH_BANK_BADGE, COACH_BANK_KINDS } from './lib/coach-bank-kinds.js'
import BundlesTab from './components/BundlesTab.jsx'
import WorkoutRoutinesTab from './components/WorkoutRoutinesTab.jsx'
import NutritionPresetsTab from './components/NutritionPresetsTab.jsx'
import SupplementStacksTab from './components/SupplementStacksTab.jsx'

export default function CoachProgramBankSection({
  bankKind = 'workout',
  traineesList = [],
  selectedTrainee = null,
  starterSplits = DEFAULT_STARTER_SPLITS,
  onApplyWorkoutPlan,
  onApplyDietPlan,
  onApplySupplements,
  onOpenTraineeDossier,
  coachWorkoutBank = [],
  onSaveToBank,
  onDeleteFromBank,
  toast = () => {},
}) {
  const kind = COACH_BANK_KINDS[bankKind] || COACH_BANK_KINDS.workout
  const effectiveSplits = (starterSplits && starterSplits.length > 0) ? starterSplits : DEFAULT_STARTER_SPLITS
  const [view, setView] = useState('bundles') // bundle page only: 'bundles' | 'compare'
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')

  // Modals state
  const [assignModalOpen, setAssignModalOpen] = useState(false)
  const [planToAssign, setPlanToAssign] = useState(null)
  const [createRoutineModalOpen, setCreateRoutineModalOpen] = useState(false)
  const [previewDetailItem, setPreviewDetailItem] = useState(null)

  // The coach's own routines come from the synced bank, not from this device's storage.
  const customRoutines = useMemo(
    () =>
      (coachWorkoutBank || []).map(record => ({
        id: record.id,
        title: record.title,
        desc: record.subtitle || 'الگوی تمرینی سفارشی مربی',
        category: 'custom',
        days: record.payload?.days || [],
        isCustom: true,
      })),
    [coachWorkoutBank]
  )

  // System routine catalog
  const routineBankCatalog = useMemo(() => {
    try {
      return getRoutineBankCatalog()
    } catch {
      return []
    }
  }, [])

  // Comprehensive 360-Degree Bundles
  const ALL_IN_ONE_BUNDLES = useMemo(() => buildAllInOneBundles(effectiveSplits), [effectiveSplits])

  // Filtered lists
  const filteredBundles = useMemo(() => {
    let list = ALL_IN_ONE_BUNDLES
    if (categoryFilter !== 'all') {
      list = list.filter(b => b.category === categoryFilter)
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      list = list.filter(
        b =>
          b.title.toLowerCase().includes(q) ||
          b.subtitle.toLowerCase().includes(q) ||
          b.badge.toLowerCase().includes(q)
      )
    }
    return list
  }, [ALL_IN_ONE_BUNDLES, categoryFilter, searchQuery])

  const allWorkoutSplits = useMemo(() => {
    const list = [
      ...customRoutines.map(r => ({ ...r, isCustom: true })),
      ...effectiveSplits.map(s => ({
        id: s.id,
        title: s.title,
        desc: s.desc,
        days: s.days,
        category: 'splits',
        isStarter: true,
      })),
      ...routineBankCatalog.map(rb => {
        const planRoutines = rb.plan?.routines || []
        const days = planRoutines.length > 0
          ? planRoutines.map((r, idx) => ({
              dayId: `d_${idx}`,
              title: r.name || `جلسه ${idx + 1}`,
              targetMuscles: r.name || 'عضلات هدف',
              exercises: (r.ex || []).map(e => ({
                id: e.id,
                name: e.name || `حرکت ${e.id}`,
                sets: e.sets,
                reps: String(e.reps),
              })),
            }))
          : (rb.rawRoutines || []).map((r, idx) => ({
              dayId: `d_${idx}`,
              title: r[1] || `جلسه ${idx + 1}`,
              targetMuscles: r[1] || 'عضلات هدف',
              exercises: (r[3] || []).map(e => ({
                id: e[0],
                name: `حرکت ${e[0]}`,
                sets: e[1],
                reps: String(e[2]),
              })),
            }))

        return {
          id: rb.key,
          title: rb.planTitleFa,
          desc: rb.planSubtitleFa,
          badge: rb.badgeFa,
          category: rb.category,
          isCatalog: true,
          days,
        }
      }),
    ]

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      return list.filter(
        item =>
          item.title?.toLowerCase().includes(q) ||
          item.desc?.toLowerCase().includes(q)
      )
    }
    return list
  }, [customRoutines, effectiveSplits, routineBankCatalog, searchQuery])

  const filteredDietPresets = useMemo(() => {
    let list = SPORTS_DIET_PRESETS
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      list = list.filter(
        d =>
          d.nameFa?.toLowerCase().includes(q) ||
          d.descriptionFa?.toLowerCase().includes(q) ||
          d.badgeFa?.toLowerCase().includes(q)
      )
    }
    return list
  }, [searchQuery])

  const filteredStacks = useMemo(() => {
    let list = SUPPLEMENT_STACKS
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      list = list.filter(
        s =>
          s.name?.toLowerCase().includes(q) ||
          s.desc?.toLowerCase().includes(q) ||
          s.target?.toLowerCase().includes(q)
      )
    }
    return list
  }, [searchQuery])

  const filteredSupplementCatalog = useMemo(() => {
    return filterSupplements(
      SUPPLEMENT_CATALOG,
      searchQuery,
      categoryFilter === 'all' ? 'all' : categoryFilter
    )
  }, [searchQuery, categoryFilter])

  // Handlers for Assigning
  const handleOpenAssignModal = (type, title, data) => {
    setPlanToAssign({ type, title, data })
    setAssignModalOpen(true)
  }

  const handleConfirmAssign = ({ traineeId, planItem, options }) => {
    const targetTrainee = traineesList.find(t => t.id === traineeId)
    const targetName = targetTrainee?.name || 'شاگرد'

    if (planItem.type === 'bundle') {
      const bundle = planItem.data
      if (options.includeWorkout && onApplyWorkoutPlan) {
        onApplyWorkoutPlan(traineeId, bundle.workout.data, bundle.workout.splitTitle)
      }
      if (options.includeDiet && onApplyDietPlan) {
        onApplyDietPlan(traineeId, {
          targetCalories: bundle.nutrition.targetKcal,
          proteinGrams: bundle.nutrition.proteinG,
          carbsGrams: bundle.nutrition.carbsG,
          fatsGrams: bundle.nutrition.fatG,
          title: bundle.nutrition.title,
        })
      }
      if (options.includeSupplements && onApplySupplements) {
        onApplySupplements(traineeId, bundle.supplements.items)
      }
      toast(`پکیج ۳۶۰ درجه «${bundle.title}» با موفقیت برای «${targetName}» اعمال شد!`)
    } else if (planItem.type === 'workout') {
      if (onApplyWorkoutPlan) {
        onApplyWorkoutPlan(traineeId, planItem.data.days, planItem.data.title)
      }
      toast(`برنامه تمرینی «${planItem.title}» برای «${targetName}» ذخیره شد.`)
    } else if (planItem.type === 'diet') {
      if (onApplyDietPlan) {
        const p = planItem.data
        onApplyDietPlan(traineeId, {
          targetCalories: p.targetKcalAvg,
          proteinGrams: p.proteinAvg,
          carbsGrams: p.carbsAvg,
          fatsGrams: p.fatAvg,
          title: p.nameFa,
          planDetails: p.generatePlan ? p.generatePlan('مربی بیوپاد') : null,
        })
      }
      toast(`الگوی رژیم «${planItem.title}» برای «${targetName}» ثبت شد.`)
    } else if (planItem.type === 'supplement') {
      if (onApplySupplements) {
        onApplySupplements(traineeId, planItem.data.supplements)
      }
      toast(`استک مکمل «${planItem.title}» روی پروتکل «${targetName}» اعمال شد.`)
    }

    if (onOpenTraineeDossier) {
      onOpenTraineeDossier(traineeId)
    }
  }

  const handleSaveCustomRoutine = newRoutine => {
    onSaveToBank?.({
      kind: 'workout',
      title: newRoutine.title,
      subtitle: newRoutine.desc,
      source: 'custom',
      payload: { days: newRoutine.days, split: newRoutine.title },
    })
    toast(`الگوی «${newRoutine.title}» در بانک برنامه تمرینی شما ذخیره شد.`)
  }

  const handleDeleteCustomRoutine = routineId => {
    onDeleteFromBank?.(routineId)
    toast('الگوی سفارشی از بانک شما حذف شد.')
  }

  const bankKpis =
    bankKind === 'workout'
      ? [{ icon: 'dumbbell', tile: 'bg-amber-500/15 text-amber-500', label: 'اسپلیت‌ها و روتین‌ها', value: allWorkoutSplits.length, suffix: 'برنامه تمرینی' }]
      : bankKind === 'diet'
        ? [{ icon: 'apple', tile: 'bg-emerald-500/15 text-emerald-500', label: 'الگوهای رژیم ورزشی', value: SPORTS_DIET_PRESETS.length, suffix: 'رژیم علمی ۷ روزه' }]
        : bankKind === 'supplement'
          ? [{ icon: 'bolt', tile: 'bg-purple-500/15 text-purple-500', label: 'استک و کاتالوگ مکمل', value: `${SUPPLEMENT_STACKS.length} استک + ${SUPPLEMENT_CATALOG.length} مکمل` }]
          : [
              { icon: 'rocket', tile: 'bg-indigo-500/15 text-indigo-500', label: 'پکیج‌های ۳۶۰°', value: ALL_IN_ONE_BUNDLES.length, suffix: 'پکیج کامل' },
              { icon: 'chart', tile: 'bg-indigo-500/15 text-indigo-500', label: 'شاگردان قابل مقایسه', value: traineesList.length, suffix: 'شاگرد' },
            ]

  const bankActions =
    bankKind === 'workout' ? (
      <button
        type="button"
        onClick={() => setCreateRoutineModalOpen(true)}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black text-white bg-indigo-600 hover:bg-indigo-500 shadow-md cursor-pointer transition-all"
      >
        <Icon name="plus" size={14} />
        <span>طراحی روتین تمرینی جدید</span>
      </button>
    ) : bankKind === 'bundle' ? (
      <div className="flex items-center gap-1 p-1 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)]">
        {[
          { id: 'bundles', label: 'پکیج‌های جامع ۳۶۰°', icon: 'rocket' },
          { id: 'compare', label: 'مقایسه هوشمند برنامه‌ها', icon: 'chart' },
        ].map(item => {
          const isView = view === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={`py-2 px-3 sm:px-4 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                isView
                  ? 'bg-[var(--surface)] text-[var(--label)] font-black shadow-xs border border-[var(--sep)] ring-2 ring-indigo-500/30'
                  : 'text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface)]/40'
              }`}
            >
              <Icon name={item.icon} size={14} className={isView ? 'text-indigo-500' : 'text-[var(--label-3)]'} />
              <span>{item.label}</span>
            </button>
          )
        })}
      </div>
    ) : null

  return (
    <div className="space-y-5 animate-[fadeIn_0.15s_ease-out]" dir="rtl">
      <BankPageHeader
        icon={kind.icon}
        title={kind.title}
        badge={COACH_BANK_BADGE}
        caption={kind.caption}
        kpis={bankKpis}
        actions={bankActions}
        searchQuery={searchQuery}
        onSearch={setSearchQuery}
        searchPlaceholder={kind.searchPlaceholder}
      />

      {bankKind === 'workout' && (
        <WorkoutRoutinesTab
          allWorkoutSplits={allWorkoutSplits}
          handleDeleteCustomRoutine={handleDeleteCustomRoutine}
          handleOpenAssignModal={handleOpenAssignModal}
          setPreviewDetailItem={setPreviewDetailItem}
        />
      )}

      {bankKind === 'diet' && (
        <NutritionPresetsTab
          filteredDietPresets={filteredDietPresets}
          handleOpenAssignModal={handleOpenAssignModal}
          setPreviewDetailItem={setPreviewDetailItem}
        />
      )}

      {bankKind === 'supplement' && (
        <SupplementStacksTab
          categoryFilter={categoryFilter}
          filteredStacks={filteredStacks}
          filteredSupplementCatalog={filteredSupplementCatalog}
          handleOpenAssignModal={handleOpenAssignModal}
          setCategoryFilter={setCategoryFilter}
          toast={toast}
        />
      )}

      {bankKind === 'bundle' && view === 'bundles' && (
        <BundlesTab
          filteredBundles={filteredBundles}
          handleOpenAssignModal={handleOpenAssignModal}
          setPreviewDetailItem={setPreviewDetailItem}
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

      {/* Item Details Preview Modal */}
      {previewDetailItem && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewDetailItem(null)}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs select-none"
          dir="rtl"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl bg-[var(--surface,#1c1c1e)] border border-[var(--sep)] text-[var(--label)] shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-[scaleUp_0.15s_ease-out]"
          >
            <div className="p-4 border-b border-[var(--sep)] flex items-center justify-between gap-3">
              <h3 className="text-sm sm:text-base font-black text-[var(--label)] m-0">
                جزئیات الگو: «{previewDetailItem.item.title || previewDetailItem.item.nameFa || previewDetailItem.item.name}»
              </h3>
              <button
                type="button"
                onClick={() => setPreviewDetailItem(null)}
                className="w-7 h-7 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto space-y-3">
              {previewDetailItem.type === 'workout' && (
                <div className="space-y-3">
                  {(previewDetailItem.item.days || []).map((d, idx) => (
                    <div key={idx} className="p-3 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--sep)] space-y-2">
                      <div className="text-xs font-black text-[var(--label)]">
                        {d.title || `روز ${toPersianDigits(idx + 1)}`} — {d.targetMuscles}
                      </div>
                      <div className="space-y-1">
                        {(d.exercises || []).map((ex, eIdx) => (
                          <div key={eIdx} className="text-xs flex items-center justify-between text-[var(--label-2)]">
                            <span>{toPersianDigits(eIdx + 1)}. {ex.name}</span>
                            <span>{toPersianDigits(ex.sets)} ست × {toPersianDigits(ex.reps)} تکرار</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {previewDetailItem.type === 'diet' && (
                <div className="space-y-3 text-xs leading-relaxed text-[var(--label-2)]">
                  <p>{previewDetailItem.item.descriptionFa}</p>
                  <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-300">
                    رژیم حاوی الگوهای ۵ وعده‌ای برای تمام ۷ روز هفته بر پایه پروتئین‌های باکیفیت و زمان‌بندی تخصصی قبل و بعد از تمرین ورزشی است.
                  </div>
                </div>
              )}

              {previewDetailItem.type === 'bundle' && (
                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 space-y-1">
                    <div className="font-black text-[var(--label)]">برنامه تمرینی پکیج:</div>
                    <div>{previewDetailItem.item.workout.splitTitle}</div>
                    <div className="text-[var(--label-3)]">{previewDetailItem.item.workout.desc}</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 space-y-1">
                    <div className="font-black text-[var(--label)]">رژیم تغذیه پکیج:</div>
                    <div>{previewDetailItem.item.nutrition.title} ({toPersianDigits(previewDetailItem.item.nutrition.targetKcal)} kcal)</div>
                    <div className="text-[var(--label-3)]">{previewDetailItem.item.nutrition.desc}</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 space-y-1">
                    <div className="font-black text-[var(--label)]">استک مکمل‌ها:</div>
                    <div>{previewDetailItem.item.supplements.title} ({toPersianDigits(previewDetailItem.item.supplements.items.length)} مکمل استاندارد)</div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-3 border-t border-[var(--sep)] flex justify-end">
              <button
                type="button"
                onClick={() => {
                  const it = previewDetailItem.item
                  const title = it.title || it.nameFa || it.name
                  setPreviewDetailItem(null)
                  handleOpenAssignModal(previewDetailItem.type, title, it)
                }}
                className="px-4 py-2 rounded-xl text-xs font-black text-white bg-indigo-600 hover:bg-indigo-500 cursor-pointer"
              >
                اعمال این برنامه به شاگرد
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <AssignToTraineeModal
        isOpen={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        planItem={planToAssign}
        traineesList={traineesList}
        onConfirmAssign={handleConfirmAssign}
      />

      {bankKind === 'workout' && (
        <CreateCustomRoutineModal
          isOpen={createRoutineModalOpen}
          onClose={() => setCreateRoutineModalOpen(false)}
          onSaveRoutine={handleSaveCustomRoutine}
        />
      )}
    </div>
  )
}
