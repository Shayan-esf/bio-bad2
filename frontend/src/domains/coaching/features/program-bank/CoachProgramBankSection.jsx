import { useEffect, useState, useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { getRoutineBankCatalog } from '../../../workout/lib/trial-plan.js'
import {
  SUPPLEMENT_CATALOG,
  filterSupplements,
} from '../../../nutrition/lib/supplements/supplement-catalog.js'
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
import {
  dietCardFromRecord,
  dietDraftFromRecord,
  supplementCardFromRecord,
  supplementDraftFromRecord,
} from './lib/public-program-bank.js'
import BundlesTab from './components/BundlesTab.jsx'
import WorkoutRoutinesTab from './components/WorkoutRoutinesTab.jsx'
import NutritionPresetsTab from './components/NutritionPresetsTab.jsx'
import SupplementStacksTab from './components/SupplementStacksTab.jsx'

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
  coachDietBank = [],
  coachSupplementBank = [],
  onSaveToBank,
  onUpdateBankItem,
  onDeleteFromBank,
  toast = () => {},
}) {
  const kind = COACH_BANK_KINDS[bankKind] || COACH_BANK_KINDS.workout
  const effectiveSplits = (starterSplits && starterSplits.length > 0) ? starterSplits : DEFAULT_STARTER_SPLITS
  const [view, setView] = useState('bundles') // bundle page only: 'bundles' | 'compare'
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sortBy, setSortBy] = useState('default')
  const [sourceFilter, setSourceFilter] = useState('all') // diet/supplement: 'all' | 'public' | 'custom'

  // Modals state
  const [assignModalOpen, setAssignModalOpen] = useState(false)
  const [planToAssign, setPlanToAssign] = useState(null)
  const [createRoutineModalOpen, setCreateRoutineModalOpen] = useState(false)
  const [designerSeed, setDesignerSeed] = useState(null)
  const [dietDesigner, setDietDesigner] = useState(null) // null = closed | { initial: draft | null }
  const [stackDesigner, setStackDesigner] = useState(null)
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
  // shipped seeds as the offline fallback. Workout/bundle pages keep their own catalogs.
  const publicBank = usePublicProgramBank(bankKind)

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
    if (sortBy === 'title') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title, 'fa'))
    }
    return list
  }, [ALL_IN_ONE_BUNDLES, categoryFilter, searchQuery, sortBy])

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
  }, [customRoutines, effectiveSplits, routineBankCatalog, searchQuery, sortBy])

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
  const handleDeleteCustomDiet = dietId => deleteCustomItem(coachDietBank, dietId)
  const handleDeleteCustomStack = stackId => deleteCustomItem(coachSupplementBank, stackId)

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

  // Diet/stack designers speak normalized drafts; the coach's copy lives in the synced bank.
  // A duplicate arrives without an id so saving creates a new record instead of patching.
  const openDietDesigner = (mode, item = null) => {
    if (mode === 'create' || !item) {
      setDietDesigner({ initial: null })
      return
    }
    const record = (coachDietBank || []).find(r => r.id === item.id)
    if (!record) return
    const draft = dietDraftFromRecord(record)
    if (mode === 'duplicate') {
      delete draft.id
      draft.title = `${draft.title} (کپی)`
    }
    setDietDesigner({ initial: draft })
  }

  const openStackDesigner = (mode, item = null) => {
    if (mode === 'create' || !item) {
      setStackDesigner({ initial: null })
      return
    }
    const record = (coachSupplementBank || []).find(r => r.id === item.id)
    if (!record) return
    const draft = supplementDraftFromRecord(record)
    if (mode === 'duplicate') {
      delete draft.id
      draft.title = `${draft.title} (کپی)`
    }
    setStackDesigner({ initial: draft })
  }

  const handleSaveCustomDiet = draft => {
    const subtitle = draft.descriptionFa?.trim() || 'الگوی رژیم سفارشی مربی'
    const payload = {
      badgeFa: draft.badgeFa,
      tag: draft.tag,
      descriptionFa: draft.descriptionFa,
      targetKcalAvg: draft.targetKcalAvg,
      proteinAvg: draft.proteinAvg,
      carbsAvg: draft.carbsAvg,
      fatAvg: draft.fatAvg,
      meals: draft.meals,
    }
    if (draft.id && onUpdateBankItem) {
      onUpdateBankItem(draft.id, { title: draft.title, subtitle, payload })
      toast(`رژیم «${draft.title}» در بانک شما به‌روزرسانی شد.`)
    } else {
      onSaveToBank?.({ kind: 'diet', title: draft.title, subtitle, source: 'custom', payload })
      toast(`رژیم «${draft.title}» در بانک رژیم‌های شما ذخیره شد.`)
    }
    setDietDesigner(null)
  }

  const handleSaveCustomStack = draft => {
    const subtitle = draft.desc?.trim() || 'استک مکمل سفارشی مربی'
    const payload = { desc: draft.desc, target: draft.target, supplements: draft.supplements }
    if (draft.id && onUpdateBankItem) {
      onUpdateBankItem(draft.id, { title: draft.title, subtitle, payload })
      toast(`استک «${draft.title}» در بانک شما به‌روزرسانی شد.`)
    } else {
      onSaveToBank?.({ kind: 'supplement', title: draft.title, subtitle, source: 'custom', payload })
      toast(`استک «${draft.title}» در بانک مکمل‌های شما ذخیره شد.`)
    }
    setStackDesigner(null)
  }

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
  const bankKpis =
    bankKind === 'workout'
      ? [
          { icon: 'dumbbell', tile: kpiTile, label: 'برنامه‌های بانک', value: customRoutines.length + effectiveSplits.length + routineBankCatalog.length, suffix: 'الگو' },
          { icon: 'pencil', tile: kpiTile, label: 'اختصاصی مربی', value: customRoutines.length, suffix: 'روتین' },
          { icon: 'calendar', tile: kpiTile, label: 'اسپلیت‌های پایه', value: effectiveSplits.length, suffix: 'اسپلیت' },
        ]
      : bankKind === 'diet'
        ? [
            { icon: 'crown', tile: kpiTile, label: 'بانک عمومی ادمین', value: allDietItems.filter(i => i.isPublic).length, suffix: 'رژیم منتشرشده' },
            { icon: 'pencil', tile: kpiTile, label: 'اختصاصی مربی', value: customDietItems.length, suffix: 'رژیم' },
            { icon: 'flame', tile: kpiTile, label: 'بازه کالری بانک', value: `${dietStats.minKcal}–${dietStats.maxKcal}`, suffix: 'kcal' },
          ]
        : bankKind === 'supplement'
          ? [
              { icon: 'crown', tile: kpiTile, label: 'بانک عمومی ادمین', value: allStackItems.filter(i => i.isPublic).length, suffix: 'استک منتشرشده' },
              { icon: 'pencil', tile: kpiTile, label: 'اختصاصی مربی', value: customSupplementItems.length, suffix: 'استک' },
              { icon: 'book', tile: kpiTile, label: 'کاتالوگ مکمل', value: SUPPLEMENT_CATALOG.length, suffix: 'مکمل' },
            ]
          : [
              { icon: 'rocket', tile: kpiTile, label: 'پکیج‌های ۳۶۰°', value: ALL_IN_ONE_BUNDLES.length, suffix: 'پکیج کامل' },
              { icon: 'person', tile: kpiTile, label: 'شاگردان قابل مقایسه', value: traineesList.length, suffix: 'شاگرد' },
              { icon: 'layers', tile: kpiTile, label: 'بخش‌های هر پکیج', value: 3, suffix: 'بخش هم‌زمان' },
            ]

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

  const sortOptions =
    bankKind === 'workout'
      ? [
          { id: 'default', label: 'پیش‌فرض' },
          { id: 'title', label: 'نام (الف تا ی)' },
          { id: 'days', label: 'بیشترین روز' },
        ]
      : bankKind === 'diet'
        ? [
            { id: 'default', label: 'پیش‌فرض' },
            { id: 'kcalAsc', label: 'کمترین کالری' },
            { id: 'kcalDesc', label: 'بیشترین کالری' },
            { id: 'protein', label: 'بیشترین پروتئین' },
          ]
        : bankKind === 'supplement'
          ? [
              { id: 'default', label: 'پیش‌فرض' },
              { id: 'name', label: 'نام (الف تا ی)' },
            ]
          : [
              { id: 'default', label: 'پیش‌فرض' },
              { id: 'title', label: 'نام (الف تا ی)' },
            ]

  const bankActions =
    bankKind === 'workout' ? (
      <button
        type="button"
        onClick={() => openDesigner('create')}
        className={`bank-lift inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-2xl px-4 text-xs font-black text-white shadow-md sm:w-auto ${kind.accent.solid}`}
      >
        <Icon name="plus" size={15} />
        <span>طراحی روتین تمرینی جدید</span>
      </button>
    ) : bankKind === 'diet' ? (
      <button
        type="button"
        onClick={() => openDietDesigner('create')}
        className={`bank-lift inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-2xl px-4 text-xs font-black text-white shadow-md sm:w-auto ${kind.accent.solid}`}
      >
        <Icon name="plus" size={15} />
        <span>طراحی رژیم غذایی جدید</span>
      </button>
    ) : bankKind === 'supplement' ? (
      <button
        type="button"
        onClick={() => openStackDesigner('create')}
        className={`bank-lift inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-2xl px-4 text-xs font-black text-white shadow-md sm:w-auto ${kind.accent.solid}`}
      >
        <Icon name="plus" size={15} />
        <span>طراحی استک مکمل جدید</span>
      </button>
    ) : bankKind === 'bundle' ? (
      <div className="flex w-full items-center gap-1 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-1 sm:w-auto">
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
              aria-pressed={isView}
              className={`bank-lift flex h-9 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-[11px] font-bold sm:flex-none ${
                isView
                  ? 'bg-[var(--surface)] font-black text-[var(--label)] shadow-sm ring-2 ring-indigo-500/30'
                  : 'text-[var(--label-2)] hover:text-[var(--label)]'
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

        {bankKind === 'workout' && (
          <WorkoutRoutinesTab
            allWorkoutSplits={allWorkoutSplits}
            handleDeleteCustomRoutine={handleDeleteCustomRoutine}
            handleEditCustomRoutine={item => openDesigner('edit', item)}
            handleDuplicateCustomRoutine={item => openDesigner('duplicate', item)}
            handleOpenAssignModal={handleOpenAssignModal}
            setPreviewDetailItem={setPreviewDetailItem}
            onCreateCustom={() => openDesigner('create')}
          />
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
            handleOpenAssignModal={handleOpenAssignModal}
            setPreviewDetailItem={setPreviewDetailItem}
            categoryFilter={categoryFilter}
            setCategoryFilter={setCategoryFilter}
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
      </div>

      <PreviewDetailSheet
        preview={previewDetailItem}
        onClose={() => setPreviewDetailItem(null)}
        onApply={(type, title, item) => {
          setPreviewDetailItem(null)
          handleOpenAssignModal(type, title, item)
        }}
      />

      {/* Modals */}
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
    </div>
  )
}
