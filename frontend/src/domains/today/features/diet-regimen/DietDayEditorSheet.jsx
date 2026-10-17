import { useState, useMemo } from 'react'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { WEEK_DAYS_FA } from '../../../../lib/diet/diet-service.js'
import { FOOD_DATABASE } from '../../../calories/calorie-dataset.js'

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

  // Categories list
  const categories = [
    { id: 'all', label: 'همه غذاها' },
    { id: 'stews_rice', label: 'خورش و پلو' },
    { id: 'bread_grains', label: 'نان و غلات' },
    { id: 'dairy_breakfast', label: 'لبنیات و صبحانه' },
    { id: 'fruits_salads', label: 'میوه و سالاد' },
    { id: 'traditional', label: 'سنتی و پروتئینی' },
  ]

  // Filtered Food Database
  const filteredFoods = useMemo(() => {
    let list = FOOD_DATABASE
    if (selectedCategory !== 'all') {
      list = list.filter(f => f.category === selectedCategory)
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      list = list.filter(
        f =>
          f.nameFa.toLowerCase().includes(q) ||
          f.nameEn?.toLowerCase().includes(q)
      )
    }
    return list.slice(0, 36) // Keep performant
  }, [selectedCategory, searchQuery])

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
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black text-[var(--label)] m-0">
              اقلام برنامه‌ریزی‌شده {slots.find(s => s.key === selectedSlot)?.label}:
            </h3>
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
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveItem(selectedSlot, item.id)}
                  className="w-7 h-7 rounded-lg text-rose-500 hover:bg-rose-500/10 flex items-center justify-center shrink-0 cursor-pointer"
                  title="حذف"
                >
                  <Icon name="trash" style={{ fontSize: 13 }} />
                </button>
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
                        <div className="font-bold text-xs text-[var(--label)] truncate">{food.nameFa}</div>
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
      </div>
    </div>
  )
}
