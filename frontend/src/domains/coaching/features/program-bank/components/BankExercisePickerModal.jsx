import { useState, useEffect, useMemo, useRef } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import BodyMap from '@shared/ui/charts/BodyMap.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { exerciseNameFor, t } from '@shared/lib/i18n/i18n.js'
import { CATALOGUE, searchExercises, allExercises } from '@domains/exercises/lib/exercises.js'
import { MUSCLE_NAME, musclesOf, partitionByPrimaryMuscle } from '@domains/exercises/lib/muscles.js'
import { Thumb } from '@domains/media/index.js'
import { useStore } from '@store/core/useStore.js'

const fa = toPersianDigits

const MUSCLE_TABS = [
  { id: 'all', label: 'همه عضلات' },
  { id: 'chest', label: 'سینه', bps: ['chest'], tgs: ['pectorals', 'upper chest', 'lower chest'] },
  { id: 'back', label: 'پشت و زیربغل', bps: ['back'], tgs: ['lats', 'upper back', 'spine', 'traps'] },
  { id: 'shoulders', label: 'سرشانه', bps: ['shoulders'], tgs: ['delts', 'anterior deltoid', 'lateral deltoid', 'posterior deltoid'] },
  { id: 'arms', label: 'بازو (جلو و پشت)', bps: ['upper arms', 'lower arms'], tgs: ['biceps', 'triceps', 'forearms', 'brachialis'] },
  { id: 'legs', label: 'پا و باسن', bps: ['upper legs', 'lower legs'], tgs: ['quads', 'hamstrings', 'glutes', 'calves', 'adductors', 'abductors'] },
  { id: 'core', label: 'شکم و فیله', bps: ['waist'], tgs: ['abs', 'obliques', 'lower back', 'core'] },
  { id: 'cardio', label: 'کاردیو و گرم‌کردن', bps: ['cardio', 'neck'], tgs: ['cardiovascular system'] },
]

export const ALL_EQUIPMENT_CHIPS = [
  { id: 'all', label: 'همه تجهیزات' },
  { id: 'barbell', label: 'هالتر', match: eq => eq === 'barbell' || eq === 'olympic barbell' },
  { id: 'dumbbell', label: 'دمبل', match: eq => eq === 'dumbbell' },
  { id: 'cable', label: 'سیم‌کش', match: eq => eq === 'cable' },
  { id: 'machine', label: 'دستگاه اهرمی', match: eq => eq === 'leverage machine' || (eq?.includes('machine') && eq !== 'smith machine') },
  { id: 'smith', label: 'دستگاه اسمیت', match: eq => eq === 'smith machine' },
  { id: 'bodyweight', label: 'وزن بدن', match: eq => eq === 'body weight' || eq === 'assisted' },
  { id: 'kettlebell', label: 'کتل‌بل', match: eq => eq === 'kettlebell' },
  { id: 'band', label: 'کش مقاومتی', match: eq => eq === 'band' || eq?.includes('band') },
  { id: 'cardio_apparatus', label: 'دستگاه هوازی', match: eq => eq === 'stationary bike' || eq === 'treadmill' || eq === 'elliptical' || eq === 'rower' || eq === 'skierg' },
  { id: 'ball', label: 'مدیسن‌بال / سوئیس‌بال', match: eq => eq?.includes('ball') },
  { id: 'roller', label: 'غلتک و چرخ شکم', match: eq => eq === 'roller' || eq === 'wheel roller' },
  { id: 'rope', label: 'طناب و بتل‌روپ', match: eq => eq === 'rope' || eq?.includes('rope') },
  { id: 'weighted', label: 'وزنه افزوده / جلیقه', match: eq => eq === 'weighted' },
]

