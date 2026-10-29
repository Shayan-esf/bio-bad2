import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toPersianDigits } from '../../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../../lib/i18n/i18n.js'
import CardIcon from '../../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../../components/ui/Icon.jsx'
import { lastBW } from '../../../../../lib/history/history.js'
import { useUI } from '../../../../../store/ui/useUI.js'
import {
  DEFAULT_NUTRITION_TARGETS,
  DEFAULT_NUTRITION_PRESETS,
} from '../../../../../lib/nutrition/nutrition.js'
import { FOOD_DATABASE } from '../../../../calories/calorie-dataset.js'
import { fetchFoods } from '../../../../../lib/calorie/calorie-api.js'
import { FREQUENT_FITNESS_FOODS } from '../../../../../lib/diet/diet-combos.js'
import {
  SUPPLEMENT_CATALOG,
  SUPPLEMENT_CATEGORIES,
  filterSupplements,
  groupSupplementsByTimingWindow,
} from '../../../../../lib/supplements/supplement-catalog.js'

const FOOD_CATEGORY_PILLS = [
  { id: 'all', label: 'همه غذاها', icon: '🍽️' },
  { id: 'fitness_protein', label: 'پروتئین فیتنس', icon: '🥩' },
  { id: 'meat_poultry', label: 'گوشت و مرغ', icon: '🍗' },
  { id: 'dairy_eggs', label: 'لبنیات و تخم‌مرغ', icon: '🥛' },
  { id: 'grains_bread', label: 'نان و غلات', icon: '🍞' },
  { id: 'fruits_salads', label: 'میوه و سبزیجات', icon: '🥗' },
  { id: 'traditional_persian', label: 'غذاهای سنتی', icon: '🍲' },
]

