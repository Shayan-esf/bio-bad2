import { useState, useMemo } from 'react'
import { toPersianDigits } from '../../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../../lib/i18n/i18n.js'
import CardIcon from '../../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../../components/ui/Icon.jsx'
import { useStore } from '../../../../../store/core/useStore.js'
import { useUI } from '../../../../../store/ui/useUI.js'
import { motion, AnimatePresence } from 'framer-motion'
import {
  SUPPLEMENT_CATALOG,
  SUPPLEMENT_CATEGORIES,
  filterSupplements,
  QUICK_TIMING_PRESETS,
  QUICK_DOSAGE_PRESETS,
  QUICK_METHOD_PRESETS,
  groupSupplementsByTimingWindow,
  detectSupplementInteractions,
} from '../../../../../lib/supplements/supplement-catalog.js'
import { MEDICAL_SUPPLEMENTS_CATALOG } from '../../../../../lib/nutrition/nutrition.js'

export default function NutritionMedicalSupplementsSection({
  activeMedicalSupplements = [],
  dayLog = {},
  onToggleDayMedicalSupplement,
  onToggleActiveMedicalSupplement,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  // Coach-prescribed supplements from diet plan
  const coachPrescribed = useMemo(() => {
    return S?.dietPlan?.supplements || S?.nutrition?.prescribedSupplements || []
  }, [S?.dietPlan?.supplements, S?.nutrition?.prescribedSupplements])

  // Custom user supplements stored in targets.customSupplements
  const customSupplements = useMemo(() => {
    return S?.nutrition?.targets?.customSupplements || []
  }, [S?.nutrition?.targets?.customSupplements])

  // Modal State: "مکمل را انتخاب کنید..."
  const [isPickerOpen, setIsPickerOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  // Sub-modal for adding custom supplement
  const [isAddingCustom, setIsAddingCustom] = useState(false)
  const [customName, setCustomName] = useState('')
  const [customTiming, setCustomTiming] = useState('')
  const [customDosage, setCustomDosage] = useState('')
  const [customMethod, setCustomMethod] = useState('')

  const takenList = dayLog.medicalSupplements || []

  // Combine built-in medical supplements and all 69 supplement catalog items
  const unifiedCatalog = useMemo(() => {
    const list = [...SUPPLEMENT_CATALOG]
    MEDICAL_SUPPLEMENTS_CATALOG.forEach(med => {
      if (!list.some(s => s.name === med.title || s.id === med.id)) {
        list.push({
          id: med.id,
          name: med.title,
          category: 'health_joints',
          defaultDosage: med.dose,
          defaultTiming: med.timing,
          defaultMethod: 'همراه با آب',
          tag: 'درمانی',
          icon: med.icon || 'moon',
        })
      }
    })
    return list
  }, [])

  // Filtered catalog inside picker modal
  const filteredCatalog = useMemo(() => {
    return filterSupplements(unifiedCatalog, searchQuery, selectedCategory)
  }, [unifiedCatalog, searchQuery, selectedCategory])

  // Active items list: combining activeMedicalSupplements IDs, custom user supplements, and coach prescriptions
  const activeItems = useMemo(() => {
    const items = []

    // 1. Coach prescribed
    coachPrescribed.forEach((cs, idx) => {
      items.push({
        id: `coach_rx_${idx}_${cs.name}`,
        title: cs.name,
        dose: cs.dosage || 'طبق نسخه مربی',
        timing: cs.timing || 'طبق برنامه',
        method: cs.method || 'همراه با آب',
        isCoachPrescribed: true,
      })
    })

    // 2. Active from standard/medical catalogs
    activeMedicalSupplements.forEach(id => {
      const foundInUnified = unifiedCatalog.find(u => u.id === id)
      if (foundInUnified) {
        items.push({
          id: foundInUnified.id,
          title: foundInUnified.name,
          dose: foundInUnified.defaultDosage,
          timing: foundInUnified.defaultTiming,
          method: foundInUnified.defaultMethod,
          isCoachPrescribed: false,
        })
        return
      }
      const foundInMed = MEDICAL_SUPPLEMENTS_CATALOG.find(m => m.id === id)
      if (foundInMed) {
        items.push({
          id: foundInMed.id,
          title: foundInMed.title,
          dose: foundInMed.dose,
          timing: foundInMed.timing,
          method: 'همراه با آب',
          isCoachPrescribed: false,
        })
      }
    })

    // 3. User custom supplements
    customSupplements.forEach(cust => {
      items.push({
        id: cust.id,
        title: cust.name,
        dose: cust.dosage,
        timing: cust.timing,
        method: cust.method,
        isCoachPrescribed: false,
        isCustom: true,
      })
    })

    return items
  }, [coachPrescribed, activeMedicalSupplements, unifiedCatalog, customSupplements])

  const takenCount = activeItems.filter(m => takenList.includes(m.id)).length

  // Biological timing window grouping
  const groupedActiveItems = useMemo(() => {
    return groupSupplementsByTimingWindow(activeItems)
  }, [activeItems])

  // Scientific interactions & warnings
  const interactions = useMemo(() => {
    return detectSupplementInteractions(activeItems.map(a => ({ name: a.title, timing: a.timing })))
  }, [activeItems])

  // Handlers with Direct Profile Sync
  const handleToggleFromCatalog = sup => {
    const isAlreadyActive = activeMedicalSupplements.includes(sup.id)
    onToggleActiveMedicalSupplement(sup.id)

    // Direct synchronization to profile
    update(draft => {
      if (!draft.profile) draft.profile = {}
      if (!Array.isArray(draft.profile.supplements)) draft.profile.supplements = []
      if (isAlreadyActive) {
        draft.profile.supplements = draft.profile.supplements.filter(s => s !== sup.id && s !== sup.name)
      } else {
        if (!draft.profile.supplements.includes(sup.id)) {
          draft.profile.supplements.push(sup.id)
        }
      }
      draft.profile._ts = Date.now()
    })

    toast(
      isAlreadyActive
        ? `مکمل «${sup.name}» از روتین و پروفایل شما حذف شد.`
        : `مکمل «${sup.name}» به برنامه روزانه و پروفایل شما اضافه شد.`
    )
  }

  const handleSaveCustom = e => {
    e?.preventDefault()
    if (!customName.trim()) return

    const newCustom = {
      id: `usr_sup_${Date.now()}`,
      name: customName.trim(),
      timing: customTiming.trim() || 'روزانه',
      dosage: customDosage.trim() || '۱ وعده استاندارد',
      method: customMethod.trim() || 'همراه با آب',
    }

    update(draft => {
      if (!draft.nutrition) draft.nutrition = {}
      if (!draft.nutrition.targets) draft.nutrition.targets = {}
      if (!Array.isArray(draft.nutrition.targets.customSupplements)) {
        draft.nutrition.targets.customSupplements = []
      }
      draft.nutrition.targets.customSupplements.push(newCustom)

      // Direct synchronization to profile
      if (!draft.profile) draft.profile = {}
      if (!Array.isArray(draft.profile.supplements)) {
        draft.profile.supplements = []
      }
      if (!draft.profile.supplements.includes(newCustom.name)) {
        draft.profile.supplements.push(newCustom.name)
      }
      if (!Array.isArray(draft.profile.prescribedSupplements)) {
        draft.profile.prescribedSupplements = []
      }
      draft.profile.prescribedSupplements.push(newCustom)
      draft.profile._ts = Date.now()
    })

    toast(`مکمل سفارشی «${newCustom.name}» در پروفایل و صفحه مکمل‌ها با موفقیت ثبت شد.`)
    setCustomName('')
    setCustomTiming('')
    setCustomDosage('')
    setCustomMethod('')
    setIsAddingCustom(false)
  }

  const handleRemoveCustom = customId => {
    update(draft => {
      let removedName = ''
      if (draft.nutrition?.targets?.customSupplements) {
        const found = draft.nutrition.targets.customSupplements.find(c => c.id === customId)
        removedName = found?.name || ''
        draft.nutrition.targets.customSupplements = draft.nutrition.targets.customSupplements.filter(
          c => c.id !== customId
        )
      }
      if (draft.profile?.supplements && removedName) {
        draft.profile.supplements = draft.profile.supplements.filter(s => s !== customId && s !== removedName)
      }
      if (draft.profile?.prescribedSupplements) {
        draft.profile.prescribedSupplements = draft.profile.prescribedSupplements.filter(s => s.id !== customId)
      }
      if (draft.profile) draft.profile._ts = Date.now()
    })
    toast('مکمل سفارشی از برنامه و پروفایل حذف شد.')
  }

  // Batch toggle all items in a timing window
  const handleBatchToggleWindow = itemsInWindow => {
    const uncompleted = itemsInWindow.filter(item => !takenList.includes(item.id))
    if (uncompleted.length > 0) {
      uncompleted.forEach(item => {
        onToggleDayMedicalSupplement(item.id)
      })
      toast(`مصرف ${toPersianDigits(uncompleted.length)} مکمل این وعده با یک کلیک ثبت شد.`)
    } else {
      itemsInWindow.forEach(item => {
        onToggleDayMedicalSupplement(item.id)
      })
      toast('وضعیت مصرف مکمل‌های این وعده تغییر یافت.')
    }
  }

  return (
    <div className="card purple p-4 sm:p-5 mb-5 rounded-3xl bg-[var(--surface)] border border-purple-500/20 shadow-xs relative overflow-hidden backdrop-blur-xs text-start select-text">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="sparkles" tone="purple" size="md" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm sm:text-base font-black text-[var(--label)] flex items-center gap-2 flex-wrap">
              <span>{isFa ? 'برنامه و رهگیری مکمل‌های ورزشی و دارویی' : 'Athletic & Health Supplements'}</span>
              <span className="px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-400 text-[10px] font-mono">
                {toPersianDigits(activeItems.length)} مکمل
              </span>
            </h3>
            <p className="m-0 text-[11px] text-[var(--label-2)] mt-0.5">
              {activeItems.length === 0
                ? isFa
                  ? 'بانک ۶۹ تایی مکمل‌ها با دوز و روش مصرف علمی'
                  : 'Full 69-supplement bank with timings & dosages'
                : isFa
                ? `${toPersianDigits(takenCount)} از ${toPersianDigits(activeItems.length)} مکمل امروز مصرف شد`
                : `${takenCount} of ${activeItems.length} taken today`}
            </p>
          </div>
        </div>

        {/* Action Button: Opens Modal "مکمل را انتخاب کنید..." */}
        <button
          type="button"
          onClick={() => setIsPickerOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-black cursor-pointer transition-all shadow-xs active:scale-95"
        >
          <Icon name="plus" size={12} />
          <span>{isFa ? 'مکمل را انتخاب کنید...' : 'Choose Supplement...'}</span>
        </button>
      </div>

      {/* Empty State */}
      {activeItems.length === 0 ? (
        <div className="p-5 rounded-2xl bg-purple-500/5 border border-dashed border-purple-500/30 text-center space-y-2.5">
          <div className="w-9 h-9 rounded-xl bg-purple-500/15 text-purple-500 flex items-center justify-center mx-auto text-lg">
            💊
          </div>
          <div className="text-xs font-bold text-[var(--label)]">
            هنوز مکملی به روتین روزانه خود اضافه نکرده‌اید.
          </div>
          <p className="text-[11px] text-[var(--label-3)] max-w-sm mx-auto">
            با زدن دکمه «مکمل را انتخاب کنید...» از میان ۶۹ مکمل استاندارد (پروتئین وی، کراتین، ویتامین‌ها و...) مکمل‌های دلخواه را اضافه کنید.
          </p>
          <button
            type="button"
            onClick={() => setIsPickerOpen(true)}
            className="px-4 py-1.5 rounded-xl bg-purple-600 text-white text-xs font-bold cursor-pointer hover:bg-purple-500 transition-colors inline-flex items-center gap-1.5"
          >
            <Icon name="sparkles" size={13} />
            <span>جست و جوی مکمل</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4 mb-2">
          {/* Scientific Advisory & Interaction Warnings */}
          {interactions.length > 0 && (
            <div className="space-y-2">
              {interactions.map(w => (
                <div
                  key={w.id}
                  className={`p-3 rounded-2xl border flex items-start gap-2.5 text-start ${
                    w.type === 'warning'
                      ? 'bg-amber-500/10 border-amber-500/25 text-amber-800 dark:text-amber-300'
                      : 'bg-blue-500/10 border-blue-500/25 text-blue-800 dark:text-blue-300'
                  }`}
                >
                  <span className="text-sm shrink-0 mt-0.5">
                    {w.type === 'warning' ? '⚠️' : '💡'}
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-[11.5px] font-black">
                      {w.title}
                    </div>
                    <p className="text-[10.5px] text-[var(--label-2)] m-0 leading-relaxed">
                      {w.message}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Grouped by Biological Timing Windows with 1-Click Batch Completion */}
          {groupedActiveItems.map(group => {
            const groupTakenCount = group.items.filter(item => takenList.includes(item.id)).length
            const isGroupAllTaken = groupTakenCount === group.items.length && group.items.length > 0

            return (
              <div
                key={group.id}
                className="p-3.5 rounded-2xl bg-[var(--surface-2)]/70 border border-[var(--sep)] space-y-2.5"
              >
                {/* Window Header */}
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`w-7 h-7 rounded-lg ${group.bg} ${group.color} flex items-center justify-center`}>
                      <Icon name={group.icon} size={14} />
                    </span>
                    <div>
                      <div className="text-xs font-black text-[var(--label)] flex items-center gap-1.5">
                        <span>{group.label}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-md bg-[var(--surface)] text-[var(--label-2)] border border-[var(--sep)]">
                          {toPersianDigits(groupTakenCount)} / {toPersianDigits(group.items.length)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleBatchToggleWindow(group.items)}
                    className={`text-[10.5px] font-bold px-2.5 py-1 rounded-xl border transition-all cursor-pointer flex items-center gap-1 ${
                      isGroupAllTaken
                        ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                        : 'bg-[var(--surface)] border-[var(--sep)] text-[var(--label-2)] hover:border-purple-500/40 hover:text-purple-600'
                    }`}
                  >
                    <span>{isGroupAllTaken ? '✓' : '⚡'}</span>
                    <span>{isGroupAllTaken ? 'همه مصرف شد' : 'ثبت مصرف همه'}</span>
                  </button>
                </div>

                {/* Window Items Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {group.items.map(item => {
                    const isTaken = takenList.includes(item.id)
                    return (
                      <div
                        key={item.id}
                        className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 transition-all cursor-pointer ${
                          isTaken
                            ? 'bg-purple-500/10 border-purple-500/30'
                            : 'bg-[var(--surface)] border-[var(--sep)] hover:border-purple-500/30'
                        }`}
                        onClick={() => onToggleDayMedicalSupplement(item.id)}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <button
                            type="button"
                            aria-label={isTaken ? 'Mark not taken' : 'Mark taken'}
                            className={`w-5 h-5 rounded-lg flex items-center justify-center text-[11px] font-bold transition-all shrink-0 ${
                              isTaken
                                ? 'bg-purple-600 text-white shadow-xs'
                                : 'bg-black/10 dark:bg-white/10 text-transparent'
                            }`}
                          >
                            ✓
                          </button>

                          <div className="min-w-0 space-y-0.5">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className={`text-xs font-black truncate ${
                                  isTaken
                                    ? 'text-purple-600 dark:text-purple-400 line-through opacity-80'
                                    : 'text-[var(--label)]'
                                }`}
                              >
                                {item.title}
                              </span>

                              {item.isCoachPrescribed && (
                                <span className="text-[8.5px] px-1.5 py-0.2 rounded-md bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/30 font-black">
                                  تجویز مربی
                                </span>
                              )}

                              {item.isCustom && (
                                <span className="text-[8.5px] px-1.5 py-0.2 rounded-md bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/25 font-bold">
                                  سفارشی
                                </span>
                              )}
                            </div>

                            <div className="text-[10px] text-[var(--label-3)] font-mono flex items-center gap-1.5 flex-wrap">
                              <span>دوز: {item.dose}</span>
                              <span>•</span>
                              <span>{item.timing}</span>
                            </div>

                            {item.method && (
                              <div className="text-[9.5px] text-[var(--label-3)] truncate">
                                نحوه: {item.method}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Remove action */}
                        {!item.isCoachPrescribed && (
                          <button
                            type="button"
                            onClick={e => {
                              e.stopPropagation()
                              if (item.isCustom) {
                                handleRemoveCustom(item.id)
                              } else {
                                onToggleActiveMedicalSupplement(item.id)
                              }
                            }}
                            className="p-1.5 rounded-lg text-[var(--label-3)] hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer transition-colors shrink-0"
                            title="حذف از برنامه"
                          >
                            <Icon name="trash" size={12} />
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* MODAL: "مکمل را انتخاب کنید..." */}
      <AnimatePresence>
        {isPickerOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs select-text overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="bg-[var(--surface)] border border-[var(--sep)] shadow-2xl rounded-3xl p-4 sm:p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto space-y-4 text-start font-sans"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                    <Icon name="sparkles" size={17} />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-black text-[var(--label)] m-0">
                      مکمل را انتخاب کنید...
                    </h3>
                    <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5">
                      جست و جو و افزودن مکمل‌های ورزشی، ویتامین‌ها و مکمل‌های سلامتی
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsPickerOpen(false)
                    setIsAddingCustom(false)
                  }}
                  className="w-8 h-8 rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <Icon name="xmark" size={14} />
                </button>
              </div>

              {/* Action Strip: "افزودن مکمل" */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-bold text-[var(--label-2)]">
                  جست و جوی مکمل
                </span>

                <button
                  type="button"
                  onClick={() => setIsAddingCustom(v => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    isAddingCustom
                      ? 'bg-purple-600 text-white border-purple-600'
                      : 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/25 hover:bg-purple-500/20'
                  }`}
                >
                  <Icon name={isAddingCustom ? 'xmark' : 'plus'} size={12} />
                  <span>افزودن مکمل</span>
                </button>
              </div>

              {/* Form: افزودن مکمل سفارشی */}
              {isAddingCustom && (
                <form
                  onSubmit={handleSaveCustom}
                  className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/25 space-y-3 animate-[fadeIn_0.15s_ease-out] text-xs"
                >
                  <div className="font-black text-purple-800 dark:text-purple-300">
                    افزودن مکمل سفارشی جدید:
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {/* نام مکمل */}
                    <div className="space-y-1">
                      <label className="font-bold text-[var(--label)] text-[11px] block">
                        نام مکمل <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={customName}
                        onChange={e => setCustomName(e.target.value)}
                        placeholder="نام مکمل را وارد کنید..."
                        required
                        className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] font-bold text-xs focus:outline-none focus:border-purple-500"
                      />
                    </div>

                    {/* مقدار مصرف */}
                    <div className="space-y-1">
                      <label className="font-bold text-[var(--label)] text-[11px] block">
                        مقدار مصرف
                      </label>
                      <input
                        type="text"
                        value={customDosage}
                        onChange={e => setCustomDosage(e.target.value)}
                        placeholder="مقدار مصرف مکمل را وارد کنید..."
                        className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] text-xs focus:outline-none focus:border-purple-500 font-mono"
                      />
                      <div className="flex items-center gap-1 overflow-x-auto pt-0.5 scrollbar-none snap-x">
                        {QUICK_DOSAGE_PRESETS.slice(0, 4).map((p, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setCustomDosage(p)}
                            className="shrink-0 snap-start text-[9.5px] px-1.5 py-0.5 rounded bg-[var(--surface)] text-[var(--label-2)] border border-[var(--sep)] cursor-pointer"
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* زمان مصرف */}
                    <div className="space-y-1">
                      <label className="font-bold text-[var(--label)] text-[11px] block">
                        زمان مصرف
                      </label>
                      <input
                        type="text"
                        value={customTiming}
                        onChange={e => setCustomTiming(e.target.value)}
                        placeholder="زمان مصرف مکمل را وارد کنید..."
                        className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] text-xs focus:outline-none focus:border-purple-500"
                      />
                      <div className="flex items-center gap-1 overflow-x-auto pt-0.5 scrollbar-none snap-x">
                        {QUICK_TIMING_PRESETS.slice(0, 4).map((p, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setCustomTiming(p)}
                            className="shrink-0 snap-start text-[9.5px] px-1.5 py-0.5 rounded bg-[var(--surface)] text-[var(--label-2)] border border-[var(--sep)] cursor-pointer"
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* نحوه مصرف */}
                    <div className="space-y-1">
                      <label className="font-bold text-[var(--label)] text-[11px] block">
                        نحوه مصرف
                      </label>
                      <input
                        type="text"
                        value={customMethod}
                        onChange={e => setCustomMethod(e.target.value)}
                        placeholder="نحوه مصرف مکمل را وارد کنید..."
                        className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] text-xs focus:outline-none focus:border-purple-500"
                      />
                      <div className="flex items-center gap-1 overflow-x-auto pt-0.5 scrollbar-none snap-x">
                        {QUICK_METHOD_PRESETS.slice(0, 3).map((p, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setCustomMethod(p)}
                            className="shrink-0 snap-start text-[9.5px] px-1.5 py-0.5 rounded bg-[var(--surface)] text-[var(--label-2)] border border-[var(--sep)] cursor-pointer"
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsAddingCustom(false)}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold text-[var(--label-2)] cursor-pointer"
                    >
                      انصراف
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs cursor-pointer shadow-xs"
                    >
                      ثبت مکمل سفارشی
                    </button>
                  </div>
                </form>
              )}

              {/* Search Input: "مکمل مد نظر خود را جست و جو نمایید!" */}
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="مکمل مد نظر خود را جست و جو نمایید!"
                  className="w-full ps-9 pe-3 py-2.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] font-bold focus:outline-none focus:border-purple-500 transition-colors placeholder:text-[var(--label-3)]"
                />
                <Icon
                  name="search"
                  size={14}
                  className="absolute start-3 top-1/2 -translate-y-1/2 text-[var(--label-3)]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute end-3 top-1/2 -translate-y-1/2 text-xs text-[var(--label-3)] hover:text-[var(--label)]"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Categories */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none snap-x">
                {SUPPLEMENT_CATEGORIES.map(cat => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`shrink-0 snap-start px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                      selectedCategory === cat.id
                        ? 'bg-purple-600 text-white border-purple-600 shadow-2xs'
                        : 'bg-[var(--surface-2)] text-[var(--label-2)] border-[var(--sep)] hover:text-[var(--label)]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Catalog Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-80 overflow-y-auto pe-1 scrollbar-thin">
                {filteredCatalog.map(item => {
                  const isActive = activeMedicalSupplements.includes(item.id)
                  return (
                    <div
                      key={item.id}
                      className={`p-3 rounded-2xl border transition-all flex flex-col justify-between gap-2 text-start ${
                        isActive
                          ? 'bg-purple-500/10 border-purple-500/40'
                          : 'bg-[var(--surface-2)] border-[var(--sep)] hover:border-purple-500/30'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="font-black text-xs text-[var(--label)]">
                            {item.name}
                          </span>
                          <span className="text-[9.5px] px-1.5 py-0.5 rounded-md bg-[var(--surface)] text-purple-600 dark:text-purple-400 border border-[var(--sep)] font-bold shrink-0">
                            {item.tag || 'ورزشی'}
                          </span>
                        </div>

                        <div className="text-[10px] text-[var(--label-3)] mt-1 font-mono">
                          دوز مصرف: {item.defaultDosage}
                        </div>
                        <div className="text-[10px] text-[var(--label-3)] font-mono">
                          زمان مصرف: {item.defaultTiming}
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-1.5 border-t border-[var(--sep)]">
                        <span className="text-[9.5px] text-[var(--label-3)] truncate max-w-[150px]">
                          {item.defaultMethod}
                        </span>

                        <button
                          type="button"
                          onClick={() => handleToggleFromCatalog(item)}
                          className={`px-2.5 py-1 rounded-lg font-bold text-[10.5px] cursor-pointer transition-colors flex items-center gap-1 shrink-0 ${
                            isActive
                              ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 hover:bg-rose-500/25'
                              : 'bg-purple-600 hover:bg-purple-500 text-white shadow-2xs'
                          }`}
                        >
                          <span>{isActive ? '✓ در برنامه (حذف)' : '+ افزودن'}</span>
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
