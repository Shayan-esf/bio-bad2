import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { FOOD_DATABASE } from '../../../../domains/calories/calorie-dataset.js'
import { FOOD_UNITS, MEAL_SLOTS, toFaNum } from '../../../../domains/calories/calorie-data.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'

const CATEGORIES = [
  { id: 'all', labelFa: 'همه غذاها' },
  { id: 'stews_rice', labelFa: 'خورش و پلو' },
  { id: 'traditional', labelFa: 'سنتی و آش' },
  { id: 'bread_grains', labelFa: 'نان و غلات' },
  { id: 'dairy_breakfast', labelFa: 'لبنیات و صبحانه' },
  { id: 'fruits_salads', labelFa: 'میوه و سالاد' },
  { id: 'fitness_protein', labelFa: 'پروتئین فیتنس' },
  { id: 'fast_food', labelFa: 'فست‌فود' },
]

export default function ManualEntryFlow({
  initialSlot = 'lunch',
  onClose,
  onSelectItemForPortion,
  onCommitBasket,
}) {
  const [selectedSlot, setSelectedSlot] = useState(initialSlot)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')

  const filteredFoods = useMemo(() => {
    return FOOD_DATABASE.filter(f => {
      const matchCat = activeCategory === 'all' || f.category === activeCategory
      const matchQuery =
        !searchQuery ||
        f.nameFa.includes(searchQuery) ||
        (f.nameEn && f.nameEn.toLowerCase().includes(searchQuery.toLowerCase()))
      return matchCat && matchQuery
    })
  }, [searchQuery, activeCategory])

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex flex-col justify-end md:justify-center items-center p-0 md:p-4 select-none" style={{ direction: 'rtl' }}>
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        className="card select-none w-full max-w-xl rounded-t-3xl md:rounded-3xl p-0 overflow-hidden shadow-2xl flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="p-4 border-b border-black/5 dark:border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CardIcon name="search" tone="emerald" size="md" />
            <div>
              <h2 className="text-[15px] font-black text-[var(--label)] m-0 leading-tight">
                پایگاه غذاهای اصیل ایرانی
              </h2>
              <p className="text-[11px] text-[var(--label-2)] font-medium mt-0.5">
                جستجو و انتخاب از بیش از ۴۰ غذای پرکاربرد و اصیل
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="iconbtn cursor-pointer"
          >
            <Icon name="xmark" size={16} />
          </button>
        </div>

        {/* Slot Selector Strip */}
        <div className="px-4 py-2.5 bg-[var(--surface-2)] border-b border-black/5 dark:border-white/5 flex items-center justify-between">
          <span className="text-xs font-black text-[var(--label-2)]">ثبت در وعده:</span>
          <div className="flex items-center gap-1.5">
            {['breakfast', 'lunch', 'dinner', 'snack'].map(s => {
              const info = MEAL_SLOTS[s]
              const active = selectedSlot === s
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSelectedSlot(s)}
                  className={`px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    active
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : 'bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5'
                  }`}
                >
                  {info.labelFa}
                </button>
              )
            })}
          </div>
        </div>

        {/* Search Bar */}
        <div className="p-4 pb-2">
          <div className="relative">
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--label-2)]">
              <Icon name="search" size={18} />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="جستجوی غذا (مثلاً: قورمه‌سبزی، نان سنگک، سینه مرغ...)"
              className="w-full pl-10 pr-10 py-3 rounded-2xl bg-[var(--surface-input)] border border-black/5 dark:border-white/5 focus:border-emerald-500 text-[var(--label)] text-xs font-bold transition-all outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer"
              >
                <Icon name="xmark" size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="px-4 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {CATEGORIES.map(c => {
            const active = activeCategory === c.id
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveCategory(c.id)}
                className={`px-3 py-1.5 rounded-xl text-xs whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'bg-emerald-600 text-white font-black shadow-2xs'
                    : 'bg-[var(--surface-2)] border border-black/5 dark:border-white/5 text-[var(--label-2)] hover:text-[var(--label)] font-bold'
                }`}
              >
                {c.labelFa}
              </button>
            )
          })}
        </div>

        {/* Food List */}
        <div className="p-4 overflow-y-auto flex-1 space-y-2">
          {filteredFoods.length === 0 ? (
            <div className="py-12 text-center text-[var(--label-2)]">
              <Icon name="search" size={28} className="mx-auto mb-2 opacity-40" />
              <p className="text-xs font-bold">غذایی با این عنوان یافت نشد</p>
            </div>
          ) : (
            filteredFoods.map(food => {
              const unitObj = FOOD_UNITS[food.defaultUnit] || FOOD_UNITS.grams
              const defGrams = food.defaultAmount * unitObj.gramEquivalent
              const defKcal = Math.round(food.kcalPer100g * (defGrams / 100))

              return (
                <div
                  key={food.id}
                  onClick={() => onSelectItemForPortion(food, selectedSlot)}
                  className="p-3.5 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-black/5 dark:border-white/5 hover:border-emerald-500/40 cursor-pointer transition-all flex items-center justify-between group shadow-2xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="text-2xl select-none w-10 h-10 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex items-center justify-center shadow-2xs">
                      {food.icon || '🍲'}
                    </div>
                    <div>
                      <div className="text-xs font-black text-[var(--label)] group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {food.nameFa}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 text-[11px] text-[var(--label-2)]">
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">
                          {toFaNum(food.defaultAmount)} {unitObj.labelFa} ({toFaNum(defGrams)} گرم)
                        </span>
                        <span>•</span>
                        <span className="font-mono text-[10px] font-bold">
                          P:{toFaNum(food.proteinPer100g)} C:{toFaNum(food.carbsPer100g)} F:{toFaNum(food.fatPer100g)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="text-left font-mono">
                      <div className="text-xs font-black text-[var(--label)]">
                        {toFaNum(defKcal)} کالری
                      </div>
                      <div className="text-[10px] text-[var(--label-2)] font-bold">
                        در ۱۰۰گ: {toFaNum(food.kcalPer100g)}
                      </div>
                    </div>

                    <div className="w-8 h-8 rounded-xl bg-[var(--surface)] border border-black/5 dark:border-white/5 text-[var(--label-2)] group-hover:bg-emerald-600 group-hover:text-white flex items-center justify-center transition-colors shadow-2xs">
                      <Icon name="plus" size={16} />
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </motion.div>
    </div>
  )
}
