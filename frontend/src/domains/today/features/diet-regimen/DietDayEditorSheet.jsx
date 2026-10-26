import { useState, useMemo, useEffect } from 'react'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { WEEK_DAYS_FA } from '../../../../lib/diet/diet-service.js'
import { FOOD_DATABASE } from '../../../calories/calorie-dataset.js'
import { fetchFoods, fetchFoodCategories } from '../../../../lib/calorie/calorie-api.js'
import DietQualityRadarCard from '../../../trainer/features/nutrition-prescriptions/components/DietQualityRadarCard.jsx'
import FoodSubstitutesModal from '../../../trainer/features/nutrition-prescriptions/components/FoodSubstitutesModal.jsx'
import AutoBalanceMealModal from '../../../trainer/features/nutrition-prescriptions/components/AutoBalanceMealModal.jsx'

export default function DietDayEditorSheet({
  isOpen,
  onClose,
  dayIndex,
  dayData,
  onSaveDay,
  onDuplicateToDay,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  if (!isOpen || !dayData) return null

  const [formData, setFormData] = useState(() => JSON.parse(JSON.stringify(dayData)))
  const [selectedSlot, setSelectedSlot] = useState('breakfast')
  const [addMode, setAddMode] = useState('catalog') // 'catalog' | 'manual'

  // Food Catalog Search & Filter
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  // Athletic High-Protein Filters
  const [athleteOnly, setAthleteOnly] = useState(false)
  const [minProtein, setMinProtein] = useState(0)
  const [proteinSource, setProteinSource] = useState('all')

  // Manual entry state
  const [manualItem, setManualItem] = useState({
    name: '',
    amount: '۱ وعده',
    kcal: 250,
    protein: 25,
    carbs: 30,
    fat: 5,
  })

  // Selected catalog food portion modal/state
  const [selectedFoodItem, setSelectedFoodItem] = useState(null)
  const [portionGrams, setPortionGrams] = useState(150)

  // Copy day state
  const [targetCopyDay, setTargetCopyDay] = useState(dayIndex === 6 ? 0 : dayIndex + 1)

  // Smart Macro Substitutes & Auto-Balancer Modals
  const [isSubstitutesModalOpen, setIsSubstitutesModalOpen] = useState(false)
  const [substituteTargetItem, setSubstituteTargetItem] = useState(null)
  const [isAutoBalanceModalOpen, setIsAutoBalanceModalOpen] = useState(false)

  // Categories list
  const [categories, setCategories] = useState([
    { id: 'all', label: 'همه غذاها' },
    { id: 'stews_rice', label: 'خورش و پلو' },
    { id: 'traditional', label: 'سنتی و آش' },
    { id: 'bread_grains', label: 'نان و غلات' },
    { id: 'dairy_breakfast', label: 'لبنیات و صبحانه' },
    { id: 'fruits_salads', label: 'میوه و سالاد' },
    { id: 'fitness_protein', label: 'پروتئین فیتنس' },
    { id: 'fast_food', label: 'فست‌فود' },
  ])
  const [apiFoods, setApiFoods] = useState(FOOD_DATABASE)

  // Query complete backend foods on search, category or athletic filters
  useEffect(() => {
    let mounted = true
    const timer = setTimeout(() => {
      fetchFoods({
        q: searchQuery,
        category: selectedCategory,
        onlyHighProtein: athleteOnly || selectedCategory === 'fitness_protein',
        minProtein: athleteOnly ? minProtein : (selectedCategory === 'fitness_protein' ? 12 : 0),
        proteinSource: athleteOnly ? proteinSource : 'all',
        sortBy: athleteOnly ? 'protein_desc' : '',
        limit: 80
      })
        .then(res => {
          if (mounted && res?.foods) {
            setApiFoods(res.foods)
          }
        })
    }, 150)
    return () => {
      mounted = false
      clearTimeout(timer)
    }
  }, [searchQuery, selectedCategory, athleteOnly, minProtein, proteinSource])

  // Filtered Food Database (already searched and categorized by backend)
  const filteredFoods = apiFoods

  const handleUpdateField = (field, val) => {
    setFormData(prev => ({ ...prev, [field]: val }))
  }

  // Add food from catalog
  const handleAddCatalogFood = (food, grams = portionGrams) => {
    const factor = grams / 100
    const calculated = {
      id: 'm_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      name: food.nameFa,
      amount: `${toPersianDigits(grams)} گرم`,
      kcal: Math.round((food.kcalPer100g || 0) * factor),
      protein: Math.round((food.proteinPer100g || 0) * factor),
      carbs: Math.round((food.carbsPer100g || 0) * factor),
      fat: Math.round((food.fatPer100g || 0) * factor),
      icon: food.icon,
    }

    setFormData(prev => {
      const slotMeals = prev.meals?.[selectedSlot] || []
      return {
        ...prev,
        meals: {
          ...prev.meals,
          [selectedSlot]: [...slotMeals, calculated],
        },
      }
    })
    setSelectedFoodItem(null)
  }

  // Add manual custom food
  const handleAddManualItem = e => {
    e.preventDefault()
    if (!manualItem.name.trim()) return

    const itemObj = {
      id: 'm_' + Date.now().toString(36),
      name: manualItem.name.trim(),
      amount: manualItem.amount || '۱ وعده',
      kcal: Number(manualItem.kcal) || 0,
      protein: Number(manualItem.protein) || 0,
      carbs: Number(manualItem.carbs) || 0,
      fat: Number(manualItem.fat) || 0,
    }

    setFormData(prev => {
      const slotMeals = prev.meals?.[selectedSlot] || []
      return {
        ...prev,
        meals: {
          ...prev.meals,
          [selectedSlot]: [...slotMeals, itemObj],
        },
      }
    })

    setManualItem({ name: '', amount: '۱ وعده', kcal: 250, protein: 25, carbs: 30, fat: 5 })
  }

  const handleRemoveItem = (slotKey, itemId) => {
    setFormData(prev => ({
      ...prev,
      meals: {
        ...prev.meals,
        [slotKey]: (prev.meals?.[slotKey] || []).filter(it => it.id !== itemId),
      },
    }))
  }

  // Smart Macro Substitutor Handlers
  const handleOpenSubstitutes = (item) => {
    setSubstituteTargetItem(item)
    setIsSubstitutesModalOpen(true)
  }

  const handleApplySubstitute = (newFoodItem) => {
    if (!substituteTargetItem) return
    setFormData(prev => {
      const slotMeals = (prev.meals?.[selectedSlot] || []).map(it => {
        if (it.id === substituteTargetItem.id) {
          return {
            ...it,
            ...newFoodItem,
          }
        }
        return it
      })
      return {
        ...prev,
        meals: {
          ...prev.meals,
          [selectedSlot]: slotMeals,
        },
      }
    })
  }

  const handleAppendNoteToFood = (noteText) => {
    if (!substituteTargetItem) return
    setFormData(prev => {
      const slotMeals = (prev.meals?.[selectedSlot] || []).map(it => {
        if (it.id === substituteTargetItem.id) {
          const curr = it.note || ''
          return {
            ...it,
            note: curr ? `${curr} | ${noteText}` : noteText,
          }
        }
        return it
      })
      return {
        ...prev,
        meals: {
          ...prev.meals,
          [selectedSlot]: slotMeals,
        },
      }
    })
  }

  const handleAddAutoBalancedItems = (newItems) => {
    setFormData(prev => {
      const slotMeals = prev.meals?.[selectedSlot] || []
      return {
        ...prev,
        meals: {
          ...prev.meals,
          [selectedSlot]: [...slotMeals, ...newItems],
        },
      }
    })
  }

  const handleSave = () => {
    onSaveDay(dayIndex, formData)
    onClose()
  }

  const slots = [
    { key: 'breakfast', label: 'صبحانه', icon: 'cup' },
    { key: 'lunch', label: 'ناهار', icon: 'utensils' },
    { key: 'dinner', label: 'شام', icon: 'moon' },
    { key: 'snack', label: 'میان‌وعده', icon: 'apple' },
  ]

  const currentSlotItems = formData.meals?.[selectedSlot] || []
  const slotTotals = useMemo(() => {
    return currentSlotItems.reduce(
      (acc, it) => {
        acc.kcal += it.kcal || 0
        acc.protein += it.protein || 0
        acc.carbs += it.carbs || 0
        acc.fat += it.fat || 0
        return acc
      },
      { kcal: 0, protein: 0, carbs: 0, fat: 0 }
    )
  }, [currentSlotItems])

  const dayTotals = useMemo(() => {
    let kcal = 0, protein = 0, carbs = 0, fat = 0
    const allMeals = formData.meals || {}
    Object.values(allMeals).forEach(mealList => {
      if (Array.isArray(mealList)) {
        mealList.forEach(it => {
          kcal += it.kcal || 0
          protein += it.protein || 0
          carbs += it.carbs || 0
          fat += it.fat || 0
        })
      }
    })
    return { kcal, protein, carbs, fat }
  }, [formData.meals])

  const targetProtein = Number(formData.proteinGrams) || 150
  const proteinGap = Math.max(0, targetProtein - dayTotals.protein)
  const proteinProgress = targetProtein > 0 ? Math.min(100, Math.round((dayTotals.protein / targetProtein) * 100)) : 0

  return (
    <div
      className="fixed inset-0 z-[100] w-screen h-screen bg-[var(--bg)] flex flex-col overflow-hidden text-[var(--label)] animate-in fade-in"
      dir="rtl"
    >
      {/* 1. Fullscreen Dedicated Header Bar */}
      <header className="flex-none px-4 py-3 bg-[var(--surface-1)] border-b border-black/10 dark:border-white/10 flex items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center cursor-pointer transition-colors"
            title="بستن بدون ذخیره"
          >
            <Icon name="xmark" style={{ fontSize: 16 }} />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base font-black text-[var(--label)] m-0 truncate">
                {isFa ? `تنظیم رژیم: ${formData.dayName}` : `Edit: ${formData.dayName}`}
              </h1>
              <button
                type="button"
                onClick={() => handleUpdateField('isRestDay', !formData.isRestDay)}
                className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold cursor-pointer transition-colors ${
                  formData.isRestDay
                    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                }`}
              >
                {formData.isRestDay ? 'روز استراحت' : 'روز تمرین'}
              </button>
            </div>
            <p className="text-[11.5px] text-[var(--label-2)] m-0 mt-0.5 truncate">
              {formData.targetKcal || 2000} kcal • {formData.proteinGrams || 150}g پروتئین
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors"
          >
            <Icon name="check" style={{ fontSize: 13 }} />
            <span>ذخیره تغییرات</span>
          </button>
        </div>
      </header>

      {/* 2. Main Layout Area */}
      <div className="flex-1 overflow-y-auto p-4 max-w-4xl w-full mx-auto space-y-4">
        {/* Targets & Coach Notes Card */}
        <div className="p-3.5 rounded-2xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--label)]">اهداف عددی روز (معیار کالری‌شمار):</span>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[var(--label-3)]">کپی این روز به:</span>
              <select
                value={targetCopyDay}
                onChange={e => setTargetCopyDay(Number(e.target.value))}
                className="p-1 text-xs rounded-lg bg-[var(--surface-2)] border border-black/10 dark:border-white/10"
              >
                {WEEK_DAYS_FA.filter(w => w.idx !== dayIndex).map(w => (
                  <option key={w.idx} value={w.idx}>{w.name}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => onDuplicateToDay(dayIndex, targetCopyDay)}
                className="px-2.5 py-1 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] font-bold text-xs cursor-pointer"
              >
                کپی
              </button>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            <div>
              <span className="text-[10px] text-[var(--label-2)] block mb-1">کالری کل</span>
              <input
                type="number"
                value={formData.targetKcal || ''}
                onChange={e => handleUpdateField('targetKcal', Number(e.target.value))}
                className="w-full text-center font-black p-2 text-xs rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10 font-mono text-emerald-600 dark:text-emerald-400"
              />
            </div>
            <div>
              <span className="text-[10px] text-[var(--label-2)] block mb-1">پروتئین (گرم)</span>
              <input
                type="number"
                value={formData.proteinGrams || ''}
                onChange={e => handleUpdateField('proteinGrams', Number(e.target.value))}
                className="w-full text-center font-bold p-2 text-xs rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10 font-mono"
              />
            </div>
            <div>
              <span className="text-[10px] text-[var(--label-2)] block mb-1">کربوهیدرات (گرم)</span>
              <input
                type="number"
                value={formData.carbsGrams || ''}
                onChange={e => handleUpdateField('carbsGrams', Number(e.target.value))}
                className="w-full text-center font-bold p-2 text-xs rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10 font-mono"
              />
            </div>
            <div>
              <span className="text-[10px] text-[var(--label-2)] block mb-1">چربی (گرم)</span>
              <input
                type="number"
                value={formData.fatGrams || ''}
                onChange={e => handleUpdateField('fatGrams', Number(e.target.value))}
                className="w-full text-center font-bold p-2 text-xs rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10 font-mono"
              />
            </div>
          </div>

          <div>
            <input
              type="text"
              value={formData.coachNotes || ''}
              onChange={e => handleUpdateField('coachNotes', e.target.value)}
              placeholder="نکته یا توصیه رژیمی این روز (اختیاری)"
              className="w-full p-2 text-xs rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10"
            />
          </div>
        </div>

        {/* Protein Target & Gap Analyzer */}
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-blue-500/10 border border-emerald-500/20 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-3 w-full sm:w-auto flex-1">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-base shrink-0 border border-emerald-500/30">
              ⚡
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-black text-[var(--label)]">پروتئین ورزشی روز:</span>
                <span className="font-mono font-black text-emerald-600 dark:text-emerald-400">
                  {toPersianDigits(dayTotals.protein)} / {toPersianDigits(targetProtein)} گرم ({toPersianDigits(proteinProgress)}٪)
                </span>
              </div>
              <div className="w-full bg-black/10 dark:bg-white/10 rounded-full h-2 mt-1.5 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-300"
                  style={{ width: `${proteinProgress}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2.5 w-full sm:w-auto shrink-0">
            <div className="text-right sm:text-left font-mono text-[11px]">
              {proteinGap > 0 ? (
                <span className="text-amber-600 dark:text-amber-400 font-bold">
                  کسری: {toPersianDigits(proteinGap)}g پروتئین
                </span>
              ) : (
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                  ✓ سقف پروتئین تامین شد
                </span>
              )}
            </div>

            {proteinGap > 0 && (
              <button
                type="button"
                onClick={() => {
                  setAddMode('catalog')
                  setAthleteOnly(true)
                  if (minProtein === 0) setMinProtein(15)
                }}
                className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black cursor-pointer shadow-xs active:scale-95 transition-all shrink-0 flex items-center gap-1"
              >
                <span>تامین کسری</span>
                <span className="text-xs">⚡</span>
              </button>
            )}
          </div>
        </div>

        {/* Athletic Nutrition Quality Radar */}
        <DietQualityRadarCard dayRegimen={formData} compact />

        {/* 3. Slot Selector Tabs */}
        <div>
          <div className="grid grid-cols-4 gap-2">
            {slots.map(s => {
              const count = formData.meals?.[s.key]?.length || 0
              const isSelected = selectedSlot === s.key
              const slotKcal = (formData.meals?.[s.key] || []).reduce((acc, it) => acc + (it.kcal || 0), 0)

              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setSelectedSlot(s.key)}
                  className={`p-3 rounded-2xl text-right transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-md scale-[1.01]'
                      : 'bg-[var(--surface-1)] text-[var(--label-2)] border-black/5 dark:border-white/5 hover:bg-[var(--surface-2)]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-black">{s.label}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-black/10 dark:bg-white/10">
                      {toPersianDigits(count)}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono opacity-80">
                    {toPersianDigits(slotKcal)} kcal
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* 4. Active Slot Meals Summary Card */}
        <div className="p-4 rounded-2xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-black text-[var(--label)] m-0">
                اقلام برنامه‌ریزی‌شده {slots.find(s => s.key === selectedSlot)?.label}:
              </h3>
              <button
                type="button"
                onClick={() => setIsAutoBalanceModalOpen(true)}
                className="px-2 py-0.5 rounded-lg bg-teal-500/15 hover:bg-teal-500/25 text-teal-700 dark:text-teal-300 text-[10.5px] font-bold cursor-pointer transition-all flex items-center gap-1 border border-teal-500/25"
                title="چینش خودکار هوشمند پروتئین و کربو این وعده"
              >
                <span>⚡</span>
                <span>چینش خودکار</span>
              </button>
            </div>
            <span className="text-[11px] font-mono text-[var(--label-2)]">
              مجموع: {toPersianDigits(slotTotals.kcal)} kcal (P: {toPersianDigits(slotTotals.protein)}g | C: {toPersianDigits(slotTotals.carbs)}g | F: {toPersianDigits(slotTotals.fat)}g)
            </span>
          </div>

          <div className="space-y-1.5">
            {currentSlotItems.map(item => (
              <div
                key={item.id}
                className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5"
              >
                <div className="flex items-center gap-2 min-w-0">
                  {item.icon && <span className="text-base flex-none">{item.icon}</span>}
                  <div className="min-w-0">
                    <div className="font-bold text-xs text-[var(--label)] truncate">{item.name}</div>
                    <div className="text-[11px] text-[var(--label-2)] font-mono">
                      {item.amount} • {toPersianDigits(item.kcal)} kcal (P: {toPersianDigits(item.protein)}g | C: {toPersianDigits(item.carbs)}g | F: {toPersianDigits(item.fat)}g)
                      {item.note && <span className="text-amber-600 dark:text-amber-400 mr-1.5">({item.note})</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOpenSubstitutes(item)}
                    className="w-7 h-7 rounded-lg text-emerald-600 hover:bg-emerald-500/10 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                    title="جایگزین‌های معادل پروتئین"
                  >
                    <span className="text-xs">🔄</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(selectedSlot, item.id)}
                    className="w-7 h-7 rounded-lg text-rose-500 hover:bg-rose-500/10 flex items-center justify-center shrink-0 cursor-pointer"
                    title="حذف"
                  >
                    <Icon name="trash" style={{ fontSize: 13 }} />
                  </button>
                </div>
              </div>
            ))}

            {currentSlotItems.length === 0 && (
              <div className="text-center py-5 text-xs text-[var(--label-3)] bg-[var(--surface-2)] rounded-xl">
                هیچ غذایی برای این وعده تعریف نشده است. از بانک زیر یا ثبت دستی اضافه کنید.
              </div>
            )}
          </div>
        </div>

        {/* 5. Food Adder Section (Catalog vs Manual) */}
        <div className="p-4 rounded-2xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-[var(--label)]">
              افزودن غذا به {slots.find(s => s.key === selectedSlot)?.label}:
            </span>
            <div className="flex rounded-xl bg-[var(--surface-2)] p-0.5">
              <button
                type="button"
                onClick={() => setAddMode('catalog')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  addMode === 'catalog'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                بانک غذاهای آماده
              </button>
              <button
                type="button"
                onClick={() => setAddMode('manual')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  addMode === 'manual'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                ثبت دستی دلخواه
              </button>
            </div>
          </div>

          {/* Mode A: Food Database Catalog */}
          {addMode === 'catalog' && (
            <div className="space-y-3">
              {/* Search Bar */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="جستجو در بین غذاهای ورزشی و ایرانی (مثلاً سینه مرغ، برنج، جو دوسر...)"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full p-2.5 pr-8 text-xs rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10"
                />
                <span className="absolute right-2.5 top-3 text-[var(--label-3)]">
                  <Icon name="magnifyingGlass" style={{ fontSize: 13 }} />
                </span>
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute left-2.5 top-2.5 text-xs text-[var(--label-3)]"
                  >
                    پاک کردن
                  </button>
                )}
              </div>

              {/* Category Chips */}
              <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-lg whitespace-nowrap font-bold transition-colors cursor-pointer shrink-0 ${
                      selectedCategory === cat.id
                        ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                        : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Athletic Sports Food Toolbar */}
              <div className="p-2.5 rounded-xl bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !athleteOnly
                      setAthleteOnly(next)
                      if (next && minProtein === 0) setMinProtein(15)
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs active:scale-95 ${
                      athleteOnly
                        ? 'bg-emerald-600 text-white shadow-emerald-500/20'
                        : 'bg-[var(--surface-2)] text-[var(--label)] border border-emerald-500/30'
                    }`}
                  >
                    <span>⚡</span>
                    <span>فیلتر غذاهای ورزشی (High-Protein)</span>
                  </button>

                  {athleteOnly && (
                    <button
                      type="button"
                      onClick={() => {
                        setAthleteOnly(false)
                        setMinProtein(0)
                        setProteinSource('all')
                      }}
                      className="text-[11px] text-[var(--label-3)] hover:text-rose-500 underline cursor-pointer"
                    >
                      بازنشانی فیلتر ورزشی
                    </button>
                  )}
                </div>

                {athleteOnly && (
                  <div className="space-y-1.5 pt-1 text-[10.5px]">
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                      <span className="font-bold text-[var(--label-2)] shrink-0">حداقل پروتئین:</span>
                      {[
                        { label: 'همه', val: 0 },
                        { label: '+۱۰g', val: 10 },
                        { label: '+۱۵g', val: 15 },
                        { label: '+۲۰g', val: 20 },
                        { label: '+۲۵g', val: 25 },
                      ].map(p => (
                        <button
                          key={p.val}
                          type="button"
                          onClick={() => setMinProtein(p.val)}
                          className={`px-2 py-0.5 rounded-md font-bold font-mono transition-all cursor-pointer ${
                            minProtein === p.val
                              ? 'bg-emerald-600 text-white'
                              : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                      <span className="font-bold text-[var(--label-2)] shrink-0">منبع پروتئین:</span>
                      {[
                        { id: 'all', label: 'همه 🍽️' },
                        { id: 'animal', label: 'گوشت و مرغ 🥩' },
                        { id: 'seafood', label: 'دریایی 🐟' },
                        { id: 'plant_vegan', label: 'گیاهی 🥗' },
                        { id: 'dairy', label: 'لبنیات 🧀' },
                      ].map(s => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setProteinSource(s.id)}
                          className={`px-2 py-0.5 rounded-md font-bold transition-all cursor-pointer whitespace-nowrap ${
                            proteinSource === s.id
                              ? 'bg-teal-600 text-white'
                              : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Food Items Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
                {filteredFoods.map(food => (
                  <div
                    key={food.id}
                    className="p-2.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-black/5 dark:border-white/5 flex items-center justify-between gap-2 transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xl flex-none">{food.icon || '🍽️'}</span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-xs text-[var(--label)] truncate">{food.nameFa}</span>
                          {(food.isHighProtein || (food.proteinPer100g >= 12) || ((food.percentEnergy || 0) >= 0.25)) && (
                            <span className="px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-mono text-[9px] font-black shrink-0">
                              ⚡ {toPersianDigits(food.proteinPer100g)}g
                            </span>
                          )}
                          {food.proteinSource && food.proteinSource !== 'other' && (
                            <span className="text-[10px]">
                              {food.proteinSource === 'animal' ? '🥩' :
                               food.proteinSource === 'seafood' ? '🐟' :
                               food.proteinSource === 'plant_vegan' ? '🥗' : '🧀'}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[var(--label-3)] font-mono">
                          ۱۰۰گ: {toPersianDigits(food.kcalPer100g)} kcal | P: {toPersianDigits(food.proteinPer100g)}g
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleAddCatalogFood(food, 100)}
                        className="px-2 py-1 rounded-lg bg-emerald-600/15 hover:bg-emerald-600 text-emerald-700 dark:text-emerald-300 hover:text-white font-bold text-[11px] transition-colors cursor-pointer"
                        title="افزودن ۱۰۰ گرم"
                      >
                        + ۱۰۰گ
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAddCatalogFood(food, 150)}
                        className="px-2 py-1 rounded-lg bg-emerald-600/15 hover:bg-emerald-600 text-emerald-700 dark:text-emerald-300 hover:text-white font-bold text-[11px] transition-colors cursor-pointer"
                        title="افزودن ۱۵۰ گرم"
                      >
                        + ۱۵۰گ
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Mode B: Manual Entry */}
          {addMode === 'manual' && (
            <form onSubmit={handleAddManualItem} className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">نام غذا:</label>
                  <input
                    type="text"
                    placeholder="مثلاً: فیله مرغ تنوری با آویشن"
                    value={manualItem.name}
                    onChange={e => setManualItem(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full p-2 text-xs rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">مقدار یا واحد:</label>
                  <input
                    type="text"
                    placeholder="مثلاً: ۲۰۰ گرم / ۲ تکه"
                    value={manualItem.amount}
                    onChange={e => setManualItem(prev => ({ ...prev, amount: e.target.value }))}
                    className="w-full p-2 text-xs rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10"
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="block text-[10px] text-[var(--label-2)] mb-1">کالری (kcal):</label>
                  <input
                    type="number"
                    value={manualItem.kcal}
                    onChange={e => setManualItem(prev => ({ ...prev, kcal: e.target.value }))}
                    className="w-full p-2 text-center text-xs rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-[var(--label-2)] mb-1">پروتئین (g):</label>
                  <input
                    type="number"
                    value={manualItem.protein}
                    onChange={e => setManualItem(prev => ({ ...prev, protein: e.target.value }))}
                    className="w-full p-2 text-center text-xs rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-[var(--label-2)] mb-1">کربوهیدرات (g):</label>
                  <input
                    type="number"
                    value={manualItem.carbs}
                    onChange={e => setManualItem(prev => ({ ...prev, carbs: e.target.value }))}
                    className="w-full p-2 text-center text-xs rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-[var(--label-2)] mb-1">چربی (g):</label>
                  <input
                    type="number"
                    value={manualItem.fat}
                    onChange={e => setManualItem(prev => ({ ...prev, fat: e.target.value }))}
                    className="w-full p-2 text-center text-xs rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10 font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-sm transition-colors"
              >
                <Icon name="plus" style={{ fontSize: 13 }} />
                <span>افزودن این غذا به {slots.find(s => s.key === selectedSlot)?.label}</span>
              </button>
            </form>
          )}
        </div>

        {/* Smart Food Macro Substitutes Modal */}
        <FoodSubstitutesModal
          isOpen={isSubstitutesModalOpen}
          onClose={() => setIsSubstitutesModalOpen(false)}
          sourceFood={substituteTargetItem}
          onApplySubstitute={handleApplySubstitute}
          onAppendNote={handleAppendNoteToFood}
        />

        {/* Smart Auto-Balance Meal Modal */}
        <AutoBalanceMealModal
          isOpen={isAutoBalanceModalOpen}
          onClose={() => setIsAutoBalanceModalOpen(false)}
          initialTargetProtein={Math.round((formData.proteinGrams || 160) / 4)}
          initialTargetKcal={Math.round((formData.targetKcal || 2200) / 4)}
          mealTitle={slots.find(s => s.key === selectedSlot)?.label || 'وعده'}
          onAddItems={handleAddAutoBalancedItems}
        />
      </div>
    </div>
  )
}
