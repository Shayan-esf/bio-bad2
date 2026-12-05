import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@store/core/useStore.js'
import { toFaNum } from '../calorie-data.js'
import { calculateRealCalorieTrends, calculateRealStreak } from '../calorie-model.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

export default function CaloriesStreakCard({
  days: propDays,
  goals: propGoals,
  waterGlasses = 0,
  targetGlasses = 8,
  streakDays: propStreakDays,
  bestStreakDays: propBestStreakDays,
  goalKcal = 2000,
  onUpdateWater,
}) {
  const storeS = useStore(s => s.S)
  const days = propDays || storeS?.calories?.days || {}
  const goals = propGoals || storeS?.calories?.goals || { targetKcal: goalKcal }
  const effectiveGoal = goals?.targetKcal || goalKcal || 2000

  const realTrends = useMemo(() => calculateRealCalorieTrends(days, goals), [days, goals])
  const weekDays = realTrends.week

  const realStreak = useMemo(() => calculateRealStreak(days, effectiveGoal), [days, effectiveGoal])
  const streakDays = propStreakDays ?? realStreak.streakDays
  const bestStreakDays = propBestStreakDays ?? realStreak.bestStreakDays

  const [selectedDayIdx, setSelectedDayIdx] = useState(weekDays.length - 1)
  const [splashedGlassIdx, setSplashedGlassIdx] = useState(null)

  const isDone = waterGlasses >= targetGlasses
  const safeIdx = Math.min(weekDays.length - 1, Math.max(0, selectedDayIdx))
  const selectedDay = weekDays[safeIdx] || weekDays[weekDays.length - 1] || { label: '', nameFa: '', kcal: 0, protein: 0, carbs: 0, fat: 0 }
  const isToday = selectedDay.isToday ?? (safeIdx === weekDays.length - 1)

  const delta = (selectedDay.kcal || 0) - effectiveGoal
  const isOver = delta > 0
  const keptCount = weekDays.filter(d => d.kept).length

  const verdictText = isToday
    ? (selectedDay.kcal > 0 ? `تا الان ${toFaNum(selectedDay.kcal)} کیلوکالری ثبت شده` : 'هنوز وعده‌ای برای امروز ثبت نشده')
    : selectedDay.kept
    ? 'تراز و پایبندی کامل ✓'
    : selectedDay.kcal === 0
    ? 'غذایی برای این روز ثبت نشده بود'
    : `${toFaNum(Math.abs(delta))} کیلوکالری ${isOver ? 'بیشتر' : 'کمتر'} از هدف`

  const handleTapGlass = (index) => {
    setSplashedGlassIdx(index)
    setTimeout(() => setSplashedGlassIdx(null), 300)

    if (waterGlasses === index + 1) {
      onUpdateWater?.(index)
    } else {
      onUpdateWater?.(index + 1)
    }
  }

  return (
    <div className="card blue select-none rounded-3xl border border-blue-500/15 bg-[var(--surface-1)] p-4 sm:p-5" data-tone="blue">
      {/* Top Header Row with Streak Flame */}
      <div className="card-header mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="card-title-wrap flex items-center gap-3">
          <CardIcon name="flame" tone="blue" size="md" />
          <div>
            <h3 className="text-[15px] font-black text-[var(--label)] m-0 leading-tight">
              پیوستگی و آب روزانه
            </h3>
            <span className="text-[11px] font-medium text-[var(--label-2)] mt-0.5 block">
              زنجیره تعهد و هیدراتاسیون هوشمند
            </span>
          </div>
        </div>

        {/* Dynamic Streak Badge */}
        <div className="flex items-center gap-2 rounded-2xl bg-blue-500/[0.07] px-3 py-2 text-blue-700 dark:text-blue-300">
          <Icon name="flame" size={17} />
          <div><strong className="block text-xs font-black">{streakDays ? `${toFaNum(streakDays)} روز پیاپی` : 'شروع زنجیره'}</strong><span className="block text-[10px] text-[var(--label-2)]">رکورد {toFaNum(bestStreakDays)} روز</span></div>
        </div>
      </div>

      {/* 1. Luminescent Weekly Streak Progress Tracker */}
      <div className="bg-[var(--surface-2)] rounded-2xl p-3.5 border border-black/5 dark:border-white/5 mb-3.5">
        <div className="flex items-center justify-between text-xs mb-2.5">
          <span className="font-black text-[var(--label)] flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-600" />
            <span>پیوستگی هفتگی</span>
          </span>
          <span className="font-mono font-black text-[11px] text-blue-700 dark:text-blue-300">
            {toFaNum(keptCount)} از {toFaNum(weekDays.length)} روز در تارگت
          </span>
        </div>

        {/* Multi-segment Segmented Progress Bar */}
        <div className="grid grid-cols-7 gap-1.5 h-1.5 rounded-full overflow-hidden bg-black/5 dark:bg-white/5 p-0.5">
          {weekDays.map((d, i) => (
            <div
              key={i}
              className={`h-full rounded-full transition-all duration-300 ${
                d.kept
                  ? 'bg-blue-600'
                  : d.isToday
                  ? 'bg-blue-400/70'
                  : 'bg-black/10 dark:bg-white/10'
              }`}
            />
          ))}
        </div>
      </div>

      {/* 2. Elevated Timeline Nodes Track */}
      <div className="relative py-2 px-1 mb-1">
        {/* Luminescent Conduit Thread Line connecting day nodes */}
        <div className="absolute top-[23px] inset-x-5 h-[3px] flex items-center pointer-events-none z-0">
          {weekDays.slice(1).map((_, i) => {
            const isLit = weekDays[i].kept && weekDays[i + 1].kept
            const isToToday = weekDays[i].kept && weekDays[i + 1].isToday
            return (
              <div
                key={i}
                className={`flex-1 h-[3px] mx-1 rounded-full transition-all duration-300 ${
                  isLit
                    ? 'bg-blue-500'
                    : isToToday
                    ? 'bg-gradient-to-r from-blue-500/80 via-blue-400/60 to-blue-500/20 border-b border-dashed border-blue-500/40'
                    : 'bg-black/5 dark:bg-white/10'
                }`}
              />
            )
          })}
        </div>

        {/* 7 Interactive Day Medallions */}
        <div className="flex items-center justify-between relative z-10">
          {weekDays.map((d, idx) => {
            const isSel = idx === selectedDayIdx
            const isTod = d.isToday

            return (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedDayIdx(idx)}
                className="flex flex-col items-center group cursor-pointer focus:outline-none relative"
              >
                {/* Medallion Disc */}
                <div className="relative w-10 h-10 flex items-center justify-center">
                  {/* Outer breathing aura on today */}
                  {isTod && (
                    <span className="absolute inset-0 rounded-full bg-blue-500/15 pointer-events-none" />
                  )}

                  {/* Tactile Medallion Body */}
                  <motion.div
                    whileTap={{ scale: 0.92 }}
                    className={`rounded-full flex items-center justify-center transition-all duration-200 border relative overflow-hidden ${
                      isSel ? 'w-10 h-10 shadow-md ring-2 ring-blue-400/60 scale-105' : 'w-9 h-9'
                    } ${
                      d.kept
                        ? 'bg-blue-600 border-blue-500 text-white shadow-[0_2px_8px_rgba(37,99,235,0.22)]'
                        : isTod
                        ? 'bg-[var(--surface-2)] border-emerald-500/60 text-blue-700 dark:text-blue-300 ring-2 ring-blue-500/15'
                        : 'bg-[var(--surface-2)] border-blue-500/15 text-[var(--label-3)]'
                    }`}
                  >
                    {/* Top glass gloss highlight sheen for kept days */}
                    {d.kept && (
                      <div className="absolute inset-0 rounded-full bg-gradient-to-b from-white/35 via-transparent to-transparent pointer-events-none" />
                    )}

                    {/* Medallion Icon / Symbol */}
                    {d.kept ? (
                      <Icon name="check" size={isSel ? 16 : 14} className="stroke-[2.5]" />
                    ) : isTod ? (
                      <Icon name="flame" size={isSel ? 16 : 14} className="text-blue-600 dark:text-blue-300" />
                    ) : (
                      <Icon name="xmark" size={isSel ? 15 : 13} className="opacity-70" />
                    )}
                  </motion.div>
                </div>

                {/* Day Persian Letter */}
                <span
                  className={`text-[11px] mt-1.5 transition-all ${
                    isSel
                      ? 'text-blue-700 dark:text-blue-300 font-black scale-110'
                      : isTod
                      ? 'text-[var(--label)] font-black'
                      : 'text-[var(--label-2)] font-bold group-hover:text-[var(--label)]'
                  }`}
                >
                  {d.label}
                </span>

                {/* Active Caret Pointer on selected */}
                {isSel && (
                  <motion.div
                    layoutId="active-caret"
                    className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-0.5 shadow-2xs"
                  />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* 3. Selected Day Comprehensive Inspector Box */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedDayIdx}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18 }}
          className="bg-[var(--surface-2)] rounded-2xl p-3.5 mt-2 border border-black/5 dark:border-white/5 shadow-2xs"
        >
          {/* Header of Inspector */}
          <div className="flex items-center justify-between text-xs pb-2 mb-2 border-b border-black/5 dark:border-white/5">
            <div className="flex items-center gap-2">
              <span className="font-black text-[var(--label)] text-[13px]">
                {selectedDay.nameFa} {isToday ? '(امروز)' : ''}
              </span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                  selectedDay.kept
                    ? 'bg-emerald-500/15 text-blue-700 dark:text-blue-300'
                    : isToday
                    ? 'bg-blue-500/10 text-blue-700 dark:text-blue-300'
                    : 'bg-[var(--surface-2)] text-[var(--label-2)]'
                }`}
              >
                {verdictText}
              </span>
            </div>

            <div className="font-mono font-black text-[13px] text-[var(--label)]">
              {toFaNum(selectedDay.kcal)}{' '}
              <span className="text-[10px] font-normal text-[var(--label-2)]">کیلوکالری</span>
            </div>
          </div>

          {/* 3 Macro Metrics Row */}
          <div className="grid grid-cols-3 gap-2 text-center pt-0.5">
            <div className="bg-[var(--surface)] p-2 rounded-xl border border-black/5 dark:border-white/5">
              <span className="text-[9.5px] text-[var(--label-2)] font-bold block mb-0.5">پروتئین</span>
              <span className="text-[11px] font-mono font-black text-blue-600">
                {toFaNum(selectedDay.protein)} گرم
              </span>
            </div>

            <div className="bg-[var(--surface)] p-2 rounded-xl border border-black/5 dark:border-white/5">
              <span className="text-[9.5px] text-[var(--label-2)] font-bold block mb-0.5">کربوهیدرات</span>
              <span className="text-[11px] font-mono font-black text-blue-600 dark:text-blue-300">
                {toFaNum(selectedDay.carbs)} گرم
              </span>
            </div>

            <div className="bg-[var(--surface)] p-2 rounded-xl border border-black/5 dark:border-white/5">
              <span className="text-[9.5px] text-[var(--label-2)] font-bold block mb-0.5">چربی</span>
              <span className="text-[11px] font-mono font-black text-blue-600">
                {toFaNum(selectedDay.fat)} گرم
              </span>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Divider */}
      <div className="h-px bg-black/5 dark:bg-white/5 my-4" />

      {/* 4. Water Section */}
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <CardIcon name="droplets" tone="cyan" size="sm" />
            <span className="text-xs font-black text-[var(--label)]">آب مصرفی امروز</span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-[11px] text-[var(--label-2)] font-mono font-bold">
              {toFaNum(waterGlasses * 250)} میلی‌لیتر
            </span>

            <span
              className={`text-[10.5px] px-2.5 py-0.5 rounded-full font-black font-mono border border-black/5 dark:border-white/5 ${
                isDone
                  ? 'bg-blue-500/10 text-blue-700 dark:text-blue-300'
                  : 'bg-[var(--surface-2)] text-blue-700 dark:text-blue-300'
              }`}
            >
              {isDone
                ? 'هدف کامل شد ✓'
                : `${toFaNum(waterGlasses)} از ${toFaNum(targetGlasses)}`}
            </span>
          </div>
        </div>

        {/* 8 Interactive Water Glasses */}
        <div className="grid grid-cols-8 gap-1.5">
          {Array.from({ length: targetGlasses }).map((_, index) => {
            const isFilled = index < waterGlasses
            const isNext = index === waterGlasses
            const isSplashed = splashedGlassIdx === index

            return (
              <motion.button
                key={index}
                type="button"
                onClick={() => handleTapGlass(index)}
                animate={{ scale: isSplashed ? 1.15 : 1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                className={`h-10 rounded-xl relative overflow-hidden transition-all border flex flex-col justify-end p-0.5 cursor-pointer ${
                  isFilled
                    ? 'border-blue-500/40 bg-blue-500/10'
                    : isNext
                    ? 'border-blue-500/35 bg-[var(--surface-2)] hover:border-blue-500/60'
                    : 'border-black/5 dark:border-white/5 bg-[var(--surface-2)]'
                }`}
                title={`لیوان ${toFaNum(index + 1)}`}
              >
                {/* Liquid fill animation from bottom */}
                <motion.div
                  className="w-full rounded-lg bg-gradient-to-t from-blue-600/35 to-blue-400/20"
                  initial={false}
                  animate={{ height: isFilled ? '100%' : '0%' }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                />

                {/* Drop Icon Center */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <Icon
                    name="droplets"
                    size={12}
                    className={`transition-colors ${
                      isFilled
                        ? 'text-blue-700 dark:text-blue-300'
                        : isNext
                        ? 'text-blue-600/60'
                        : 'text-[var(--label-3)]'
                    }`}
                  />
                </div>
              </motion.button>
            )
          })}
        </div>

        {/* Footer Hint */}
        <p className="text-[10px] text-[var(--label-2)] text-right mt-2 font-medium">
          {isDone
            ? 'برای برداشتن یک لیوان، روی آخرین لیوان پر بزنید.'
            : 'روی هر لیوان برای ثبت یا کم کردن بزنید.'}
        </p>
      </div>
    </div>
  )
}
