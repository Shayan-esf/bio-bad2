import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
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
  { name: 'بستنی شکلاتی یا سنتی', calories: 250, unitName: '۱ اسکوپ' },
  { name: 'برگر دوبل با پنیر', calories: 650, unitName: '۱ ساندویچ' },
  { name: 'نوشابه قوطی گازدار', calories: 140, unitName: '۱ قوطی' },
  { name: 'شیرینی دانمارکی یا خامه', calories: 340, unitName: '۱ عدد' },
]

function buildRecoveryChecklist(totalCalories) {
  if (totalCalories > 800) {
    return [
      '۵۰۰ تا ۷۵۰ میلی‌لیتر آب اضافه تا شب و فردا صبح',
      '۴۰ دقیقه پیاده‌روی سبک یا ناشتا فردا صبح',
      'کاهش ۳۰٪ کربوهیدرات ساده در وعدهٔ ناهار فردا و افزایش فیبر',
    ]
  }
  if (totalCalories > 400) {
    return [
      '۲ لیوان آب بیشتر برای تعادل سدیم و گوارش',
      '۳۰ دقیقه پیاده‌روی یا فعالیت سبک فردا',
      'صبحانهٔ فردا را ۱ ساعت دیرتر و با پروتئین بالا میل کن',
    ]
  }
  return [
    'بدون استرس به وعدهٔ بعدی طبق برنامهٔ عادی برگرد',
    'یک لیوان آب اضافه و صبحانهٔ پُرپروتئین فردا صبح',
  ]
}

