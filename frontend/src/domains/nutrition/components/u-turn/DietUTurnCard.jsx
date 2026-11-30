import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { FOOD_DATABASE } from '@shared/lib/nutrition/calorie-dataset.js'
import {
  computeTodayUTurnStats,
  createUTurnLog,
  generateCompensatoryAdvice,
} from '../../lib/u-turn/diet-u-turn-model.js'

const POPULAR_CHEAT_FOODS = [
  { name: 'پیتزا مخصوص / پپرونی', calories: 290, unitName: '۱ اسلایس' },
  { name: 'چیپس نمکی یا فلفلی', calories: 520, unitName: '۱ بسته' },
  { name: 'بستنی شکلاتی یا سنتی', calories: 250, unitName: '۱ اسکوپ / عدد' },
  { name: 'برگر دوبل با پنیر', calories: 650, unitName: '۱ ساندویچ' },
  { name: 'نوشابه قوطی گازدار', calories: 140, unitName: '۱ قوطی' },
  { name: 'شیرینی دانمارکی یا خامه', calories: 340, unitName: '۱ عدد' },
]

export default function DietUTurnCard({
  logs = [],
  onAddLog = () => {},
  onDeleteLog = () => {},
  traineeName = '',
  initialExpanded = false,
  className = '',
}) {
  const [isExpanded, setIsExpanded] = useState(initialExpanded)
  const [entryMode, setEntryMode] = useState('dataset') // 'dataset' | 'manual'
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedFood, setSelectedFood] = useState(null)

  // Manual entry fields
  const [manualName, setManualName] = useState('')
  const [manualCalories, setManualCalories] = useState('300')

  // Units
  const [units, setUnits] = useState(1)
  const [showArchive, setShowArchive] = useState(false)

  // Today stats
  const todayStats = useMemo(() => computeTodayUTurnStats(logs), [logs])

  // Filtered dataset search
  const searchResults = useMemo(() => {
    if (entryMode !== 'dataset') return []
    const q = searchQuery.trim().toLowerCase()
    if (!q) return []
    return FOOD_DATABASE.filter(item => {
      const fa = item.nameFa || item.name || ''
      const en = item.nameEn || ''
      return fa.toLowerCase().includes(q) || en.toLowerCase().includes(q)
    }).slice(0, 8)
  }, [searchQuery, entryMode])

  // Current item calories
  const currentUnitCalories = useMemo(() => {
    if (entryMode === 'dataset') {
      if (selectedFood) {
        return Math.round(Number(selectedFood.kcalPer100g || selectedFood.calories || selectedFood.kcal || 250))
      }
      return 0
    }
    return Math.max(0, Math.round(Number(manualCalories) || 0))
  }, [entryMode, selectedFood, manualCalories])

  const currentTotalCalories = Math.round(currentUnitCalories * units)

  const handleSelectFood = food => {
    setSelectedFood(food)
    setSearchQuery(food.nameFa || food.name)
  }

  const handleSelectPreset = preset => {
    setEntryMode('dataset')
    setSelectedFood({
      nameFa: preset.name,
      kcalPer100g: preset.calories,
    })
    setSearchQuery(preset.name)
  }

  const handleSubmit = e => {
    e.preventDefault()
    const foodName =
      entryMode === 'dataset'
        ? selectedFood?.nameFa || selectedFood?.name || searchQuery.trim()
        : manualName.trim()

    if (!foodName) return

    const newLog = createUTurnLog({
      foodName,
      caloriesPerUnit: currentUnitCalories > 0 ? currentUnitCalories : 250,
      units,
      isManual: entryMode === 'manual',
    })

    onAddLog(newLog)

    // Reset form
    setSelectedFood(null)
    setSearchQuery('')
    setManualName('')
    setUnits(1)
  }

  // Archive items (past dates or all items with advice)
  const pastLogs = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0]
    return logs.filter(log => log && log.date !== todayStr)
  }, [logs])

  return (
    <div
      className={`rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3.5 sm:p-4 text-start font-sans shadow-xs transition-all ${className}`}
    >
      {/* 1. Header (Inshot / Accordion Clickable Bar) */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => setIsExpanded(prev => !prev)}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            setIsExpanded(prev => !prev)
          }
        }}
        className="flex cursor-pointer items-center justify-between gap-3 select-none"
        aria-expanded={isExpanded}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--amber)]/15 text-[var(--amber)] border border-[var(--amber)]/25">
            <Icon name="repeat" size={18} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[14px] font-black text-[var(--label)]">دور برگردان</span>
              <span className="rounded-full bg-[var(--amber)]/15 px-2 py-0.5 text-[10px] font-extrabold text-[var(--amber)]">
                پروتکل بازگشت رژیم
              </span>
            </div>
            <p className="truncate text-[11.5px] font-medium text-[var(--label-3)] mt-0.5">
              <span>وضعیت امروز: </span>
              <span className="font-bold text-[var(--label-2)]">
                {toPersianDigits(todayStats.count)} ثبت
              </span>
              {' • '}
              <span className="font-bold text-[var(--amber)]">
                {toPersianDigits(todayStats.totalCalories)} کالری
              </span>
            </p>
          </div>
        </div>

        <button
          type="button"
          aria-label={isExpanded ? 'بستن جزئیات دور برگردان' : 'باز کردن جزئیات دور برگردان'}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-3)] transition-transform"
        >
          <Icon name={isExpanded ? 'chevronUp' : 'chevronDown'} size={16} />
        </button>
      </div>

      {/* 2. Expandable Inshot Body */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="mt-4 space-y-4 border-t border-[var(--sep)] pt-3.5">
              {/* این ماژول چیست؟ Info Box */}
              <div className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3 text-start">
                <div className="flex items-center gap-1.5 text-[12px] font-black text-[var(--amber)]">
                  <Icon name="info" size={14} />
                  <span>این ماژول چیست؟</span>
                </div>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-[var(--label-2)]">
                  هر زمان که در مسیر تغذیه سالم تقلب کردید و خوراکی‌های پرکالری مصرف کردید، می‌توانید
                  با ثبت آن در این بخش، توصیه‌های جبرانی دریافت کنید. این توصیه‌ها فردای روز ثبت،
                  راس ساعت ۸ صبح برای شما ارسال خواهند شد.
                </p>
              </div>

              {/* وضعیت امروز */}
              <div className="space-y-2">
                <div className="text-[12px] font-black text-[var(--label)]">وضعیت امروز</div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-2.5 text-center">
                    <span className="block text-[10.5px] font-bold text-[var(--label-3)]">
                      تعداد ثبت‌ها
                    </span>
                    <span className="mt-1 block text-[17px] font-black tabular-nums text-[var(--label)]">
                      {toPersianDigits(todayStats.count)}
                    </span>
                  </div>

                  <div className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-2.5 text-center">
                    <span className="block text-[10.5px] font-bold text-[var(--label-3)]">
                      مجموع کالری
                    </span>
                    <span className="mt-1 block text-[17px] font-black tabular-nums text-[var(--amber)]">
                      {toPersianDigits(todayStats.totalCalories)}
                    </span>
                  </div>
                </div>

                {/* ثبت‌های امروز */}
                <div className="mt-2 space-y-1.5">
                  <span className="block text-[11px] font-bold text-[var(--label-3)]">
                    ثبت‌های امروز
                  </span>

                  {todayStats.todayLogs.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[var(--sep)] p-3 text-center text-[11.5px] text-[var(--label-3)]">
                      هنوز چیزی ثبت نشده است.
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {todayStats.todayLogs.map(item => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2 text-[12px]"
                        >
                          <div className="min-w-0">
                            <span className="font-bold text-[var(--label)]">{item.foodName}</span>
                            <span className="me-2 ms-2 text-[11px] text-[var(--label-3)]">
                              ({toPersianDigits(item.units)} واحد)
                            </span>
                            <span className="font-black text-[var(--amber)] tabular-nums">
                              {toPersianDigits(item.totalCalories)} کالری
                            </span>
                            {item.timeStr && (
                              <span className="ms-2 text-[10.5px] text-[var(--label-4)] tabular-nums">
                                ساعت {toPersianDigits(item.timeStr)}
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => onDeleteLog(item.id)}
                            aria-label={`حذف ثبت ${item.foodName}`}
                            className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[var(--red)] hover:bg-[var(--red)]/10 transition-colors"
                          >
                            <Icon name="trash" size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* افزودن ثبت جدید */}
              <form onSubmit={handleSubmit} className="space-y-3 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3 sm:p-3.5">
                <div>
                  <div className="text-[12px] font-black text-[var(--label)]">افزودن ثبت جدید</div>
                  <p className="mt-0.5 text-[11px] text-[var(--label-3)]">
                    ابتدا ماده غذایی را انتخاب کنید، بعد تعداد واحد مصرف‌شده را وارد کنید.
                  </p>
                </div>

                {/* Switcher Mode: Dataset vs Manual */}
                <div className="flex gap-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface-3)] p-1">
                  <button
                    type="button"
                    data-mode="dataset"
                    onClick={() => setEntryMode('dataset')}
                    className={`flex-1 cursor-pointer rounded-md py-1 text-[11px] font-extrabold transition-colors ${
                      entryMode === 'dataset'
                        ? 'bg-[var(--surface)] text-[var(--label)] shadow-xs'
                        : 'text-[var(--label-3)] hover:text-[var(--label-2)]'
                    }`}
                  >
                    جستجو در دیتابیس غذا
                  </button>
                  <button
                    type="button"
                    data-mode="manual"
                    onClick={() => setEntryMode('manual')}
                    className={`flex-1 cursor-pointer rounded-md py-1 text-[11px] font-extrabold transition-colors ${
                      entryMode === 'manual'
                        ? 'bg-[var(--surface)] text-[var(--label)] shadow-xs'
                        : 'text-[var(--label-3)] hover:text-[var(--label-2)]'
                    }`}
                  >
                    ثبت دستی خوراکی
                  </button>
                </div>

                {/* Food Input */}
                {entryMode === 'dataset' ? (
                  <div className="space-y-2">
                    <label className="block text-[11px] font-bold text-[var(--label-2)]">
                      ماده غذایی
                    </label>

                    {/* Quick popular picks */}
                    <div className="flex flex-wrap gap-1.5">
                      {POPULAR_CHEAT_FOODS.map(f => (
                        <button
                          key={f.name}
                          type="button"
                          onClick={() => handleSelectPreset(f)}
                          className="rounded-lg border border-[var(--sep)] bg-[var(--surface)] px-2 py-1 text-[10.5px] font-bold text-[var(--label-2)] hover:border-[var(--amber)]/40 hover:text-[var(--amber)] transition-colors"
                        >
                          {f.name}
                        </button>
                      ))}
                    </div>

                    <div className="relative">
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={e => {
                          setSearchQuery(e.target.value)
                          setSelectedFood(null)
                        }}
                        placeholder="جستجو: پیتزا، چیپس، بستنی ..."
                        className="w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 py-2 text-[12.5px] text-[var(--label)] placeholder:text-[var(--label-4)] focus:border-[var(--amber)] focus:outline-none"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('')
                            setSelectedFood(null)
                          }}
                          className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--label-3)] hover:text-[var(--label)]"
                        >
                          <Icon name="x" size={13} />
                        </button>
                      )}
                    </div>

                    {/* Autocomplete dropdown suggestions */}
                    {searchResults.length > 0 && !selectedFood && (
                      <div className="max-h-36 overflow-y-auto rounded-xl border border-[var(--sep)] bg-[var(--surface)] p-1 shadow-lg space-y-0.5">
                        {searchResults.map(item => (
                          <div
                            key={item.id || item.nameFa}
                            role="button"
                            tabIndex={0}
                            onClick={() => handleSelectFood(item)}
                            onKeyDown={e => {
                              if (e.key === 'Enter') handleSelectFood(item)
                            }}
                            className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-[11.5px] hover:bg-[var(--surface-2)]"
                          >
                            <span className="font-bold text-[var(--label)]">
                              {item.nameFa || item.name}
                            </span>
                            <span className="text-[10.5px] font-black text-[var(--amber)] tabular-nums">
                              {toPersianDigits(
                                Math.round(Number(item.kcalPer100g || item.calories || 250))
                              )}{' '}
                              کالری
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
                        نام خوراکی
                      </label>
                      <input
                        type="text"
                        value={manualName}
                        onChange={e => setManualName(e.target.value)}
                        placeholder="نام خوراکی (مثال: کیک خامه، باقلوا)"
                        className="w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 py-2 text-[12px] text-[var(--label)] placeholder:text-[var(--label-4)] focus:border-[var(--amber)] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
                        کالری هر واحد
                      </label>
                      <input
                        type="number"
                        value={manualCalories}
                        onChange={e => setManualCalories(e.target.value)}
                        placeholder="کالری هر واحد (کیلوکالری)"
                        className="w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 py-2 text-[12px] text-[var(--label)] placeholder:text-[var(--label-4)] focus:border-[var(--amber)] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {/* Units Counter */}
                <div>
                  <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
                    تعداد واحد مصرف‌شده
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center rounded-xl border border-[var(--sep)] bg-[var(--surface)] p-1">
                      <button
                        type="button"
                        onClick={() => setUnits(u => Math.max(0.5, Number((u - 0.5).toFixed(1))))}
                        className="grid h-8 w-8 place-items-center rounded-lg text-[var(--label-2)] hover:bg-[var(--surface-2)]"
                      >
                        <Icon name="minus" size={14} />
                      </button>
                      <span className="min-w-16 text-center text-[13px] font-black tabular-nums text-[var(--label)]">
                        {toPersianDigits(units)} واحد
                      </span>
                      <button
                        type="button"
                        onClick={() => setUnits(u => Number((u + 0.5).toFixed(1)))}
                        className="grid h-8 w-8 place-items-center rounded-lg text-[var(--label-2)] hover:bg-[var(--surface-2)]"
                      >
                        <Icon name="plus" size={14} />
                      </button>
                    </div>

                    {currentTotalCalories > 0 && (
                      <span className="text-[12px] font-black text-[var(--amber)]">
                        معادل {toPersianDigits(currentTotalCalories)} کالری
                      </span>
                    )}
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="w-full cursor-pointer rounded-xl bg-[var(--amber)] py-2.5 text-[13px] font-black text-[#20160a] shadow-xs hover:brightness-105 active:scale-[0.98] transition-all"
                >
                  ثبت
                </button>
              </form>

              {/* آخرین دوربرگردون‌ها */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="text-[12px] font-black text-[var(--label)]">آخرین دوربرگردون‌ها</div>
                  <button
                    type="button"
                    onClick={() => setShowArchive(prev => !prev)}
                    className="text-[11px] font-bold text-[var(--amber)] hover:underline"
                  >
                    {showArchive ? 'بستن آرشیو' : 'مشاهده آرشیو'}
                  </button>
                </div>

                {showArchive && pastLogs.length > 0 ? (
                  <div className="space-y-2">
                    {pastLogs.map(item => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-2.5 text-[11.5px]"
                      >
                        <div className="flex items-center justify-between font-bold text-[var(--label)]">
                          <span>{item.foodName}</span>
                          <span className="text-[10.5px] text-[var(--label-3)] tabular-nums">
                            {toPersianDigits(item.date)}
                          </span>
                        </div>
                        <div className="mt-1 text-[11px] text-[var(--amber)] font-medium">
                          {generateCompensatoryAdvice(item)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-[var(--sep)] p-3 text-center text-[11.5px] text-[var(--label-3)]">
                    فعلاً پیشنهادی ثبت نشده است.
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
