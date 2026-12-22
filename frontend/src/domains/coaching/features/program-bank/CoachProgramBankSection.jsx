import { useEffect, useState, useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { getRoutineBankCatalog } from '../../../workout/lib/trial-plan.js'
import {
  SUPPLEMENT_CATALOG,
  SUPPLEMENT_STACKS,
  filterSupplements,
} from '../../../nutrition/lib/supplements/supplement-catalog.js'
import { SPORTS_DIET_PRESETS } from '../../../nutrition/lib/diet/sports-diet-presets.js'
import AssignToTraineeModal from './components/AssignToTraineeModal.jsx'
import BankPageHeader from './components/BankPageHeader.jsx'
import CreateCustomRoutineModal from './components/CreateCustomRoutineModal.jsx'
import CreateCustomDietModal from './components/CreateCustomDietModal.jsx'
import CreateCustomSupplementModal from './components/CreateCustomSupplementModal.jsx'
import PreviewDetailSheet from './components/PreviewDetailSheet.jsx'
import TraineePlanComparisonEngine from './components/TraineePlanComparisonEngine.jsx'
import { STARTER_SPLITS as DEFAULT_STARTER_SPLITS } from './data/starter-splits.js'
import { buildAllInOneBundles } from './lib/program-bank-bundles.js'
import { COACH_BANK_BADGE, COACH_BANK_KINDS } from './lib/coach-bank-kinds.js'
import { usePublicProgramBank } from './hooks/usePublicProgramBank.js'
import { usePublicBundles } from './hooks/usePublicBundles.js'
import {
  dietCardFromRecord,
  dietDraftFromRecord,
  supplementCardFromRecord,
  supplementDraftFromRecord,
} from './lib/public-program-bank.js'
import BundlesTab from './components/BundlesTab.jsx'
import WorkoutRoutinesTab from './components/WorkoutRoutinesTab.jsx'
import CoachCustomExercisesTab from './components/CoachCustomExercisesTab.jsx'
import CreateCustomExerciseModal from './components/CreateCustomExerciseModal.jsx'
import CreateCustomBundleModal from './components/CreateCustomBundleModal.jsx'
import NutritionPresetsTab from './components/NutritionPresetsTab.jsx'
import SupplementStacksTab from './components/SupplementStacksTab.jsx'
import { ExerciseDetail } from '@domains/exercises/index.js'
import { useUI } from '@store/ui/useUI.js'

import CoachProgramBankModals from './CoachProgramBankModals.jsx'
import { buildBundleDietOptions, buildBundleStackOptions, buildCatalogRoutines } from './program-bank-options.js'
import { buildBankKpis, buildSortOptions, CoachBankHeaderActions } from './CoachBankHeaderConfig.jsx'
import CoachProgramBankTabs from './CoachProgramBankTabs.jsx'
import { useProgramBankDesigners } from './useProgramBankDesigners.js'
const fa = toPersianDigits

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
  coachExerciseBank = [],
  coachDietBank = [],
  coachSupplementBank = [],
  coachBundleBank = [],
  onSaveToBank,
  onUpdateBankItem,
  onDeleteFromBank,
  toast = () => {},
}) {
  const kind = COACH_BANK_KINDS[bankKind] || COACH_BANK_KINDS.workout
  const effectiveSplits = (starterSplits && starterSplits.length > 0) ? starterSplits : DEFAULT_STARTER_SPLITS
  const [view, setView] = useState('bundles') // bundle page only: 'bundles' | 'compare'
  const [workoutSubTab, setWorkoutSubTab] = useState('routines') // 'routines' | 'exercises'
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sortBy, setSortBy] = useState('default')
  const [sourceFilter, setSourceFilter] = useState('all') // diet/supplement: 'all' | 'public' | 'custom'

  // Modals state
  const [assignModalOpen, setAssignModalOpen] = useState(false)
  const [planToAssign, setPlanToAssign] = useState(null)
  const [createRoutineModalOpen, setCreateRoutineModalOpen] = useState(false)
  const [designerSeed, setDesignerSeed] = useState(null)
  const [exerciseDesigner, setExerciseDesigner] = useState(null) // null = closed | { initial: item | null }
  const [dietDesigner, setDietDesigner] = useState(null) // null = closed | { initial: draft | null }
  const [stackDesigner, setStackDesigner] = useState(null)
  const [bundleDesigner, setBundleDesigner] = useState(null)
  const [previewDetailItem, setPreviewDetailItem] = useState(null)
  const [pendingUndo, setPendingUndo] = useState(null)

  // The delete snackbar is transient: it expires on its own so a stale restore can never
  // resurrect a record the coach deleted minutes ago in a different flow.
  useEffect(() => {
    if (!pendingUndo) return undefined
    const timer = setTimeout(() => setPendingUndo(null), 8000)
    return () => clearTimeout(timer)
  }, [pendingUndo])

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

  // The public half of the diet/supplement banks: admin-published server records, with the
  // shipped seeds as the offline fallback. The workout page keeps its own catalog; bundles add
  // the admin's published packages to the shipped ones.
  const publicBank = usePublicProgramBank(bankKind)
  const publicBundleBank = usePublicBundles()
  // The bundle builder mirrors the diet/supplement banks, so it reads their published halves too.
  const bundleDietSource = usePublicProgramBank(bankKind === 'bundle' ? 'diet' : null)
  const bundleStackSource = usePublicProgramBank(bankKind === 'bundle' ? 'supplement' : null)

  const customDietItems = useMemo(() => (coachDietBank || []).map(dietCardFromRecord), [coachDietBank])
  const customSupplementItems = useMemo(
    () => (coachSupplementBank || []).map(supplementCardFromRecord),
    [coachSupplementBank]
  )

  const allDietItems = useMemo(
    () => [...customDietItems, ...(bankKind === 'diet' ? publicBank.items : [])],
    [customDietItems, publicBank.items, bankKind]
  )
  const allStackItems = useMemo(
    () => [...customSupplementItems, ...(bankKind === 'supplement' ? publicBank.items : [])],
    [customSupplementItems, publicBank.items, bankKind]
  )

  // System routine catalog
  const routineBankCatalog = useMemo(() => {
    try {
      return getRoutineBankCatalog()
    } catch {
      return []
    }
  }, [])

  // Catalog splits are readable in the workout bank, so the bundle builder must offer them too.
  const catalogRoutines = useMemo(() => buildCatalogRoutines(routineBankCatalog), [routineBankCatalog])

  // Comprehensive 360-Degree Bundles: the shipped public catalog, the admin's published bundles
  // from the server, and the coach's own saves.
  const publicBundles = useMemo(() => {
    const adminBundles = (publicBundleBank.bundles || []).map(bundle => ({ ...bundle, isPublic: true }))
    const adminIds = new Set(adminBundles.map(bundle => bundle.id))
    const shipped = buildAllInOneBundles(effectiveSplits)
      .filter(bundle => !adminIds.has(bundle.id))
      .map(bundle => ({ ...bundle, isPublic: true }))
    return [...adminBundles, ...shipped]
  }, [effectiveSplits, publicBundleBank.bundles])

  const customBundles = useMemo(
    () =>
      (coachBundleBank || []).map(record => ({
        ...(record.payload || {}),
        id: record.id,
        title: record.title,
        subtitle: record.subtitle,
        isCustom: true,
      })),
    [coachBundleBank]
  )

  const allBundles = useMemo(() => [...customBundles, ...publicBundles], [customBundles, publicBundles])

  // Builder options: the coach's own records first, then the public library (published server
  // records and the shipped seeds), so a bundle can mix a custom routine with a public diet.
  const bundleWorkoutOptions = useMemo(
    () => [
      ...customRoutines.map(r => ({ id: r.id, title: r.title, days: r.days || [], desc: r.desc || '', source: 'custom' })),
      ...catalogRoutines.map(r => ({ id: r.id, title: r.title, days: r.days || [], desc: r.desc || '', source: 'public' })),
      ...effectiveSplits.map(s => ({ id: s.id, title: s.title, days: s.days || [], desc: s.desc || '', source: 'public' })),
    ],
    [customRoutines, catalogRoutines, effectiveSplits]
  )

  const bundleDietOptions = useMemo(
    () => buildBundleDietOptions({ coachDietBank, publicDietItems: bundleDietSource.items, dietPresets: SPORTS_DIET_PRESETS }),
    [coachDietBank, bundleDietSource.items]
  )

  const bundleStackOptions = useMemo(
    () => buildBundleStackOptions({ coachSupplementBank, publicStackItems: bundleStackSource.items, stacks: SUPPLEMENT_STACKS }),
    [coachSupplementBank, bundleStackSource.items]
  )

  // Filtered lists
  const filteredBundles = useMemo(() => {
    let list = allBundles
    if (sourceFilter === 'public') list = list.filter(b => b.isPublic)
    else if (sourceFilter === 'custom') list = list.filter(b => b.isCustom)
    if (categoryFilter !== 'all') {
      list = list.filter(b => b.category === categoryFilter)
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      list = list.filter(b =>
        `${b.title || ''} ${b.subtitle || ''} ${b.badge || ''}`.toLowerCase().includes(q)
      )
    }
    if (sortBy === 'title') {
      return [...list].sort((a, b) => (a.title || '').localeCompare(b.title || '', 'fa'))
    }
    return list
  }, [allBundles, sourceFilter, categoryFilter, searchQuery, sortBy])

  const allWorkoutSplits = useMemo(() => {
    let list = [
      ...customRoutines.map(r => ({ ...r, isCustom: true })),
      ...effectiveSplits.map(s => ({
        id: s.id,
        title: s.title,
        desc: s.desc,
        days: s.days,
        category: 'splits',
        isStarter: true,
      })),
      ...catalogRoutines,
    ]

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      list = list.filter(
        item =>
          item.title?.toLowerCase().includes(q) ||
          item.desc?.toLowerCase().includes(q)
      )
    }
    if (sortBy === 'title') {
      return [...list].sort((a, b) => (a.title || '').localeCompare(b.title || '', 'fa'))
    }
    if (sortBy === 'days') {
      return [...list].sort((a, b) => (b.days?.length || 0) - (a.days?.length || 0))
    }
    return list
  }, [customRoutines, effectiveSplits, catalogRoutines, searchQuery, sortBy])

  const filteredDietPresets = useMemo(() => {
    let list = allDietItems
    if (sourceFilter === 'public') list = list.filter(item => item.isPublic)
    else if (sourceFilter === 'custom') list = list.filter(item => item.isCustom)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      list = list.filter(
        d =>
          d.nameFa?.toLowerCase().includes(q) ||
          d.descriptionFa?.toLowerCase().includes(q) ||
          d.badgeFa?.toLowerCase().includes(q)
      )
    }
    if (sortBy === 'kcalAsc') return [...list].sort((a, b) => (a.targetKcalAvg || 0) - (b.targetKcalAvg || 0))
    if (sortBy === 'kcalDesc') return [...list].sort((a, b) => (b.targetKcalAvg || 0) - (a.targetKcalAvg || 0))
    if (sortBy === 'protein') return [...list].sort((a, b) => (b.proteinAvg || 0) - (a.proteinAvg || 0))
    return list
  }, [allDietItems, sourceFilter, searchQuery, sortBy])

  const filteredStacks = useMemo(() => {
    let list = allStackItems
    if (sourceFilter === 'public') list = list.filter(item => item.isPublic)
    else if (sourceFilter === 'custom') list = list.filter(item => item.isCustom)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      list = list.filter(
        s =>
          s.name?.toLowerCase().includes(q) ||
          s.desc?.toLowerCase().includes(q) ||
          s.target?.toLowerCase().includes(q)
      )
    }
    if (sortBy === 'name') return [...list].sort((a, b) => (a.name || '').localeCompare(b.name || '', 'fa'))
    return list
  }, [allStackItems, sourceFilter, searchQuery, sortBy])

  const filteredSupplementCatalog = useMemo(() => {
    const list = filterSupplements(
      SUPPLEMENT_CATALOG,
      searchQuery,
      categoryFilter === 'all' ? 'all' : categoryFilter
    )
    if (sortBy === 'name') {
      return [...list].sort((a, b) => (a.name || '').localeCompare(b.name || '', 'fa'))
    }
    return list
  }, [searchQuery, categoryFilter, sortBy])

  // Handlers for Assigning
  const handleOpenAssignModal = (type, title, data) => {
    setPlanToAssign({ type, title, data })
    setAssignModalOpen(true)
  }

  const applyPlanToTrainee = (traineeId, planItem, options) => {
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
    } else if (planItem.type === 'workout') {
      if (onApplyWorkoutPlan) {
        onApplyWorkoutPlan(traineeId, planItem.data.days, planItem.data.title)
      }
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
    } else if (planItem.type === 'supplement') {
      if (onApplySupplements) {
        onApplySupplements(traineeId, planItem.data.supplements)
      }
    }
  }

  const handleConfirmAssign = ({ traineeIds, planItem, options }) => {
    const ids = (traineeIds || []).filter(id => traineesList.some(t => t.id === id))
    if (!ids.length || !planItem) return
    ids.forEach(id => applyPlanToTrainee(id, planItem, options))

    // Bulk assign stays on the bank so the coach can keep working; only a single assign
    // jumps straight into the trainee's dossier.
    if (ids.length > 1) {
      toast(`«${planItem.title}» با موفقیت روی پرونده ${fa(ids.length)} شاگرد اعمال شد.`)
      return
    }

    const targetName = traineesList.find(t => t.id === ids[0])?.name || 'شاگرد'
    if (planItem.type === 'bundle') {
      toast(`پکیج ۳۶۰ درجه «${planItem.data.title}» با موفقیت برای «${targetName}» اعمال شد!`)
    } else if (planItem.type === 'workout') {
      toast(`برنامه تمرینی «${planItem.title}» برای «${targetName}» ذخیره شد.`)
    } else if (planItem.type === 'diet') {
      toast(`الگوی رژیم «${planItem.title}» برای «${targetName}» ثبت شد.`)
    } else if (planItem.type === 'supplement') {
      toast(`استک مکمل «${planItem.title}» روی پروتکل «${targetName}» اعمال شد.`)
    }
    if (onOpenTraineeDossier) {
      onOpenTraineeDossier(ids[0])
    }
  }

  const openDesigner = (mode, item = null) => {
    if (mode === 'create' || !item) {
      setDesignerSeed(null)
    } else {
      const record = (coachWorkoutBank || []).find(r => r.id === item.id)
      setDesignerSeed({
        initial: {
          ...(mode === 'edit' ? { id: item.id } : {}),
          title: mode === 'duplicate' ? `${item.title} (کپی)` : item.title,
          desc: record?.subtitle || '',
          category: record?.payload?.category || 'splits',
          days: item.days || [],
        },
      })
    }
    setCreateRoutineModalOpen(true)
  }

  const handleSaveCustomRoutine = newRoutine => {
    const payload = { days: newRoutine.days, split: newRoutine.title, category: newRoutine.category }
    if (newRoutine.id && onUpdateBankItem) {
      onUpdateBankItem(newRoutine.id, {
        title: newRoutine.title,
        subtitle: newRoutine.desc,
        payload,
      })
      toast(`الگوی «${newRoutine.title}» در بانک شما به‌روزرسانی شد.`)
    } else {
      onSaveToBank?.({
        kind: 'workout',
        title: newRoutine.title,
        subtitle: newRoutine.desc,
        source: 'custom',
        payload,
      })
      toast(`الگوی «${newRoutine.title}» در بانک برنامه تمرینی شما ذخیره شد.`)
    }
    setDesignerSeed(null)
  }

  const deleteCustomItem = (records, id) => {
    const record = (records || []).find(r => r.id === id) || null
    onDeleteFromBank?.(id)
    if (record) {
      setPendingUndo({ record, key: Date.now() })
    } else {
      toast('مورد سفارشی از بانک شما حذف شد.')
    }
  }

  const handleDeleteCustomRoutine = routineId => deleteCustomItem(coachWorkoutBank, routineId)
  const handleDeleteCustomExercise = exerciseId => deleteCustomItem(coachExerciseBank, exerciseId)
  const handleDeleteCustomDiet = dietId => deleteCustomItem(coachDietBank, dietId)
  const handleDeleteCustomStack = stackId => deleteCustomItem(coachSupplementBank, stackId)

  const openExerciseDesigner = (mode, item = null) => {
    if (mode === 'create' || !item) {
      setExerciseDesigner({ initial: null })
      return
    }
    const record = (coachExerciseBank || []).find(r => r.id === item.id) || item
    setExerciseDesigner({ initial: record })
  }

  const handleSaveCustomExercise = record => {
    if (record.id && onUpdateBankItem) {
      onUpdateBankItem(record.id, record)
      toast(`حرکت «${record.title}» در بانک اختصاصی شما به‌روزرسانی شد.`)
    } else {
      onSaveToBank?.(record)
      toast(`حرکت «${record.title}» در بانک اختصاصی شما ذخیره شد.`)
    }
    setExerciseDesigner(null)
  }

  const handlePreviewCustomExercise = exercise => {
    useUI.getState().openSheet(close => <ExerciseDetail exercise={exercise} close={close} />)
  }

  const handleUndoDelete = () => {
    if (!pendingUndo) return
    const { record } = pendingUndo
    setPendingUndo(null)
    onSaveToBank?.({
      kind: record.kind || 'workout',
      title: record.title,
      subtitle: record.subtitle,
      source: record.source || 'custom',
      payload: record.payload,
    })
    toast(`الگوی «${record.title}» به بانک بازگردانده شد.`)
  }

  const {
    openDietDesigner,
    openStackDesigner,
    handleSaveCustomDiet,
    handleSaveCustomStack,
    openBundleDesigner,
    handleSaveCustomBundle,
  } = useProgramBankDesigners({
    coachDietBank,
    coachSupplementBank,
    coachBundleBank,
    setDietDesigner,
    setStackDesigner,
    setBundleDesigner,
    onSaveToBank,
    onUpdateBankItem,
    toast,
  })

  const handleDeleteCustomBundle = bundle => deleteCustomItem(coachBundleBank, bundle.id)

  const dietStats = useMemo(() => {
    if (!allDietItems.length) return { minKcal: 0, maxKcal: 0, avgProtein: 0 }
    const kcals = allDietItems.map(item => item.targetKcalAvg || 0)
    const protein = allDietItems.reduce((sum, item) => sum + (item.proteinAvg || 0), 0)
    return {
      minKcal: Math.min(...kcals),
      maxKcal: Math.max(...kcals),
      avgProtein: Math.round(protein / allDietItems.length),
    }
  }, [allDietItems])

  // A bundle may only import the sections it actually carries: offering an empty one would
  // confirm silently and leave the trainee's dossier unchanged.
  const availableSections = useMemo(() => {
    if (planToAssign?.type !== 'bundle') return { workout: true, diet: true, supplement: true }
    const data = planToAssign.data || {}
    return {
      workout: (data.workout?.data?.length || 0) > 0,
      diet: Boolean(data.nutrition?.targetKcal),
      supplement: (data.supplements?.items?.length || 0) > 0,
    }
  }, [planToAssign])

  const kpiTile = kind.accent.tile
  const exerciseList = coachExerciseBank || []
  const withMedia = exerciseList.filter(e => Boolean(e.payload?.gifUrl || e.payload?.media?.url)).length
  const withCues = exerciseList.filter(e => Boolean(e.payload?.cues || e.payload?.mistakes)).length

  const bankKpis = buildBankKpis({
    bankKind, workoutSubTab, kpiTile, exerciseList, withMedia, withCues,
    customRoutines, effectiveSplits, routineBankCatalog,
    allDietItems, customDietItems, dietStats,
    allStackItems, customSupplementItems,
    allBundles, customBundles, traineesList,
  })

  const resultCount =
    bankKind === 'workout'
      ? allWorkoutSplits.length
      : bankKind === 'diet'
        ? filteredDietPresets.length
        : bankKind === 'supplement'
          ? filteredStacks.length + filteredSupplementCatalog.length
          : view === 'bundles'
            ? filteredBundles.length
            : null

  const sortOptions = buildSortOptions(bankKind)

  const bankActions = (
    <CoachBankHeaderActions
      bankKind={bankKind}
      workoutSubTab={workoutSubTab}
      kind={kind}
      view={view}
      setView={setView}
      openExerciseDesigner={openExerciseDesigner}
      openDesigner={openDesigner}
      openDietDesigner={openDietDesigner}
      openStackDesigner={openStackDesigner}
      openBundleDesigner={openBundleDesigner}
    />
  )

  return (
    <div className="space-y-4" dir="rtl">
      {/* A filled opacity animation creates a stacking context, so it must not wrap the fixed overlays. */}
      <div className="bank-fade space-y-4">
        <BankPageHeader
          icon={kind.icon}
          title={kind.title}
          badge={COACH_BANK_BADGE}
          caption={kind.caption}
          accent={kind.accent}
          kpis={bankKpis}
          actions={bankActions}
          searchQuery={searchQuery}
          onSearch={setSearchQuery}
          searchPlaceholder={kind.searchPlaceholder}
          resultCount={resultCount}
          showSearch={bankKind !== 'bundle' || view === 'bundles'}
          sortOptions={sortOptions}
          sortBy={sortBy}
          onSort={setSortBy}
        />

        <CoachProgramBankTabs
          bankKind={bankKind}
          workoutSubTab={workoutSubTab}
          setWorkoutSubTab={setWorkoutSubTab}
          allWorkoutSplits={allWorkoutSplits}
          exerciseList={exerciseList}
          handleDeleteCustomRoutine={handleDeleteCustomRoutine}
          openDesigner={openDesigner}
          handleOpenAssignModal={handleOpenAssignModal}
          setPreviewDetailItem={setPreviewDetailItem}
          coachExerciseBank={coachExerciseBank}
          openExerciseDesigner={openExerciseDesigner}
          handleDeleteCustomExercise={handleDeleteCustomExercise}
          handlePreviewCustomExercise={handlePreviewCustomExercise}
          filteredDietPresets={filteredDietPresets}
          sourceFilter={sourceFilter}
          setSourceFilter={setSourceFilter}
          allDietItems={allDietItems}
          customDietItems={customDietItems}
          publicBank={publicBank}
          openDietDesigner={openDietDesigner}
          handleDeleteCustomDiet={handleDeleteCustomDiet}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          filteredStacks={filteredStacks}
          filteredSupplementCatalog={filteredSupplementCatalog}
          toast={toast}
          allStackItems={allStackItems}
          customSupplementItems={customSupplementItems}
          openStackDesigner={openStackDesigner}
          handleDeleteCustomStack={handleDeleteCustomStack}
          view={view}
          filteredBundles={filteredBundles}
          customBundles={customBundles}
          publicBundles={publicBundles}
          publicBundleBank={publicBundleBank}
          openBundleDesigner={openBundleDesigner}
          handleDeleteCustomBundle={handleDeleteCustomBundle}
          traineesList={traineesList}
          onApplyWorkoutPlan={onApplyWorkoutPlan}
          onApplyDietPlan={onApplyDietPlan}
          onApplySupplements={onApplySupplements}
          onOpenTraineeDossier={onOpenTraineeDossier}
        />
      </div>

      <PreviewDetailSheet
        preview={previewDetailItem}
        onClose={() => setPreviewDetailItem(null)}
        onApply={(type, title, item) => {
          setPreviewDetailItem(null)
          handleOpenAssignModal(type, title, item)
        }}
      />

      <CoachProgramBankModals
        bankKind={bankKind}
        assignModalOpen={assignModalOpen} setAssignModalOpen={setAssignModalOpen}
        planToAssign={planToAssign} traineesList={traineesList}
        handleConfirmAssign={handleConfirmAssign} availableSections={availableSections}
        createRoutineModalOpen={createRoutineModalOpen} setCreateRoutineModalOpen={setCreateRoutineModalOpen}
        designerSeed={designerSeed} setDesignerSeed={setDesignerSeed} effectiveSplits={effectiveSplits}
        handleSaveCustomRoutine={handleSaveCustomRoutine}
        exerciseDesigner={exerciseDesigner} setExerciseDesigner={setExerciseDesigner}
        handleSaveCustomExercise={handleSaveCustomExercise}
        dietDesigner={dietDesigner} setDietDesigner={setDietDesigner}
        handleSaveCustomDiet={handleSaveCustomDiet}
        stackDesigner={stackDesigner} setStackDesigner={setStackDesigner}
        handleSaveCustomStack={handleSaveCustomStack}
        bundleDesigner={bundleDesigner} setBundleDesigner={setBundleDesigner}
        handleSaveCustomBundle={handleSaveCustomBundle}
        bundleWorkoutOptions={bundleWorkoutOptions} bundleDietOptions={bundleDietOptions} bundleStackOptions={bundleStackOptions}
        pendingUndo={pendingUndo} handleUndoDelete={handleUndoDelete} setPendingUndo={setPendingUndo}
      />
    </div>
  )
}

