import { useState, useMemo, useEffect } from 'react'
import Icon from '../../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { getRoutineBankCatalog } from '../../../../lib/workout/trial-plan.js'
import { SPORTS_DIET_PRESETS } from '../../../../lib/diet/sports-diet-presets.js'
import { MEAL_COMBOS_BY_SLOT } from '../../../../lib/diet/diet-combos.js'
import {
  SUPPLEMENT_STACKS,
  SUPPLEMENT_CATALOG,
  SUPPLEMENT_CATEGORIES,
  filterSupplements,
  formatSupplementsForWhatsApp,
} from '../../../../lib/supplements/supplement-catalog.js'
import AssignToTraineeModal from './components/AssignToTraineeModal.jsx'
import CreateCustomRoutineModal from './components/CreateCustomRoutineModal.jsx'
import TraineePlanComparisonEngine from './components/TraineePlanComparisonEngine.jsx'
import { STARTER_SPLITS as DEFAULT_STARTER_SPLITS } from './data/starter-splits.js'

export default function CoachProgramBankSection({
  traineesList = [],
  selectedTrainee = null,
  starterSplits = DEFAULT_STARTER_SPLITS,
  onApplyWorkoutPlan,
  onApplyDietPlan,
  onApplySupplements,
  onApplyFullBundle,
  onOpenTraineeDossier,
  toast = () => {},
}) {
  const effectiveSplits = (starterSplits && starterSplits.length > 0) ? starterSplits : DEFAULT_STARTER_SPLITS
  const [activeSubTab, setActiveSubTab] = useState('bundles') // 'bundles' | 'workouts' | 'nutrition' | 'supplements'
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')

  // Modals state
  const [assignModalOpen, setAssignModalOpen] = useState(false)
  const [planToAssign, setPlanToAssign] = useState(null)
  const [createRoutineModalOpen, setCreateRoutineModalOpen] = useState(false)
  const [previewDetailItem, setPreviewDetailItem] = useState(null)

  // Custom persistent routines & items
  const [customRoutines, setCustomRoutines] = useState(() => {
    try {
      const stored = localStorage.getItem('biopad_coach_custom_routines')
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('biopad_coach_custom_routines', JSON.stringify(customRoutines))
    } catch {
      // ignore
    }
  }, [customRoutines])

  // System routine catalog
  const routineBankCatalog = useMemo(() => {
    try {
      return getRoutineBankCatalog()
    } catch {
      return []
    }
  }, [])

  // Comprehensive 360-Degree Bundles
  const ALL_IN_ONE_BUNDLES = useMemo(() => {
    return [
      {
        id: 'bundle_hypertrophy_dry',
        title: 'دوره ۸ هفته‌ای هایپرتروفی و حجم خشک تخصصی',
        subtitle: 'پکیج یکپارچه تمرین ۵ روزه PPL + رژیم ۲۶۵۰ کالری پرپروتئین + استک حجم خالص',
        category: 'hypertrophy',
        level: 'متوسط تا پیشرفته',
        duration: '۸ هفته',
        badge: 'پرطرفدارترین پکیج مربی',
        icon: 'rocket',
        color: 'from-blue-600 to-indigo-600',
        workout: {
          splitTitle: 'پوش / پول / لگز ۵ روزه تخصصی',
          daysCount: 5,
          desc: 'تمرین چرخشی عضلات فشاری، کششی و پایین‌تنه با اولویت رشد فیبرهای عضلانی',
          data: effectiveSplits[0]?.days || [],
        },
        nutrition: {
          title: 'رژیم افزایش حجم خالص و هایپرتروفی عضلانی',
          targetKcal: 2650,
          proteinG: 175,
          carbsG: 285,
          fatG: 65,
          desc: '۵ وعده غنی از سینه مرغ، سالمون، اوتمیل و پروتئین ایزوله',
          presetId: 'preset_lean_hypertrophy',
        },
        supplements: {
          title: 'استک حجم خشک و هایپرتروفی',
          items: SUPPLEMENT_STACKS[0]?.supplements || [],
        },
      },
      {
        id: 'bundle_cutting_shred',
        title: 'دوره ۱۲ هفته‌ای کات، تفکیک و چربی‌سوزی مسابقه‌ای',
        subtitle: 'تمرین ۴ روزه بالاتنه/پایین‌تنه + رژیم کسری کالری و پروتئین بالا + استک چربی‌سوز و ریکاوری',
        category: 'cutting',
        level: 'متوسط تا حرفه‌ای',
        duration: '۱۲ هفته',
        badge: 'حداکثر تفکیک عضلانی',
        icon: 'flame',
        color: 'from-rose-600 to-orange-600',
        workout: {
          splitTitle: 'بالاتنه / پایین‌تنه ۴ روزه قدرتی و تفکیکی',
          daysCount: 4,
          desc: 'تفکیک بالا و پایین تنه با حفظ حداکثری رکورد وزنه‌ها حین فاز کسری کالری',
          data: effectiveSplits[1]?.days || [],
        },
        nutrition: {
          title: 'رژیم کات، تفکیک عضلانی و مسابقات',
          targetKcal: 2150,
          proteinG: 195,
          carbsG: 165,
          fatG: 45,
          desc: 'پروتکل پروتئین بالا (۲.۴ گرم به ازای وزن بدن) با کربوهیدرات زمان‌بندی‌شده',
          presetId: 'preset_contest_prep_shred',
        },
        supplements: {
          title: 'استک کات و چربی‌سوزی حرفه‌ای',
          items: SUPPLEMENT_STACKS[1]?.supplements || [],
        },
      },
      {
        id: 'bundle_joint_health_strength',
        title: 'پکیج جامع بازتوانی مفاصل، قدرت پایه و ریکاوری',
        subtitle: 'تمرین ۳ روزه فول‌بادی با مفاصل ایمن + رژیم تعادل هورمونی + استک گلوتامین و جوینت ساپورت',
        category: 'wellness',
        level: 'مبتدی تا بازتوانی',
        duration: '۶ هفته',
        badge: 'ویژه مفاصل و سلامت',
        icon: 'shield',
        color: 'from-emerald-600 to-teal-600',
        workout: {
          splitTitle: 'فول‌بادی ۳ روزه کلاسیک با دامنه ایمن',
          daysCount: 3,
          desc: 'حرکات پایه کنترل‌شده با تمرکز بر ستون فقرات و زانوها',
          data: effectiveSplits[2]?.days || [],
        },
        nutrition: {
          title: 'رژیم ضدالتهاب و تعادل هورمونی ورزشی',
          targetKcal: 2350,
          proteinG: 150,
          carbsG: 250,
          fatG: 65,
          desc: 'سرشار از اسیدهای چرب امگا ۳، آنتی‌اکسیدان‌ها و سبزیجات برگ سبز',
          presetId: 'preset_plant_powered_strength',
        },
        supplements: {
          title: 'استک ریکاوری و مفاصل سنگین',
          items: SUPPLEMENT_STACKS[2]?.supplements || [],
        },
      },
      {
        id: 'bundle_athletic_power_keto',
        title: 'دوره ۸ هفته‌ای کتوژنیک هدفمند ورزشکاران (TKD)',
        subtitle: 'اسپلیت کلاسیک ۴ روزه بدنسازی + رژیم چربی بالا و کتو + استک پمپ و الکترولیت‌ها',
        category: 'keto',
        level: 'پیشرفته',
        duration: '۸ هفته',
        badge: 'متابولیسم کتوژنز',
        icon: 'bolt',
        color: 'from-amber-600 to-yellow-600',
        workout: {
          splitTitle: 'اسپلیت تفکیکی ۴ روزه هایپرتروفی کلاسیک',
          daysCount: 4,
          desc: 'تحریک حداکثری هایپرتروفی با حجم کنترل‌شده',
          data: effectiveSplits[1]?.days || [],
        },
        nutrition: {
          title: 'رژیم کتوژنیک ورزشکاران (TKD)',
          targetKcal: 2450,
          proteinG: 160,
          carbsG: 35,
          fatG: 185,
          desc: 'کتوژنیک هدفمند با ۷۵٪ کالری از چربی‌های سالم و مصرف کربوهیدرات محدود دور تمرین',
          presetId: 'preset_athletic_keto',
        },
        supplements: {
          title: 'استک پمپ و عملکرد پیش از تمرین',
          items: SUPPLEMENT_STACKS[3]?.supplements || [],
        },
      },
    ]
  }, [effectiveSplits])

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
    setCustomRoutines(prev => [newRoutine, ...prev])
    toast(`الگوی «${newRoutine.title}» در بانک برنامه‌های اختصاصی مربی ذخیره شد.`)
  }

  const handleDeleteCustomRoutine = routineId => {
    setCustomRoutines(prev => prev.filter(r => r.id !== routineId))
    toast('الگوی سفارشی از بانک حذف شد.')
  }

  return (
    <div className="space-y-5 animate-[fadeIn_0.15s_ease-out]" dir="rtl">
      {/* Top Banner & KPI Summary */}
      <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center text-xl shadow-lg shadow-indigo-500/25">
              <Icon name="bookmark" size={24} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-[var(--label)] m-0 flex items-center gap-2">
                <span>بانک برنامه‌های عمومی و کاتالوگ الگوها</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30">
                  بیوپاد کوچ پرو
                </span>
              </h2>
              <p className="text-xs text-[var(--label-2)] m-0 mt-0.5">
                مدیریت جامع روتین‌های تمرینی، رژیم‌های علمی ورزشی، استک‌های تخصصی مکمل و پکیج‌های آماده
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setActiveSubTab('compare')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                activeSubTab === 'compare'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm font-black'
                  : 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 border-indigo-500/25'
              }`}
            >
              <Icon name="chart" size={14} />
              <span>مقایسه هوشمند برنامه‌ها</span>
            </button>

            <button
              type="button"
              onClick={() => setCreateRoutineModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black text-white bg-indigo-600 hover:bg-indigo-500 shadow-md cursor-pointer transition-all"
            >
              <Icon name="plus" size={14} />
              <span>طراحی روتین تمرینی جدید</span>
            </button>
          </div>
        </div>

        {/* Quick KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--sep)] flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/15 text-indigo-500 flex items-center justify-center">
              <Icon name="rocket" size={16} />
            </div>
            <div>
              <div className="text-[11px] text-[var(--label-3)] font-bold">پکیج‌های ۳۶۰°</div>
              <div className="text-sm font-black text-[var(--label)]">
                {toPersianDigits(ALL_IN_ONE_BUNDLES.length)} پکیج کامل
              </div>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--sep)] flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center">
              <Icon name="dumbbell" size={16} />
            </div>
            <div>
              <div className="text-[11px] text-[var(--label-3)] font-bold">اسپلیت‌ها و روتین‌ها</div>
              <div className="text-sm font-black text-[var(--label)]">
                {toPersianDigits(allWorkoutSplits.length)} برنامه تمرینی
              </div>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--sep)] flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
              <Icon name="apple" size={16} />
            </div>
            <div>
              <div className="text-[11px] text-[var(--label-3)] font-bold">الگوهای رژیم ورزشی</div>
              <div className="text-sm font-black text-[var(--label)]">
                {toPersianDigits(SPORTS_DIET_PRESETS.length)} رژیم علمی ۷ روزه
              </div>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--sep)] flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-500 flex items-center justify-center">
              <Icon name="bolt" size={16} />
            </div>
            <div>
              <div className="text-[11px] text-[var(--label-3)] font-bold">استک و کاتالوگ مکمل</div>
              <div className="text-sm font-black text-[var(--label)]">
                {toPersianDigits(SUPPLEMENT_STACKS.length)} استک + {toPersianDigits(SUPPLEMENT_CATALOG.length)} مکمل
              </div>
            </div>
          </div>
        </div>

        {/* Sub-tab Switcher & Search Bar */}
        <div className="pt-2 border-t border-[var(--sep)] flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Sub-tabs Segmented Controls */}
          <div className="flex items-center gap-1 p-1 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] overflow-x-auto scrollbar-none">
            {[
              { id: 'bundles', label: 'پکیج‌های جامع ۳۶۰°', icon: 'rocket', count: ALL_IN_ONE_BUNDLES.length },
              { id: 'workouts', label: 'برنامه‌های تمرینی و حرکات', icon: 'dumbbell', count: allWorkoutSplits.length },
              { id: 'nutrition', label: 'رژیم‌ها و تغذیه ورزشی', icon: 'apple', count: SPORTS_DIET_PRESETS.length },
              { id: 'supplements', label: 'بانک مکمل‌ها و استک‌ها', icon: 'bolt', count: SUPPLEMENT_STACKS.length },
              { id: 'compare', label: 'مقایسه هوشمند برنامه‌ها', icon: 'chart', count: traineesList.length },
            ].map(tab => {
              const isActive = activeSubTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveSubTab(tab.id)
                    setCategoryFilter('all')
                  }}
                  className={`py-2 px-3 sm:px-4 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-[var(--surface)] text-[var(--label)] font-black shadow-xs border border-[var(--sep)] ring-2 ring-indigo-500/30'
                      : 'text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface)]/40'
                  }`}
                >
                  <Icon name={tab.icon} size={14} className={isActive ? 'text-indigo-500' : 'text-[var(--label-3)]'} />
                  <span>{tab.label}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[var(--surface-2)] text-[var(--label-3)]">
                    {toPersianDigits(tab.count)}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="جستجو در تمام الگوها و حرکات..."
              className="w-full ps-8 pe-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs font-bold text-[var(--label)] placeholder:text-[var(--label-3)] focus:outline-none focus:border-indigo-500 transition-colors"
            />
            <Icon
              name="magnifier"
              size={14}
              className="absolute start-2.5 top-1/2 -translate-y-1/2 text-[var(--label-3)] pointer-events-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute end-2.5 top-1/2 -translate-y-1/2 text-xs text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {/* SUBTAB 1: Comprehensive All-in-One Bundles */}
      {activeSubTab === 'bundles' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-[var(--label)] m-0 flex items-center gap-2">
              <Icon name="rocket" size={16} className="text-indigo-500" />
              <span>پکیج‌های جامع ۳۶۰ درجه (تمرین + رژیم + مکمل)</span>
            </h3>
            <span className="text-xs text-[var(--label-3)]">
              {toPersianDigits(filteredBundles.length)} پکیج آماده انتساب
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredBundles.map(bundle => (
              <div
                key={bundle.id}
                className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm hover:border-indigo-500/40 transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-2xl bg-gradient-to-tr ${bundle.color} text-white flex items-center justify-center shadow-md`}>
                        <Icon name={bundle.icon} size={20} />
                      </div>
                      <div>
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                          {bundle.badge}
                        </span>
                        <h4 className="text-sm sm:text-base font-black text-[var(--label)] m-0 mt-1">
                          {bundle.title}
                        </h4>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-[var(--label-2)] leading-relaxed m-0">
                    {bundle.subtitle}
                  </p>

                  {/* 3 Pillars Summary */}
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--sep)] text-xs">
                    <div className="p-2 rounded-xl bg-[var(--surface-2)]/60 border border-[var(--sep)] space-y-0.5">
                      <div className="text-[10px] text-amber-500 font-bold flex items-center gap-1">
                        <Icon name="dumbbell" size={11} />
                        <span>تمرین</span>
                      </div>
                      <div className="text-[11px] font-black text-[var(--label)] truncate">
                        {bundle.workout.splitTitle}
                      </div>
                      <div className="text-[10px] text-[var(--label-3)]">
                        {toPersianDigits(bundle.workout.daysCount)} روز در هفته
                      </div>
                    </div>

                    <div className="p-2 rounded-xl bg-[var(--surface-2)]/60 border border-[var(--sep)] space-y-0.5">
                      <div className="text-[10px] text-emerald-500 font-bold flex items-center gap-1">
                        <Icon name="apple" size={11} />
                        <span>رژیم</span>
                      </div>
                      <div className="text-[11px] font-black text-[var(--label)] truncate">
                        {toPersianDigits(bundle.nutrition.targetKcal)} kcal
                      </div>
                      <div className="text-[10px] text-[var(--label-3)]">
                        {toPersianDigits(bundle.nutrition.proteinG)}g پروتئین
                      </div>
                    </div>

                    <div className="p-2 rounded-xl bg-[var(--surface-2)]/60 border border-[var(--sep)] space-y-0.5">
                      <div className="text-[10px] text-purple-500 font-bold flex items-center gap-1">
                        <Icon name="bolt" size={11} />
                        <span>مکمل‌ها</span>
                      </div>
                      <div className="text-[11px] font-black text-[var(--label)] truncate">
                        {toPersianDigits(bundle.supplements.items.length)} مکمل
                      </div>
                      <div className="text-[10px] text-[var(--label-3)]">استک هدفمند</div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-2 border-t border-[var(--sep)] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewDetailItem({ type: 'bundle', item: bundle })}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold text-[var(--label-2)] hover:text-[var(--label)] bg-[var(--surface-2)] cursor-pointer"
                  >
                    مشاهده جزئیات
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenAssignModal('bundle', bundle.title, bundle)}
                    className="px-4 py-1.5 rounded-xl text-xs font-black text-white bg-indigo-600 hover:bg-indigo-500 shadow-sm cursor-pointer transition-all flex items-center gap-1.5"
                  >
                    <Icon name="check" size={13} />
                    <span>اعمال روی پرونده شاگرد</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 2: Workout Routines & Splits */}
      {activeSubTab === 'workouts' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-[var(--label)] m-0 flex items-center gap-2">
              <Icon name="dumbbell" size={16} className="text-amber-500" />
              <span>بانک برنامه‌ها و اسپلیت‌های تمرینی مربی</span>
            </h3>
            <span className="text-xs text-[var(--label-3)]">
              {toPersianDigits(allWorkoutSplits.length)} برنامه موجود
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {allWorkoutSplits.map((item, idx) => {
              const daysCount = item.days?.length || 0
              return (
                <div
                  key={item.id || idx}
                  className="p-4 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm hover:border-amber-500/40 transition-all flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
                          <Icon name="dumbbell" size={16} />
                        </div>
                        <h4 className="text-xs sm:text-sm font-black text-[var(--label)] m-0">
                          {item.title}
                        </h4>
                      </div>
                      {item.isCustom ? (
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/30">
                          اختصاصی مربی
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--surface-2)] text-[var(--label-3)]">
                          {toPersianDigits(daysCount)} روز
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-[var(--label-2)] m-0 line-clamp-2">
                      {item.desc || 'الگوی تمرینی مهندسی‌شده با حرکات کاتالوگ بیوپاد'}
                    </p>

                    {/* Days tags */}
                    <div className="flex items-center gap-1.5 flex-wrap pt-1">
                      {(item.days || []).slice(0, 4).map((d, dIdx) => (
                        <span
                          key={dIdx}
                          className="text-[10px] px-2 py-0.5 rounded-lg bg-[var(--surface-2)] text-[var(--label-2)] border border-[var(--sep)] truncate max-w-[120px]"
                        >
                          {d.title || `جلسه ${toPersianDigits(dIdx + 1)}`}
                        </span>
                      ))}
                      {daysCount > 4 && (
                        <span className="text-[10px] text-[var(--label-3)]">
                          +{toPersianDigits(daysCount - 4)} روز دیگر
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-2 border-t border-[var(--sep)] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPreviewDetailItem({ type: 'workout', item })}
                        className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-[var(--label-2)] hover:text-[var(--label)] bg-[var(--surface-2)] cursor-pointer"
                      >
                        حرکات
                      </button>
                      {item.isCustom && (
                        <button
                          type="button"
                          onClick={() => handleDeleteCustomRoutine(item.id)}
                          className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                          title="حذف از بانک"
                        >
                          <Icon name="trash" size={13} />
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenAssignModal('workout', item.title, item)}
                      className="px-3 py-1.5 rounded-xl text-xs font-black text-white bg-amber-600 hover:bg-amber-500 shadow-xs cursor-pointer transition-all flex items-center gap-1"
                    >
                      <Icon name="check" size={12} />
                      <span>اعمال به شاگرد</span>
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* SUBTAB 3: Nutrition & Diet Presets */}
      {activeSubTab === 'nutrition' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-[var(--label)] m-0 flex items-center gap-2">
              <Icon name="apple" size={16} className="text-emerald-500" />
              <span>بانک الگوهای رژیم ورزشی و تغذیه مربی (۷ روزه)</span>
            </h3>
            <span className="text-xs text-[var(--label-3)]">
              {toPersianDigits(filteredDietPresets.length)} رژیم تخصصی
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredDietPresets.map(preset => (
              <div
                key={preset.id}
                className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm hover:border-emerald-500/40 transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-600 text-white flex items-center justify-center text-xl shadow-md">
                        {preset.icon || '🥗'}
                      </div>
                      <div>
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                          {preset.badgeFa}
                        </span>
                        <h4 className="text-sm font-black text-[var(--label)] m-0 mt-1">
                          {preset.nameFa}
                        </h4>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-[var(--label-2)] leading-relaxed m-0">
                    {preset.descriptionFa}
                  </p>

                  {/* Macros Bar */}
                  <div className="grid grid-cols-4 gap-2 pt-2 border-t border-[var(--sep)] text-center">
                    <div className="p-2 rounded-xl bg-[var(--surface-2)]/60 border border-[var(--sep)]">
                      <div className="text-[10px] text-[var(--label-3)]">کالری روزانه</div>
                      <div className="text-xs font-black text-[var(--label)] mt-0.5">
                        {toPersianDigits(preset.targetKcalAvg)} kcal
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400">
                      <div className="text-[10px]">پروتئین</div>
                      <div className="text-xs font-black mt-0.5">
                        {toPersianDigits(preset.proteinAvg)}g
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400">
                      <div className="text-[10px]">کربوهیدرات</div>
                      <div className="text-xs font-black mt-0.5">
                        {toPersianDigits(preset.carbsAvg)}g
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400">
                      <div className="text-[10px]">چربی مفید</div>
                      <div className="text-xs font-black mt-0.5">
                        {toPersianDigits(preset.fatAvg)}g
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-2 border-t border-[var(--sep)] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewDetailItem({ type: 'diet', item: preset })}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold text-[var(--label-2)] hover:text-[var(--label)] bg-[var(--surface-2)] cursor-pointer"
                  >
                    برنامه ۷ روزه
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenAssignModal('diet', preset.nameFa, preset)}
                    className="px-4 py-1.5 rounded-xl text-xs font-black text-white bg-emerald-600 hover:bg-emerald-500 shadow-xs cursor-pointer transition-all flex items-center gap-1.5"
                  >
                    <Icon name="check" size={13} />
                    <span>اعمال رژیم روی شاگرد</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Frequent Meal Combos Section */}
          <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <Icon name="utensils" size={16} className="text-amber-500" />
              <h4 className="text-xs sm:text-sm font-black text-[var(--label)] m-0">
                کمبوهای آماده و سریع وعده‌های ورزشی (Iranian Athletic Combos)
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {(MEAL_COMBOS_BY_SLOT.breakfast || []).slice(0, 3).map((combo, idx) => (
                <div
                  key={combo.id || idx}
                  className="p-3 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--sep)] space-y-2"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-black text-[var(--label)]">{combo.title}</span>
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                      {combo.badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--label-2)] m-0">{combo.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 4: Supplements & Stacks */}
      {activeSubTab === 'supplements' && (
        <div className="space-y-5">
          {/* Stacks Header */}
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-[var(--label)] m-0 flex items-center gap-2">
              <Icon name="bolt" size={16} className="text-purple-500" />
              <span>استک‌های تخصصی مکمل‌های ورزشی بیوپاد</span>
            </h3>
            <span className="text-xs text-[var(--label-3)]">
              {toPersianDigits(filteredStacks.length)} استک استاندارد
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredStacks.map(stack => (
              <div
                key={stack.id}
                className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm hover:border-purple-500/40 transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-black text-[var(--label)] m-0">
                      {stack.name}
                    </h4>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/30">
                      {toPersianDigits(stack.supplements.length)} مکمل
                    </span>
                  </div>

                  <p className="text-xs text-[var(--label-2)] m-0">
                    {stack.target}
                  </p>

                  {/* Supplements items list */}
                  <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--sep)] space-y-1.5">
                    {stack.supplements.map((sup, sIdx) => (
                      <div
                        key={sIdx}
                        className="flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="font-bold text-[var(--label)] flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                          {sup.name}
                        </span>
                        <span className="text-[11px] text-[var(--label-3)]">
                          {sup.dosage} • {sup.timing}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-2 border-t border-[var(--sep)] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const text = formatSupplementsForWhatsApp(stack.supplements, 'شاگرد گرامی')
                      navigator.clipboard.writeText(text)
                      toast(`متن استک «${stack.name}» کپی شد.`)
                    }}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold text-[var(--label-2)] hover:text-[var(--label)] bg-[var(--surface-2)] cursor-pointer flex items-center gap-1"
                  >
                    <span>کپی پروتکل</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenAssignModal('supplement', stack.name, stack)}
                    className="px-4 py-1.5 rounded-xl text-xs font-black text-white bg-purple-600 hover:bg-purple-500 shadow-xs cursor-pointer transition-all flex items-center gap-1.5"
                  >
                    <Icon name="check" size={13} />
                    <span>اعمال استک به شاگرد</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Full Supplement Catalog 69 Items */}
          <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Icon name="shield" size={16} className="text-purple-500" />
                <h4 className="text-xs sm:text-sm font-black text-[var(--label)] m-0">
                  کاتالوگ جامع ۶۹ مکمل ورزشی و فیتنس با دوز و زمان‌بندی علمی
                </h4>
              </div>

              {/* Categories */}
              <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none">
                {SUPPLEMENT_CATEGORIES.map(cat => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryFilter(cat.id)}
                    className={`shrink-0 px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      categoryFilter === cat.id
                        ? 'bg-purple-600 text-white font-black'
                        : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-96 overflow-y-auto p-1">
              {filteredSupplementCatalog.map(item => (
                <div
                  key={item.id}
                  className="p-3 rounded-2xl bg-[var(--surface-2)]/50 border border-[var(--sep)] space-y-1 hover:border-purple-500/40 transition-colors"
                >
                  <div className="text-xs font-black text-[var(--label)] flex items-center justify-between">
                    <span>{item.name}</span>
                    <span className="text-[10px] text-[var(--label-3)] font-normal">
                      {item.defaultDosage}
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--label-2)]">
                    زمان: {item.defaultTiming}
                  </div>
                  <div className="text-[10px] text-[var(--label-3)] truncate">
                    طریقه: {item.defaultMethod}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 5: Specialized Auto Trainee Plan Comparison */}
      {activeSubTab === 'compare' && (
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

      <CreateCustomRoutineModal
        isOpen={createRoutineModalOpen}
        onClose={() => setCreateRoutineModalOpen(false)}
        onSaveRoutine={handleSaveCustomRoutine}
      />
    </div>
  )
}