export default function DietUTurnCard({
  logs = [],
  onAddLog = () => {},
  onDeleteLog = () => {},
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
  const [note, setNote] = useState('')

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
  const canSubmit = entryMode === 'dataset'
    ? Boolean(selectedFood?.nameFa || selectedFood?.name || searchQuery.trim())
    : Boolean(manualName.trim())

  const handleSelectFood = food => {
    setSelectedFood(food)
    setSearchQuery(food.nameFa || food.name)
  }

  const handleSelectPreset = preset => {
    setEntryMode('dataset')
    setSelectedFood({
      nameFa: preset.name,
      kcalPer100g: preset.calories,
      unitName: preset.unitName,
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
      note,
    })

    onAddLog(newLog)

    // Reset form
    setSelectedFood(null)
    setSearchQuery('')
    setManualName('')
    setNote('')
    setUnits(1)
  }

  // Archive items (past dates)
  const pastLogs = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0]
    return logs.filter(log => log && log.date !== todayStr)
  }, [logs])

  const recoveryChecklist = useMemo(
    () => buildRecoveryChecklist(todayStats.totalCalories),
    [todayStats.totalCalories]
  )

  return (
    <div
      className={`card emerald rounded-3xl border border-emerald-500/15 bg-[var(--surface-1)] p-4 text-start font-sans shadow-sm transition-all ${className}`}
      data-tone="emerald"
    >
      {/* 1. Header (Accordion Clickable Bar) */}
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
        <div className="flex min-w-0 items-center gap-3">
          <CardIcon name="repeat" tone="emerald" size="md" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-sm font-black text-[var(--label)]">دور برگردان</span>
              <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">
                پروتکل بازگشت رژیم
              </span>
            </div>
            <p className="mb-0 mt-0.5 truncate text-[11.5px] font-medium text-[var(--label-2)]">
              <span>وضعیت امروز: </span>
              <span className="font-bold text-[var(--label)]">
                {toPersianDigits(todayStats.count)} ثبت
              </span>
              {' • '}
              <span className="font-extrabold text-emerald-700 dark:text-emerald-300">
                {toPersianDigits(todayStats.totalCalories)} کالری
              </span>
            </p>
          </div>
        </div>

        <button
          type="button"
          aria-label={isExpanded ? 'بستن جزئیات دور برگردان' : 'باز کردن جزئیات دور برگردان'}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-700 transition-transform dark:text-emerald-300"
        >
          <Icon name={isExpanded ? 'chevronUp' : 'chevronDown'} size={16} />
        </button>
      </div>

      {/* 2. Expandable Body */}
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
              <div className="rounded-2xl border border-emerald-500/15 bg-emerald-500/[0.06] p-3 text-start">
                <div className="flex items-center gap-1.5 text-[12px] font-black text-emerald-700 dark:text-emerald-300">
                  <Icon name="info" size={14} />
                  <span>این ماژول چیست؟</span>
                </div>
                <p className="mb-0 mt-1.5 text-[11.5px] leading-relaxed text-[var(--label-2)]">
                  هر زمان که در مسیر تغذیه سالم تقلب کردید و خوراکی‌های پرکالری مصرف کردید، می‌توانید
                  با ثبت آن در این بخش، توصیه‌های جبرانی دریافت کنید. این توصیه‌ها فردای روز ثبت،
                  راس ساعت ۸ صبح برای شما ارسال خواهند شد.
                </p>
              </div>

              {/* وضعیت امروز */}
              <div className="space-y-2.5">
                <div className="text-[12px] font-black text-[var(--label)]">وضعیت امروز</div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-2xl border border-emerald-500/15 bg-emerald-500/[0.05] p-2.5 text-center">
                    <span className="block text-[10.5px] font-bold text-[var(--label-2)]">
                      تعداد ثبت‌ها
                    </span>
                    <span className="mt-1 block text-[17px] font-black tabular-nums text-[var(--label)]">
                      {toPersianDigits(todayStats.count)}
                    </span>
                  </div>

                  <div className="rounded-2xl border border-emerald-500/15 bg-emerald-500/[0.05] p-2.5 text-center">
                    <span className="block text-[10.5px] font-bold text-[var(--label-2)]">
                      مجموع کالری
                    </span>
                    <span className="mt-1 block text-[17px] font-black tabular-nums text-emerald-700 dark:text-emerald-300">
                      {toPersianDigits(todayStats.totalCalories)}
                    </span>
                  </div>
                </div>

                {/* ثبت‌های امروز */}
                <div className="space-y-1.5">
                  <span className="block text-[11px] font-bold text-[var(--label-2)]">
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
                          className="flex items-start justify-between gap-2 rounded-xl border border-emerald-500/15 bg-[var(--surface-2)] px-3 py-2 text-[12px]"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                              <span className="font-bold text-[var(--label)]">{item.foodName}</span>
                              <span className="text-[11px] text-[var(--label-3)]">
                                ({toPersianDigits(item.units)} واحد)
                              </span>
                              <span className="font-black tabular-nums text-emerald-700 dark:text-emerald-300">
                                {toPersianDigits(item.totalCalories)} کالری
                              </span>
                              {item.timeStr && (
                                <span className="text-[10.5px] tabular-nums text-[var(--label-3)]">
                                  · ساعت {toPersianDigits(item.timeStr)}
                                </span>
                              )}
                            </div>
                            {item.note && (
                              <p className="mb-0 mt-1 text-[10.5px] text-[var(--label-2)]">
                                یادداشت: {item.note}
                              </p>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => onDeleteLog(item.id)}
                            aria-label={`حذف ثبت ${item.foodName}`}
                            className="grid h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-lg text-rose-500 transition-colors hover:bg-rose-500/10"
                          >
                            <Icon name="trash" size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* پروتکل جبرانی فوری وقتی امروز ثبت وجود دارد */}
                {todayStats.todayLogs.length > 0 && (
                  <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-[11.5px] font-black text-emerald-800 dark:text-emerald-200">
                        <Icon name="sparkles" size={13} />
                        <span>برنامهٔ جبرانی پیشنهادی</span>
                      </span>
                      <span className="rounded-full bg-emerald-600/15 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800 dark:text-emerald-200">
                        یادآور فردا ۸:۰۰ صبح
                      </span>
                    </div>
                    <p className="m-0 text-[11px] leading-relaxed text-[var(--label)]">
                      {generateCompensatoryAdvice({
                        foodName: todayStats.todayLogs[0].foodName,
                        totalCalories: todayStats.totalCalories,
                      })}
                    </p>
                    <ul className="m-0 space-y-1 p-0 list-none">
                      {recoveryChecklist.map(step => (
                        <li key={step} className="flex items-start gap-1.5 text-[11px] font-medium text-[var(--label-2)]">
                          <span className="font-black text-emerald-600 dark:text-emerald-400">✓</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* افزودن ثبت جدید */}
              <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-3.5">
                <div>
                  <div className="text-[12px] font-black text-[var(--label)]">افزودن ثبت جدید</div>
                  <p className="mb-0 mt-0.5 text-[11px] text-[var(--label-2)]">
                    ابتدا ماده غذایی را انتخاب کنید، بعد تعداد واحد مصرف‌شده را وارد کنید.
                  </p>
                </div>

                {/* Switcher Mode: Dataset vs Manual */}
                <div className="grid grid-cols-2 gap-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-1)] p-1">
                  <button
                    type="button"
                    data-mode="dataset"
                    onClick={() => setEntryMode('dataset')}
                    className={`cursor-pointer rounded-lg py-1.5 text-[11px] font-extrabold transition-colors ${
                      entryMode === 'dataset'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-[var(--label-2)] hover:text-emerald-700 dark:hover:text-emerald-300'
                    }`}
                  >
                    جستجو در دیتابیس غذا
                  </button>
                  <button
                    type="button"
                    data-mode="manual"
                    onClick={() => setEntryMode('manual')}
                    className={`cursor-pointer rounded-lg py-1.5 text-[11px] font-extrabold transition-colors ${
                      entryMode === 'manual'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-[var(--label-2)] hover:text-emerald-700 dark:hover:text-emerald-300'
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
                      {POPULAR_CHEAT_FOODS.map(f => {
                        const isPicked = selectedFood?.nameFa === f.name
                        return (
                          <button
                            key={f.name}
                            type="button"
                            onClick={() => handleSelectPreset(f)}
                            className={`cursor-pointer rounded-xl border px-2.5 py-1 text-[10.5px] font-bold transition-colors ${
                              isPicked
                                ? 'border-emerald-600 bg-emerald-600 text-white shadow-2xs'
                                : 'border-[var(--sep)] bg-[var(--surface-1)] text-[var(--label-2)] hover:border-emerald-500/40 hover:text-emerald-700 dark:hover:text-emerald-300'
                            }`}
                          >
                            {f.name}
                          </button>
                        )
                      })}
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
                        className="w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-1)] px-3 py-2 text-[12.5px] text-[var(--label)] placeholder:text-[var(--label-3)] focus:border-emerald-500 focus:outline-none"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('')
                            setSelectedFood(null)
                          }}
                          className="absolute left-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[var(--label-3)] hover:text-[var(--label)]"
                        >
                          <Icon name="x" size={13} />
                        </button>
                      )}
                    </div>

                    {selectedFood?.unitName && (
                      <p className="m-0 text-[10.5px] font-semibold text-emerald-700 dark:text-emerald-300">
                        هر واحد: {selectedFood.unitName} ({toPersianDigits(currentUnitCalories)} کالری)
                      </p>
                    )}

                    {/* Autocomplete dropdown suggestions */}
                    {searchResults.length > 0 && !selectedFood && (
                      <div className="max-h-36 space-y-0.5 overflow-y-auto rounded-xl border border-[var(--sep)] bg-[var(--surface-1)] p-1 shadow-lg">
                        {searchResults.map(item => (
                          <div
                            key={item.id || item.nameFa}
                            role="button"
                            tabIndex={0}
                            onClick={() => handleSelectFood(item)}
                            onKeyDown={e => {
                              if (e.key === 'Enter') handleSelectFood(item)
                            }}
                            className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-[11.5px] hover:bg-emerald-500/10"
                          >
                            <span className="font-bold text-[var(--label)]">
                              {item.nameFa || item.name}
                            </span>
                            <span className="text-[10.5px] font-black tabular-nums text-emerald-700 dark:text-emerald-300">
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
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-bold text-[var(--label-2)]">
                        نام خوراکی
                      </label>
                      <input
                        type="text"
                        value={manualName}
                        onChange={e => setManualName(e.target.value)}
                        placeholder="نام خوراکی (مثال: کیک خامه، باقلوا)"
                        className="w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-1)] px-3 py-2 text-[12px] text-[var(--label)] placeholder:text-[var(--label-3)] focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold text-[var(--label-2)]">
                        کالری هر واحد
                      </label>
                      <input
                        type="number"
                        value={manualCalories}
                        onChange={e => setManualCalories(e.target.value)}
                        placeholder="کالری هر واحد (کیلوکالری)"
                        className="w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-1)] px-3 py-2 text-[12px] text-[var(--label)] placeholder:text-[var(--label-3)] focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {/* Units Counter */}
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--label-2)]">
                    تعداد واحد مصرف‌شده
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center rounded-xl border border-[var(--sep)] bg-[var(--surface-1)] p-1">
                      <button
                        type="button"
                        onClick={() => setUnits(u => Math.max(0.5, Number((u - 0.5).toFixed(1))))}
                        className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-[var(--label-2)] hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-300"
                      >
                        <Icon name="minus" size={14} />
                      </button>
                      <span className="min-w-16 text-center text-[13px] font-black tabular-nums text-[var(--label)]">
                        {toPersianDigits(units)} واحد
                      </span>
                      <button
                        type="button"
                        onClick={() => setUnits(u => Number((u + 0.5).toFixed(1)))}
                        className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-[var(--label-2)] hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-300"
                      >
                        <Icon name="plus" size={14} />
                      </button>
                    </div>

                    {currentTotalCalories > 0 && (
                      <span className="rounded-full bg-emerald-500/12 px-2.5 py-1 text-[11.5px] font-black tabular-nums text-emerald-700 dark:text-emerald-300">
                        معادل {toPersianDigits(currentTotalCalories)} کالری
                      </span>
                    )}
                  </div>
                </div>

                {/* Optional Context Note */}
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--label-2)]">
                    یادداشت کوتاه (اختیاری)
                  </label>
                  <input
                    type="text"
                    value={note}
                    onChange={e => setNote(e.target.value)}
                    placeholder="مثلاً: مهمانی، استرس کاری، دیر خوابیدن..."
                    className="w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-1)] px-3 py-2 text-[12px] text-[var(--label)] placeholder:text-[var(--label-3)] focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className={`w-full rounded-xl py-2.5 text-[13px] font-black transition-all ${
                    canSubmit
                      ? 'cursor-pointer bg-emerald-600 text-white shadow-sm shadow-emerald-600/20 hover:bg-emerald-700 active:scale-[0.98]'
                      : 'cursor-not-allowed bg-[var(--surface-3)] text-[var(--label-3)]'
                  }`}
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
                    className="cursor-pointer text-[11px] font-bold text-emerald-700 hover:underline dark:text-emerald-300"
                  >
                    {showArchive ? 'بستن آرشیو' : `مشاهده آرشیو${pastLogs.length ? ` (${toPersianDigits(pastLogs.length)})` : ''}`}
                  </button>
                </div>

                {showArchive && pastLogs.length > 0 ? (
                  <div className="space-y-2">
                    {pastLogs.map(item => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-emerald-500/15 bg-[var(--surface-2)] p-2.5 text-[11.5px]"
                      >
                        <div className="flex items-center justify-between font-bold text-[var(--label)]">
                          <span>{item.foodName}</span>
                          <span className="text-[10.5px] tabular-nums text-[var(--label-3)]">
                            {toPersianDigits(item.date)}
                          </span>
                        </div>
                        <div className="mt-1 font-medium text-emerald-700 dark:text-emerald-300">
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