export const muscleSlugToFa = slug => {
  if (!slug) return ''
  const map = {
    chest: 'سینه',
    'upper-back': 'پشت و زیربغل',
    deltoids: 'سرشانه',
    biceps: 'جلو بازو',
    triceps: 'پشت بازو',
    quadriceps: 'چهارسر ران',
    hamstring: 'همسترینگ',
    gluteal: 'عضلات باسن',
    calves: 'ساق پا',
    abs: 'عضلات شکم',
    obliques: 'پهلو و عضلات مورب',
    'lower-back': 'فیله کمر',
    trapezius: 'کول و بالای پشت',
    forearm: 'ساعد',
    serratus: 'دندانه‌ای قدامی',
    adductors: 'نزدیک‌کننده ران',
    'hip-flexors': 'خم‌کننده لگن',
    tibialis: 'جلوی ساق',
    'cardiovascular system': 'قلبی عروقی',
  }
  return map[slug] || t(MUSCLE_NAME[slug]) || slug
}

export const translateMuscle = tg => {
  if (!tg) return ''
  const map = {
    pectorals: 'سینه',
    'upper chest': 'بالاسینه',
    'lower chest': 'زیرسینه',
    lats: 'زیربغل',
    'upper back': 'بخش بالایی پشت',
    spine: 'فیله کمر',
    traps: 'کول',
    delts: 'سرشانه',
    'anterior deltoid': 'سرشانه جلو',
    'lateral deltoid': 'سرشانه میانی',
    'posterior deltoid': 'سرشانه پشت',
    biceps: 'جلو بازو',
    triceps: 'پشت بازو',
    forearms: 'ساعد',
    quads: 'چهارسر ران',
    hamstrings: 'همسترینگ',
    glutes: 'باسن',
    calves: 'ساق پا',
    abs: 'عضلات شکم',
    obliques: 'پهلو',
    'lower back': 'فیله کمر',
    'cardiovascular system': 'قلبی عروقی',
  }
  return map[tg] || t(tg) || tg
}

export const translateEquipment = eq => {
  if (!eq) return ''
  if (eq === 'barbell' || eq === 'olympic barbell') return 'هالتر'
  if (eq === 'dumbbell') return 'دمبل'
  if (eq === 'cable') return 'سیم‌کش'
  if (eq === 'body weight') return 'وزن بدن'
  if (eq === 'smith machine') return 'اسمیت'
  if (eq.includes('machine')) return 'دستگاه'
  if (eq === 'band') return 'کش تمرینی'
  if (eq === 'kettlebell') return 'کتل‌بل'
  if (eq === 'roller' || eq === 'wheel roller') return 'غلتک'
  if (eq.includes('ball')) return 'توپ'
  if (eq.includes('rope')) return 'طناب'
  return t(eq) || eq
}

const PAGE_SIZE = 36