export default function NutritionSettingsSection({ S, onUpdateTargets, onUpdatePresets }) {
  const isFa = baseLang(getLang()) === 'fa'
  const nav = useNavigate()
  const toast = useUI(s => s.toast)

  const bw = lastBW(S)
  const currentWeight = bw && bw.w ? bw.w : null

  const targets = S?.nutrition?.targets || DEFAULT_NUTRITION_TARGETS
  const presets = S?.nutrition?.presets || DEFAULT_NUTRITION_PRESETS

  const [mode, setMode] = useState(targets.mode || 'smart')
  const [ratio, setRatio] = useState(targets.proteinPerKg || 2.0)
  const [manualProtein, setManualProtein] = useState(targets.manualProtein || 160)
  const [creatineTarget, setCreatineTarget] = useState(targets.creatineTarget || 5)
  const [activeVitamins, setActiveVitamins] = useState(targets.activeVitamins || ['vit_d3', 'zinc', 'omega3', 'multivitamin'])
  const [activeMedicalSupplements, setActiveMedicalSupplements] = useState(targets.activeMedicalSupplements || [])
  const [showVitaminsInTodayCard, setShowVitaminsInTodayCard] = useState(Boolean(targets.showVitaminsInTodayCard))
  const [showMedicalInTodayCard, setShowMedicalInTodayCard] = useState(Boolean(targets.showMedicalInTodayCard))

  // Food Database search & category state
  const [foodQuery, setFoodQuery] = useState('')
  const [foodCategory, setFoodCategory] = useState('all')
  const [foodsList, setFoodsList] = useState([])
  const [isLoadingFoods, setIsLoadingFoods] = useState(false)
  const [selectedPortionGrams, setSelectedPortionGrams] = useState(100)

  // Supplement Catalog search & category state
  const [supplementQuery, setSupplementQuery] = useState('')
  const [supplementCategory, setSupplementCategory] = useState('all')

  // Manual preset form state
  const [showAddManualPreset, setShowAddManualPreset] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newProtein, setNewProtein] = useState('')
  const [newCreatine, setNewCreatine] = useState('')
  const [newType, setNewType] = useState('protein')

  // Search foods with 15,854 items backend + local fallback
  useEffect(() => {
    let active = true
    const load = async () => {
      setIsLoadingFoods(true)
      try {
        const res = await fetchFoods({
          q: foodQuery,
          category: foodCategory,
          limit: 30,
        })
        if (active && res && Array.isArray(res.foods)) {
          setFoodsList(res.foods)
        }
      } catch {
        if (active) {
          const filtered = FOOD_DATABASE.filter(f => {
            const matchesCat = foodCategory === 'all' || f.category === foodCategory
            const q = foodQuery.toLowerCase().trim()
            const matchesQ = !q || (f.nameFa && f.nameFa.toLowerCase().includes(q))
            return matchesCat && matchesQ
          }).slice(0, 30)
          setFoodsList(filtered)
        }
      } finally {
        if (active) setIsLoadingFoods(false)
      }
    }
    load()
    return () => { active = false }
  }, [foodQuery, foodCategory])

  // Filtered 69 supplements
  const filteredSupplements = useMemo(() => {
    return filterSupplements(SUPPLEMENT_CATALOG, supplementQuery, supplementCategory)
  }, [supplementQuery, supplementCategory])

  // Group filtered supplements by biological timing window (صبح/قبل/حین/بعد تمرین و...)
  const groupedSupplements = useMemo(() => {
    return groupSupplementsByTimingWindow(filteredSupplements)
  }, [filteredSupplements])

  const handleSaveTargets = () => {
    onUpdateTargets({
      mode,
      proteinPerKg: parseFloat(ratio) || 2.0,
      manualProtein: parseInt(manualProtein, 10) || 160,
      creatineTarget: parseFloat(creatineTarget) || 5,
      activeVitamins,
      activeMedicalSupplements,
      showVitaminsInTodayCard,
      showMedicalInTodayCard,
    })
  }

  const toggleShowVitaminsInCard = () => {
    const nextVal = !showVitaminsInTodayCard
    setShowVitaminsInTodayCard(nextVal)
    onUpdateTargets({
      mode,
      proteinPerKg: parseFloat(ratio) || 2.0,
      manualProtein: parseInt(manualProtein, 10) || 160,
      creatineTarget: parseFloat(creatineTarget) || 5,
      activeVitamins,
      activeMedicalSupplements,
      showVitaminsInTodayCard: nextVal,
      showMedicalInTodayCard,
    })
  }

  const toggleShowMedicalInCard = () => {
    const nextVal = !showMedicalInTodayCard
    setShowMedicalInTodayCard(nextVal)
    onUpdateTargets({
      mode,
      proteinPerKg: parseFloat(ratio) || 2.0,
      manualProtein: parseInt(manualProtein, 10) || 160,
      creatineTarget: parseFloat(creatineTarget) || 5,
      activeVitamins,
      activeMedicalSupplements,
      showVitaminsInTodayCard,
      showMedicalInTodayCard: nextVal,
    })
  }

  const toggleSupplement = supId => {
    const next = activeMedicalSupplements.includes(supId)
      ? activeMedicalSupplements.filter(id => id !== supId)
      : [...activeMedicalSupplements, supId]
    setActiveMedicalSupplements(next)
    onUpdateTargets({
      mode,
      proteinPerKg: parseFloat(ratio) || 2.0,
      manualProtein: parseInt(manualProtein, 10) || 160,
      creatineTarget: parseFloat(creatineTarget) || 5,
      activeVitamins,
      activeMedicalSupplements: next,
      showVitaminsInTodayCard,
      showMedicalInTodayCard,
    })
  }

  // 1-Click add food item from dataset directly to Quick Presets
  const handleAddFoodToPresets = (food, grams = selectedPortionGrams) => {
    const r = grams / 100
    const pGrams = Math.round((food.proteinPer100g || 0) * r * 10) / 10
    const kcal = Math.round((food.kcalPer100g || 0) * r)
    const cGrams = Math.round((food.carbsPer100g || 0) * r * 10) / 10
    const fGrams = Math.round((food.fatPer100g || 0) * r * 10) / 10
    const foodName = food.nameFa || food.nameEn || food.name || 'غذای انتخابی'

    const newPresetObj = {
      id: `preset_ds_${food.id || Date.now()}_${Date.now()}`,
      title: `${foodName} (${toPersianDigits(grams)} گرم)`,
      type: pGrams >= 15 ? 'protein' : 'food',
      amount: grams,
      unit: isFa ? 'گرم' : 'grams',
      proteinGrams: pGrams,
      creatineGrams: food.creatineGrams || 0,
      kcal,
      carbsGrams: cGrams,
      fatGrams: fGrams,
      icon: food.icon || 'flame',
      tone: pGrams >= 20 ? 'amber' : 'blue',
    }

    onUpdatePresets([...presets, newPresetObj])
    toast?.(isFa ? `«${foodName}» به پریست‌های ثبت سریع افزوده شد.` : `Added ${foodName} to presets`)
  }

  const handleAddManualPreset = e => {
    e.preventDefault()
    if (!newTitle.trim()) return
    const p = parseFloat(newProtein) || 0
    const c = parseFloat(newCreatine) || 0

    const newPresetObj = {
      id: `p-${Date.now()}`,
      title: newTitle.trim(),
      type: newType,
      amount: 1,
      unit: isFa ? 'سروینگ' : 'serving',
      proteinGrams: p,
      creatineGrams: c,
      icon: newType === 'creatine' ? 'bolt' : 'cup',
      tone: newType === 'creatine' ? 'blue' : 'amber',
    }

    onUpdatePresets([...presets, newPresetObj])
    setNewTitle('')
    setNewProtein('')
    setNewCreatine('')
    setShowAddManualPreset(false)
    toast?.(isFa ? 'منبع جدید به لیست اضافه شد.' : 'New preset saved')
  }

  const handleDeletePreset = id => {
    const next = presets.filter(p => p.id !== id)
    onUpdatePresets(next)
    toast?.(isFa ? 'منبع حذف شد.' : 'Preset removed')
  }

  const handleResetPresets = () => {
    onUpdatePresets([...DEFAULT_NUTRITION_PRESETS])
    toast?.(isFa ? 'پریست‌ها به حالت پیش‌فرض بازگشت.' : 'Presets reset to default')
  }

  const calculatedSmartProtein = currentWeight ? Math.round(currentWeight * ratio) : Math.round(160)

  return (
    <div className="flex flex-col gap-5 text-start select-text">
      {/* 0. DIRECT LAUNCHER: Weekly Diet & Calorie Planner */}
      <div className="card p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-transparent border border-emerald-500/25 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-lg shrink-0">
            📋
          </div>
          <div>
            <h4 className="m-0 text-sm sm:text-base font-black text-[var(--label)]">
              چیدمان و طراحی برنامه رژیم غذایی هفتگی
            </h4>
            <p className="m-0 text-xs text-[var(--label-2)] mt-0.5">
              تنظیم هوشمند وعده‌های شنبه تا جمعه با بانک جامع ۱۵,۸۵۴ غذا، جایگزین‌های پروتئینی و اتوبالانس کالری
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => nav('/diet')}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black cursor-pointer shadow-xs transition-all active:scale-95 flex items-center gap-1.5 shrink-0"
        >
          <span>ورود به میز کار رژیم هفتگی</span>
          <Icon name="chevronRight" style={{ fontSize: 12 }} />
        </button>
      </div>

      {/* 1. Target Configuration Card */}
      <div className="card p-5 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 shadow-xs">
        <div className="flex items-center gap-2.5 mb-4">
          <CardIcon name="gear" tone="purple" size="md" />
          <div>
            <h3 className="m-0 text-[15px] font-bold text-[var(--label)]">
              {isFa ? 'نحوه محاسبه و اهداف روزانه' : 'Target Calculation'}
            </h3>
            <p className="m-0 text-[12px] text-[var(--label-2)]">
              {isFa ? 'تعیین مقدار هدف پروتئین و کراتین روزانه' : 'Set your daily goals'}
            </p>
          </div>
        </div>

        {/* Mode Selector */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[var(--surface-2)] mb-4">
          <button
            type="button"
            onClick={() => { setMode('smart'); handleSaveTargets(); }}
            className={`py-2 px-3 rounded-lg text-[12px] font-bold transition-all cursor-pointer ${
              mode === 'smart'
                ? 'bg-[var(--surface)] text-amber-500 shadow-xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            {isFa ? 'محاسبه هوشمند بر پایه وزن' : 'Smart (Weight-based)'}
          </button>
          <button
            type="button"
            onClick={() => { setMode('manual'); handleSaveTargets(); }}
            className={`py-2 px-3 rounded-lg text-[12px] font-bold transition-all cursor-pointer ${
              mode === 'manual'
                ? 'bg-[var(--surface)] text-amber-500 shadow-xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            {isFa ? 'هدف عددی دستی' : 'Manual Target'}
          </button>
        </div>

        {/* Smart Mode Parameters */}
        {mode === 'smart' ? (
          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 mb-4 flex flex-col gap-3">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[var(--label-2)] font-medium">
                {isFa ? 'آخرین وزن ثبت‌شده:' : 'Current Bodyweight:'}
              </span>
              <span className="font-bold text-[var(--label)]">
                {currentWeight ? `${toPersianDigits(currentWeight)} ${isFa ? 'کیلوگرم' : 'kg'}` : (isFa ? 'ثبت‌نشده (پیش‌فرض ۸۰)' : 'None (default 80)')}
              </span>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1 text-[13px]">
                <span className="text-[var(--label-2)] font-medium">
                  {isFa ? 'ضریب پروتئین به ازای هر کیلو وزن:' : 'Protein multiplier (g/kg):'}
                </span>
                <span className="font-bold text-amber-500 font-mono">
                  {toPersianDigits(ratio)} {isFa ? 'گرم' : 'g'}
                </span>
              </div>
              <input
                type="range"
                min="1.2"
                max="3.0"
                step="0.1"
                value={ratio}
                onChange={e => { setRatio(parseFloat(e.target.value)); handleSaveTargets(); }}
                className="w-full accent-amber-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-[var(--label-3)] mt-0.5">
                <span>{isFa ? '۱.۲ (حفظ)' : '1.2 (Maintenance)'}</span>
                <span>{isFa ? '۲.۰ (هایپرتروفی)' : '2.0 (Hypertrophy)'}</span>
                <span>{isFa ? '۳.۰ (کات شدید)' : '3.0 (Aggressive cut)'}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-black/5 dark:border-white/5 flex items-center justify-between">
              <span className="text-[12px] font-bold text-[var(--label)]">
                {isFa ? 'هدف محاسبه‌شده روزانه:' : 'Calculated Goal:'}
              </span>
              <span className="text-[16px] font-extrabold text-amber-500 font-mono">
                {toPersianDigits(calculatedSmartProtein)} {isFa ? 'گرم پروتئین' : 'g protein'}
              </span>
            </div>
          </div>
        ) : (
          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 mb-4 flex flex-col gap-2">
            <label className="text-[13px] text-[var(--label-2)] font-medium">
              {isFa ? 'مقدار هدف پروتئین روزانه (گرم):' : 'Daily Protein Target (g):'}
            </label>
            <input
              type="number"
              value={manualProtein}
              onChange={e => { setManualProtein(e.target.value); handleSaveTargets(); }}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-black/10 dark:border-white/10 text-[14px] font-bold text-[var(--label)] outline-hidden focus:border-amber-500"
              placeholder="160"
            />
          </div>
        )}

        {/* Creatine Target Slider */}
        <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 mb-3">
          <div className="flex justify-between items-center mb-1 text-[13px]">
            <span className="text-[var(--label-2)] font-medium">
              {isFa ? 'هدف کراتین روزانه:' : 'Daily Creatine Target:'}
            </span>
            <span className="font-bold text-blue-500 font-mono">
              {toPersianDigits(creatineTarget)} {isFa ? 'گرم' : 'g'}
            </span>
          </div>
          <input
            type="range"
            min="3"
            max="10"
            step="1"
            value={creatineTarget}
            onChange={e => { setCreatineTarget(parseFloat(e.target.value)); handleSaveTargets(); }}
            className="w-full accent-blue-500 cursor-pointer"
          />
        </div>
      </div>

      {/* 2. THE 15,854 FOOD DATABASE & QUICK PRESET BUILDER */}
      <div className="card p-5 rounded-2xl bg-[var(--surface)] border border-amber-500/20 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--sep)] pb-3 flex-wrap">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center font-black text-base shrink-0">
              🍔
            </div>
            <div>
              <h3 className="m-0 text-[15px] font-black text-[var(--label)] flex items-center gap-2">
                <span>بانک جامع غذاها و پریست‌های هوشمند</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10.5px] font-mono">
                  ۱۵,۸۵۴ غذا متصل
                </span>
              </h3>
              <p className="m-0 text-[12px] text-[var(--label-2)] mt-0.5">
                جستجو در میان تمام غذاهای ایرانی و ورزشی و افزودن با یک کلیک به پریست‌های ثبت روزانه
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAddManualPreset(v => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--surface-2)] hover:bg-black/5 dark:hover:bg-white/5 border border-[var(--sep)] text-[11.5px] font-bold text-[var(--label)] cursor-pointer transition-colors"
          >
            <Icon name={showAddManualPreset ? 'cross' : 'plus'} style={{ fontSize: 11 }} />
            <span>{showAddManualPreset ? 'بستن فرم دستی' : 'تعریف دستی بدون بانک'}</span>
          </button>
        </div>

        {/* Portion Selector Strip */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-[var(--label-3)] shrink-0 font-bold">مقدار مصرف پیش‌فرض:</span>
          {[50, 100, 150, 200, 250, 300].map(grams => (
            <button
              key={grams}
              type="button"
              onClick={() => setSelectedPortionGrams(grams)}
              className={`px-2.5 py-1 rounded-xl font-bold cursor-pointer transition-all border ${
                selectedPortionGrams === grams
                  ? 'bg-amber-500 text-black border-amber-500 shadow-2xs'
                  : 'bg-[var(--surface-2)] text-[var(--label-2)] border-[var(--sep)] hover:text-[var(--label)]'
              }`}
            >
              {toPersianDigits(grams)} گرم
            </button>
          ))}
        </div>

        {/* Frequent High-Protein Staples (Quick 1-Click Chips) */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold text-[var(--label-3)]">
            اقلام پرمصرف فیتنس (یک کلیک برای افزودن به پریست‌ها):
          </span>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {FREQUENT_FITNESS_FOODS.slice(0, 8).map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleAddFoodToPresets(item, item.defaultGrams || 100)}
                className="shrink-0 px-2.5 py-1.5 rounded-xl bg-[var(--surface-2)] hover:bg-amber-500/15 border border-[var(--sep)] hover:border-amber-500/30 text-xs font-bold text-[var(--label)] cursor-pointer transition-all flex items-center gap-1.5 shadow-2xs"
                title={`${item.kcalPer100g} kcal | ${item.proteinPer100g}g پروتئین`}
              >
                <span>{item.icon}</span>
                <span>{item.nameFa}</span>
                <span className="text-[10px] text-amber-600 dark:text-amber-400 font-mono">
                  +{toPersianDigits(item.proteinPer100g)}g
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Search Bar & Category Filters */}
        <div className="space-y-2.5">
          <div className="relative">
            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--label-3)]">
              <Icon name="search" size={14} />
            </span>
            <input
              type="text"
              value={foodQuery}
              onChange={e => setFoodQuery(e.target.value)}
              placeholder="جست و جو در بانک ۱۵,۸۵۴ غذای استاندارد (مثال: سینه مرغ، فیله ماهی، کینوا، ماست ایسلندی)..."
              className="w-full pe-3.5 ps-10 py-2.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] placeholder:text-[var(--label-3)] focus:outline-none focus:border-amber-500 transition-colors"
            />
            {foodQuery && (
              <button
                type="button"
                onClick={() => setFoodQuery('')}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {FOOD_CATEGORY_PILLS.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setFoodCategory(cat.id)}
                className={`shrink-0 px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 border ${
                  foodCategory === cat.id
                    ? 'bg-amber-500 text-black border-amber-500 shadow-2xs'
                    : 'bg-[var(--surface-2)] text-[var(--label-2)] border-[var(--sep)] hover:text-[var(--label)]'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Food Dataset Results Grid */}
        <div className="max-h-72 overflow-y-auto pe-1 scrollbar-thin space-y-1.5">
          {isLoadingFoods ? (
            <div className="py-8 text-center text-xs text-[var(--label-3)]">
              در حال جستجو در میان ۱۵,۸۵۴ غذا...
            </div>
          ) : foodsList.length === 0 ? (
            <div className="py-8 text-center text-xs text-[var(--label-3)]">
              غذایی با این عنوان در بانک یافت نشد.
            </div>
          ) : (
            foodsList.map(food => {
              const r = selectedPortionGrams / 100
              const p = Math.round((food.proteinPer100g || 0) * r * 10) / 10
              const kcal = Math.round((food.kcalPer100g || 0) * r)
              const c = Math.round((food.carbsPer100g || 0) * r * 10) / 10
              const f = Math.round((food.fatPer100g || 0) * r * 10) / 10

              return (
                <div
                  key={food.id || food.nameFa}
                  className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] hover:border-amber-500/30 transition-all flex items-center justify-between gap-2.5"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-base shrink-0">{food.icon || '🍽️'}</span>
                      <span className="font-extrabold text-xs text-[var(--label)] truncate">
                        {food.nameFa || food.nameEn || food.name}
                      </span>
                      {food.categoryFa && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded-md bg-[var(--surface)] text-[var(--label-3)] border border-[var(--sep)]">
                          {food.categoryFa}
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-[var(--label-3)] font-mono flex items-center gap-2">
                      <span className="font-bold text-amber-600 dark:text-amber-400">
                        {toPersianDigits(kcal)} kcal
                      </span>
                      <span>•</span>
                      <span>P: {toPersianDigits(p)}g</span>
                      <span>•</span>
                      <span>C: {toPersianDigits(c)}g</span>
                      <span>•</span>
                      <span>F: {toPersianDigits(f)}g</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddFoodToPresets(food, selectedPortionGrams)}
                    className="shrink-0 px-2.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-xs font-bold cursor-pointer transition-all flex items-center gap-1"
                    title={`افزودن ${selectedPortionGrams} گرم به پریست‌ها`}
                  >
                    <span>+</span>
                    <span>افزودن ({toPersianDigits(selectedPortionGrams)}g)</span>
                  </button>
                </div>
              )
            })
          )}
        </div>

        {/* Optional Manual Add Preset Form */}
        {showAddManualPreset && (
          <form onSubmit={handleAddManualPreset} className="p-4 rounded-xl bg-[var(--surface-2)] border border-amber-500/20 flex flex-col gap-3">
            <span className="text-[13px] font-bold text-[var(--label)]">
              تعریف دستی منبع غذایی:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <div className="sm:col-span-2">
                <label className="block text-[11px] text-[var(--label-2)] mb-1">
                  نام آیتم
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="شیک پروتئین اختصاصی ۲۰۰ گرم"
                  className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-[13px] text-[var(--label)] outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[var(--label-2)] mb-1">
                  پروتئین (گرم)
                </label>
                <input
                  type="number"
                  step="any"
                  value={newProtein}
                  onChange={e => setNewProtein(e.target.value)}
                  placeholder="25"
                  className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-[13px] text-[var(--label)] outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[var(--label-2)] mb-1">
                  کراتین (گرم)
                </label>
                <input
                  type="number"
                  step="any"
                  value={newCreatine}
                  onChange={e => setNewCreatine(e.target.value)}
                  placeholder="0"
                  className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-[13px] text-[var(--label)] outline-none focus:border-amber-500"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-1">
              <button
                type="button"
                onClick={() => setShowAddManualPreset(false)}
                className="px-3 py-1.5 rounded-lg text-[12px] font-medium text-[var(--label-2)] cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-black font-bold text-[12px] shadow-xs cursor-pointer"
              >
                ذخیره منبع دستی
              </button>
            </div>
          </form>
        )}

        {/* Existing Presets List */}
        <div className="pt-3 border-t border-[var(--sep)] space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--label)]">
            <span>پریست‌های فعال ثبت سریع شما ({toPersianDigits(presets.length)} قلم):</span>
            <button
              type="button"
              onClick={handleResetPresets}
              className="text-[11px] text-[var(--label-3)] hover:text-amber-500 cursor-pointer underline"
            >
              بازنشانی به پیش‌فرض
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {presets.map(p => (
              <div
                key={p.id}
                className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="m-0 text-xs font-bold text-[var(--label)] truncate">{p.title}</p>
                  <p className="m-0 text-[10.5px] text-[var(--label-2)] font-mono">
                    {p.proteinGrams > 0 && `${toPersianDigits(p.proteinGrams)}g پروتئین`}
                    {p.proteinGrams > 0 && p.creatineGrams > 0 && ' • '}
                    {p.creatineGrams > 0 && `${toPersianDigits(p.creatineGrams)}g کراتین`}
                    {p.kcal > 0 && ` • ${toPersianDigits(p.kcal)} kcal`}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleDeletePreset(p.id)}
                  className="w-7 h-7 rounded-lg text-[var(--label-3)] hover:text-red-500 hover:bg-red-500/10 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  title="حذف"
                >
                  <Icon name="trash" style={{ fontSize: 12 }} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. THE FULL 69-SUPPLEMENT MONITORING BANK */}
      <div className="card p-5 rounded-2xl bg-[var(--surface)] border border-purple-500/20 shadow-xs space-y-3.5">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--sep)] pb-3 flex-wrap">
          <div className="flex items-center gap-2.5">
            <CardIcon name="sparkles" tone="purple" size="md" />
            <div>
              <h3 className="m-0 text-[15px] font-black text-[var(--label)] flex items-center gap-2">
                <span>بانک جامع ۶۹ مکمل تخصصی ورزشی و دارویی</span>
                <span className="px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-400 text-[10px] font-mono">
                  {toPersianDigits(activeMedicalSupplements.length)} مکمل فعال
                </span>
              </h3>
              <p className="m-0 text-[12px] text-[var(--label-2)] mt-0.5">
                تیک زدن مکمل‌های مدنظر برای رهگیری روزانه، یادآور مصرف و نمایش در صفحه اصلی
              </p>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 cursor-pointer bg-[var(--surface-2)] border border-[var(--sep)] px-2.5 py-1.5 rounded-xl shrink-0">
            <input
              type="checkbox"
              checked={showMedicalInTodayCard}
              onChange={toggleShowMedicalInCard}
              className="accent-indigo-500 w-4 h-4 rounded cursor-pointer"
            />
            <span className="text-[11.5px] font-bold text-[var(--label)] select-none">
              نمایش در کارت صفحه اصلی
            </span>
          </label>
        </div>

        {/* Supplement Search & Category Tabs */}
        <div className="space-y-2">
          <div className="relative">
            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--label-3)]">
              <Icon name="search" size={13} />
            </span>
            <input
              type="text"
              value={supplementQuery}
              onChange={e => setSupplementQuery(e.target.value)}
              placeholder="مکمل مد نظر خود را جست و جو نمایید! (مثال: کراتین، پروتئین وی، زینک، منیزیم سیترات)..."
              className="w-full pe-3.5 ps-10 py-2.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] placeholder:text-[var(--label-3)] focus:outline-none focus:border-purple-500"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {SUPPLEMENT_CATEGORIES.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSupplementCategory(cat.id)}
                className={`shrink-0 px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 border ${
                  supplementCategory === cat.id
                    ? 'bg-purple-600 text-white border-purple-600 shadow-2xs'
                    : 'bg-[var(--surface-2)] text-[var(--label-2)] border-[var(--sep)] hover:text-[var(--label)]'
                }`}
              >
                <span>{cat.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Supplement Roster Grid grouped by timing window */}
        <div className="max-h-80 overflow-y-auto pe-1 scrollbar-thin space-y-3">
          {groupedSupplements.map(group => (
            <div key={group.id} className="space-y-2">
              {/* Window Header */}
              <div className="flex items-center gap-2">
                <span className={`w-6 h-6 rounded-lg ${group.bg} ${group.color} flex items-center justify-center shrink-0`}>
                  <Icon name={group.icon} size={12} />
                </span>
                <span className="text-[11px] font-black text-[var(--label)]">{group.label}</span>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-md bg-[var(--surface-2)] text-[var(--label-3)] border border-[var(--sep)]">
                  {toPersianDigits(group.items.length)}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {group.items.map(sup => {
                  const isChecked = activeMedicalSupplements.includes(sup.id) || activeMedicalSupplements.includes(sup.name)
                  return (
                    <label
                      key={sup.id}
                      className={`p-2.5 rounded-xl border flex flex-col justify-between gap-1.5 cursor-pointer transition-all ${
                        isChecked
                          ? 'bg-purple-500/10 border-purple-500/40 shadow-xs'
                          : 'bg-[var(--surface-2)] border-[var(--sep)] opacity-80 hover:opacity-100 hover:border-purple-500/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSupplement(sup.id)}
                            className="accent-purple-600 w-4 h-4 rounded cursor-pointer shrink-0"
                          />
                          <span className="text-xs font-black text-[var(--label)] truncate">
                            {sup.name}
                          </span>
                        </div>
                        {sup.tag && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded-md bg-[var(--surface)] text-purple-600 dark:text-purple-400 border border-[var(--sep)] shrink-0">
                            {sup.tag}
                          </span>
                        )}
                      </div>

                      {/* Timing window badge */}
                      <span className={`inline-flex items-center gap-1 text-[8.5px] px-1.5 py-0.5 rounded-md border border-[var(--sep)] font-bold self-start ${group.bg} ${group.color}`}>
                        <Icon name={group.icon} size={8} />
                        {group.label}
                      </span>

                      <div className="text-[10px] text-[var(--label-3)] font-mono flex items-center justify-between gap-2 border-t border-[var(--sep)] pt-1">
                        <span>دوز: {sup.defaultDosage}</span>
                        <span className="truncate">{sup.defaultTiming}</span>
                      </div>
                    </label>
                  )
                })}
              </div>
            </div>
          ))}

          {groupedSupplements.length === 0 && (
            <div className="p-6 text-center text-xs font-bold text-[var(--label-3)]">
              مکملی با این جست و جو یافت نشد.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