export default function BankExercisePickerModal({
  isOpen,
  onClose,
  dayTitle = 'جلسه تمرینی',
  existingExerciseIds = [],
  onSelectExercise,
}) {
  const S = useStore(s => s.S)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedMuscleTab, setSelectedMuscleTab] = useState('all')
  const [selectedEquipment, setSelectedEquipment] = useState('all')
  const [showBodyMap, setShowBodyMap] = useState(false)
  const [selectedMapMuscle, setSelectedMapMuscle] = useState(null)
  const [justAddedIds, setJustAddedIds] = useState({})
  const [addedCount, setAddedCount] = useState(0)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const listTopRef = useRef(null)

  // Reset state on open
  useEffect(() => {
    if (!isOpen) return
    setSearchQuery('')
    setSelectedMuscleTab('all')
    setSelectedEquipment('all')
    setShowBodyMap(false)
    setSelectedMapMuscle(null)
    setJustAddedIds({})
    setAddedCount(0)
    setVisibleCount(PAGE_SIZE)
  }, [isOpen])

  // Handle ESC
  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = event => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onClose?.()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])

  // Coach custom exercises from trainer bank
  const coachCustomExs = useMemo(() => {
    const bank = S?.trainer?.bank || []
    return bank.filter(item => item?.kind === 'exercise').map(item => ({
      ...item.payload,
      isCoachExercise: true,
    }))
  }, [S?.trainer?.bank])

  const dynamicMuscleTabs = useMemo(() => {
    if (!coachCustomExs.length) return MUSCLE_TABS
    return [
      { id: 'all', label: 'همه عضلات' },
      { id: 'coach_custom', label: `⭐ اختصاصی مربی (${fa(coachCustomExs.length)})` },
      ...MUSCLE_TABS.slice(1),
    ]
  }, [coachCustomExs.length])

  // All catalog items including custom/server
  const fullCatalog = useMemo(() => {
    const list = allExercises(S)
    const base = Array.isArray(list) && list.length > 0 ? list : CATALOGUE
    if (!coachCustomExs.length) return base
    const seen = new Set(base.map(e => e.id))
    const extra = coachCustomExs.filter(e => e && e.id && !seen.has(e.id))
    return [...extra, ...base]
  }, [S, coachCustomExs])

  // Filtered exercises
  const filteredExercises = useMemo(() => {
    let list = fullCatalog

    // 0. Coach Custom Filter
    if (selectedMuscleTab === 'coach_custom') {
      list = list.filter(ex => ex.isCoachExercise || ex.coachId || coachCustomExs.some(c => c.id === ex.id))
    } else if (selectedMapMuscle) {
      // 1. Muscle Map Selection filter (highest priority when selected)
      list = list.filter(ex => {
        const m = musclesOf(ex)
        return Boolean(m && m[selectedMapMuscle] > 0)
      })
      const [movers, helpers] = partitionByPrimaryMuscle(list, [selectedMapMuscle])
      list = [...movers, ...helpers]
    } else if (selectedMuscleTab !== 'all') {
      // 2. Text Tab Filter (when map muscle not explicitly chosen)
      const tab = dynamicMuscleTabs.find(t => t.id === selectedMuscleTab)
      if (tab) {
        list = list.filter(ex => {
          const bpMatch = tab.bps && tab.bps.includes(ex.bp)
          const tgMatch = tab.tgs && (tab.tgs.includes(ex.tg) || (Array.isArray(ex.primaries) && ex.primaries.some(p => tab.tgs.includes(p))))
          return bpMatch || tgMatch
        })
      }
    }

    // 3. Equipment chip filter
    if (selectedEquipment !== 'all') {
      const chip = ALL_EQUIPMENT_CHIPS.find(c => c.id === selectedEquipment)
      if (chip?.match) {
        list = list.filter(ex => chip.match(ex.eq))
      }
    }

    // 4. Search query
    const q = searchQuery.trim()
    if (q) {
      list = searchExercises(list, q)
    }

    return list
  }, [fullCatalog, selectedMapMuscle, selectedMuscleTab, selectedEquipment, searchQuery])

  // Reset visible count on filter changes
  useEffect(() => {
    setVisibleCount(PAGE_SIZE)
    if (listTopRef.current) {
      listTopRef.current.scrollTop = 0
    }
  }, [searchQuery, selectedMuscleTab, selectedEquipment, selectedMapMuscle])

  const visibleExercises = useMemo(() => {
    return filteredExercises.slice(0, visibleCount)
  }, [filteredExercises, visibleCount])

  const handleAdd = exerciseId => {
    onSelectExercise?.(exerciseId)
    setJustAddedIds(prev => ({ ...prev, [exerciseId]: true }))
    setAddedCount(c => c + 1)
  }

  const handleMuscleMapPick = muscleSlug => {
    if (selectedMapMuscle === muscleSlug) {
      setSelectedMapMuscle(null)
    } else {
      setSelectedMapMuscle(muscleSlug)
      setSelectedMuscleTab('all')
    }
  }

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/70 p-2 backdrop-blur-sm select-text sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="بانک جامع کاتالوگ حرکات بیوپاد"
        tabIndex={-1}
        dir="rtl"
        onClick={event => event.stopPropagation()}
        className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] shadow-2xl font-sans text-start"
      >
        {/* Header */}
        <header className="flex items-center justify-between border-b border-[var(--sep)] bg-gradient-to-l from-amber-500/10 via-transparent to-transparent p-3.5 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <Icon name="dumbbell" size={20} />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="m-0 truncate text-xs font-black text-[var(--label)] sm:text-base">
                  بانک جامع حرکات کاتالوگ بیوپاد
                </h3>
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-black text-amber-700 dark:text-amber-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                  {fa(fullCatalog.length)} حرکت استاندارد
                </span>
                {addedCount > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-black text-emerald-700 dark:text-emerald-300">
                    <Icon name="check" size={11} />
                    {fa(addedCount)} حرکت افزوده شد
                  </span>
                )}
              </div>
              <p className="m-0 mt-0.5 truncate text-[11px] font-bold text-[var(--label-3)]">
                افزودن حرکت به: <span className="text-[var(--label)]">{dayTitle}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="بستن پنجره"
            className="bank-lift grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]"
          >
            <Icon name="xmark" size={16} />
          </button>
        </header>

        {/* Search & Filters */}
        <div className="space-y-2.5 border-b border-[var(--sep)] bg-[var(--surface-2)]/40 p-3 sm:px-6 sm:py-3.5">
          {/* Search box */}
          <div className="relative">
            <Icon
              name="magnifier"
              size={15}
              className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--label-3)]"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={event => setSearchQuery(event.target.value)}
              placeholder="جستجوی هوشمند حرکت (پرس سینه، اسکوات، دمبل، سرشانه، بارفیکس...)"
              className="h-10 w-full rounded-2xl border border-[var(--sep)] bg-[var(--surface)] pe-9 ps-9 text-xs font-bold text-[var(--label)] outline-none transition-colors focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="پاک کردن جستجو"
                className="absolute end-2 top-1/2 -translate-y-1/2 grid h-6 w-6 place-items-center rounded-lg text-[var(--label-3)] hover:text-[var(--label)]"
              >
                <Icon name="xmark" size={12} />
              </button>
            )}
          </div>

          {/* Muscle Category Tabs + Muscle Map Trigger */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
            {/* Visual Body Map Toggle Button */}
            <button
              type="button"
              onClick={() => setShowBodyMap(v => !v)}
              className={`bank-lift shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3 py-1 text-[11px] font-black transition-all ${
                showBodyMap || selectedMapMuscle
                  ? 'border border-amber-500 bg-amber-500 text-slate-950 shadow-sm shadow-amber-500/25'
                  : 'border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20'
              }`}
            >
              <Icon name="person" size={13} />
              <span>فیلتر با نقشه عضلات</span>
              {selectedMapMuscle && (
                <span className="rounded-full bg-slate-950/20 px-1.5 py-0.2 text-[9px]">
                  {muscleSlugToFa(selectedMapMuscle)}
                </span>
              )}
            </button>

            <span className="h-4 w-[1px] bg-[var(--sep)] shrink-0 mx-0.5" />

            {dynamicMuscleTabs.map(tab => {
              const active = selectedMuscleTab === tab.id && !selectedMapMuscle
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setSelectedMuscleTab(tab.id)
                    setSelectedMapMuscle(null)
                  }}
                  className={`bank-lift shrink-0 rounded-xl px-2.5 py-1 text-[11px] font-black transition-all ${
                    active
                      ? 'bg-amber-500 text-slate-950 shadow-sm shadow-amber-500/25'
                      : 'border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label)]'
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          {/* Body Map Expandable Panel */}
          {showBodyMap && (
            <div className="rounded-2xl border border-amber-500/30 bg-[var(--surface)] p-3 shadow-inner space-y-2">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-black text-[var(--label)] text-[11.5px]">نقشه آناتومی عضلات:</span>
                  <span className="text-[10.5px] text-[var(--label-3)]">
                    روی هر عضله در نمای روبرو یا پشت کلیک کنید.
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {selectedMapMuscle && (
                    <button
                      type="button"
                      onClick={() => setSelectedMapMuscle(null)}
                      className="text-[10px] font-black text-rose-500 hover:underline"
                    >
                      پاک کردن انتخاب ({muscleSlugToFa(selectedMapMuscle)})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowBodyMap(false)}
                    className="grid h-6 w-6 place-items-center rounded-lg text-[var(--label-3)] hover:text-[var(--label)]"
                  >
                    <Icon name="xmark" size={12} />
                  </button>
                </div>
              </div>

              <div className="flex justify-center py-1">
                <BodyMap
                  className="tappable max-h-52 w-full max-w-xs"
                  onMuscle={handleMuscleMapPick}
                  selected={selectedMapMuscle}
                />
              </div>

              {selectedMapMuscle && (
                <div className="flex items-center justify-between rounded-xl bg-amber-500/10 px-3 py-1.5 text-xs">
                  <span className="font-black text-amber-700 dark:text-amber-300">
                    عضله انتخاب‌شده روی نقشه: {muscleSlugToFa(selectedMapMuscle)}
                  </span>
                  <span className="text-[10.5px] font-bold text-[var(--label-2)]">
                    {fa(filteredExercises.length)} حرکت هدف
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Full Equipment Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto text-xs no-scrollbar pt-0.5">
            <span className="text-[10px] font-black text-[var(--label-3)] shrink-0 me-1">تجهیزات:</span>
            {ALL_EQUIPMENT_CHIPS.map(chip => {
              const active = selectedEquipment === chip.id
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setSelectedEquipment(chip.id)}
                  className={`bank-lift shrink-0 rounded-lg px-2.5 py-0.5 text-[10px] font-black transition-all ${
                    active
                      ? 'border border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300 shadow-xs'
                      : 'border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-3)] hover:text-[var(--label)]'
                  }`}
                >
                  {chip.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Results Info */}
        <div className="flex items-center justify-between border-b border-[var(--sep)] bg-[var(--surface)] px-4 py-2 sm:px-6 text-[10.5px] font-bold text-[var(--label-3)]">
          <div className="flex items-center gap-2">
            <span>
              نمایش {fa(visibleExercises.length)} از {fa(filteredExercises.length)} حرکت یافت‌شده
            </span>
            {selectedMapMuscle && (
              <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-amber-700 dark:text-amber-300 font-black">
                عضله نقشه: {muscleSlugToFa(selectedMapMuscle)}
              </span>
            )}
          </div>
          {(selectedMuscleTab !== 'all' || selectedEquipment !== 'all' || searchQuery || selectedMapMuscle) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('')
                setSelectedMuscleTab('all')
                setSelectedEquipment('all')
                setSelectedMapMuscle(null)
              }}
              className="text-amber-600 dark:text-amber-400 hover:underline"
            >
              حذف همه فیلترها
            </button>
          )}
        </div>

        {/* Exercise Grid / List */}
        <div
          ref={listTopRef}
          className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-5"
        >
          {visibleExercises.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--surface-2)] text-[var(--label-3)] mb-3">
                <Icon name="magnifier" size={22} />
              </div>
              <p className="m-0 text-xs font-black text-[var(--label-2)]">
                حرکتی مطابق با فیلترها و جستجوی شما پیدا نشد.
              </p>
              <p className="m-0 mt-1 text-[11px] text-[var(--label-3)]">
                عبارت جستجو را کوتاه کنید یا فیلتر عضلات و تجهیزات را به «همه» تغییر دهید.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('')
                  setSelectedMuscleTab('all')
                  setSelectedEquipment('all')
                  setSelectedMapMuscle(null)
                }}
                className="bank-lift mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-1.5 text-xs font-black text-amber-700 dark:text-amber-300"
              >
                نمایش همه حرکات
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleExercises.map(item => {
                const isAlreadyInDay = existingExerciseIds.includes(item.id)
                const isJustAdded = justAddedIds[item.id]
                const nameFa = exerciseNameFor(item) || item.n || item.name || 'حرکت ورزشی'
                const muscleText = translateMuscle(item.tg)
                const equipText = translateEquipment(item.eq)

                return (
                  <div
                    key={item.id}
                    className={`group flex items-center justify-between gap-2.5 rounded-2xl border p-2.5 transition-all ${
                      isJustAdded
                        ? 'border-emerald-500/40 bg-emerald-500/5'
                        : isAlreadyInDay
                          ? 'border-[var(--sep)] bg-[var(--surface-2)]/30'
                          : 'border-[var(--sep)] bg-[var(--surface-2)]/60 hover:border-amber-500/30 hover:bg-[var(--surface-2)]'
                    }`}
                  >
                    {/* Media Thumbnail */}
                    <div className="relative grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-[var(--sep)] bg-[var(--surface)]">
                      <Thumb ex={item} />
                    </div>

                    {/* Exercise Info */}
                    <div className="min-w-0 flex-1">
                      <h4 className="m-0 truncate text-xs font-black text-[var(--label)] group-hover:text-amber-600 dark:group-hover:text-amber-400">
                        {nameFa}
                      </h4>
                      <p className="m-0 mt-0.5 truncate text-[10px] font-medium text-[var(--label-3)]" dir="ltr">
                        {item.n || ''}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-1 text-[9px] font-extrabold">
                        {muscleText && (
                          <span className="rounded-md bg-amber-500/10 px-1.5 py-0.5 text-amber-700 dark:text-amber-300">
                            {muscleText}
                          </span>
                        )}
                        {equipText && (
                          <span className="rounded-md bg-[var(--surface)] px-1.5 py-0.5 text-[var(--label-3)] border border-[var(--sep)]">
                            {equipText}
                          </span>
                        )}
                        {(item.isCoachExercise || item.coachId || coachCustomExs.some(c => c.id === item.id)) && (
                          <span className="rounded-md bg-amber-500/15 px-1.5 py-0.5 text-amber-700 dark:text-amber-300 border border-amber-500/25">
                            اختصاصی مربی
                          </span>
                        )}
                        {isAlreadyInDay && !isJustAdded && (
                          <span className="rounded-md bg-blue-500/10 px-1.5 py-0.5 text-blue-600 dark:text-blue-400">
                            در برنامه
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Add Action Button */}
                    <button
                      type="button"
                      onClick={() => handleAdd(item.id)}
                      className={`bank-lift shrink-0 flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-black transition-all ${
                        isJustAdded
                          ? 'bg-emerald-500 text-white shadow-xs shadow-emerald-500/25'
                          : 'bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-xs shadow-amber-500/20'
                      }`}
                      aria-label={`افزودن ${nameFa} به برنامه`}
                    >
                      <Icon name={isJustAdded ? 'check' : 'plus'} size={12} />
                      <span className="text-[11px]">{isJustAdded ? 'اضافه شد' : 'افزودن'}</span>
                    </button>
                  </div>
                )
              })}
            </div>
          )}

          {/* Load More Button */}
          {visibleCount < filteredExercises.length && (
            <div className="mt-4 flex justify-center pb-2">
              <button
                type="button"
                onClick={() => setVisibleCount(c => c + PAGE_SIZE)}
                className="bank-lift inline-flex items-center gap-1.5 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-5 py-2 text-xs font-black text-[var(--label)] hover:border-amber-500/40"
              >
                <Icon name="chevron-down" size={13} />
                <span>نمایش حرکات بیشتر ({fa(filteredExercises.length - visibleCount)} حرکت باقی‌مانده)</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="flex items-center justify-between border-t border-[var(--sep)] bg-[var(--surface)] px-4 py-3 sm:px-6">
          <div className="text-[11px] font-bold text-[var(--label-3)]">
            {addedCount > 0 ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-black">
                {fa(addedCount)} حرکت به {dayTitle} اضافه شد.
              </span>
            ) : (
              <span>روی دکمه «افزودن» هر حرکت کلیک کنید.</span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="bank-lift inline-flex items-center gap-1.5 rounded-2xl bg-amber-500 px-5 py-2 text-xs font-black text-slate-950 shadow-md shadow-amber-500/20 hover:bg-amber-400"
          >
            <Icon name="check" size={14} />
            <span>تایید و بازگشت به روتین</span>
          </button>
        </footer>
      </div>
    </div>
  )
}
