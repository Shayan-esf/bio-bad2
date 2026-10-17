import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '../../../../store/core/useStore.js'
import { toFaNum } from '../../../../domains/calories/calorie-data.js'
import { calculateRealCalorieTrends, calculateRealStreak } from '../../../../domains/calories/calorie-model.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'

export default function CaloriesStreakCard({
  days: propDays,
  goals: propGoals,
  waterGlasses = 5,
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
    <div className="card peach select-none" data-tone="peach">
      {/* Top Header Row with Streak Flame */}
      <div className="card-header flex items-center justify-between mb-3.5">
        <div className="card-title-wrap flex items-center gap-3">
          <CardIcon name="flame" tone="peach" size="md" />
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
        <div className="px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/15 border border-amber-500/25 text-amber-600 dark:text-amber-400 flex items-center gap-1.5 text-xs font-black shadow-2xs">
          <Icon name="flame" size={14} className="text-amber-500 animate-pulse" />
          <span>{toFaNum(streakDays)} روز پیاپی</span>
          <span className="w-px h-3 bg-amber-500/20 mx-0.5" />
          <span className="text-[10px] text-[var(--label-2)] font-bold">
            {streakDays >= bestStreakDays ? 'رکورد شخصی' : `رکورد: ${toFaNum(bestStreakDays)}`}
          </span>
        </div>
      </div>

      {/* 1. Luminescent Weekly Streak Progress Tracker */}
      <div className="bg-[var(--surface-2)] rounded-2xl p-3.5 border border-black/5 dark:border-white/5 mb-3.5">
        <div className="flex items-center justify-between text-xs mb-2.5">
          <span className="font-black text-[var(--label)] flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.6)]" />
            <span>پیوستگی هفتگی</span>
          </span>
          <span className="font-mono font-black text-[11px] text-emerald-600 dark:text-emerald-400">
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
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_6px_rgba(16,185,129,0.5)]'
                  : d.isToday
                  ? 'bg-amber-400/60 animate-pulse'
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
                    ? 'bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]'
                    : isToToday
                    ? 'bg-gradient-to-r from-emerald-500/80 via-amber-400/60 to-emerald-500/20 border-b border-dashed border-emerald-500/40'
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
                    <span className="absolute inset-0 rounded-full bg-emerald-500/25 animate-ping pointer-events-none" />
                  )}

                  {/* Tactile Medallion Body */}
                  <motion.div
                    whileTap={{ scale: 0.92 }}
                    className={`rounded-full flex items-center justify-center transition-all duration-200 border relative overflow-hidden ${
                      isSel ? 'w-10 h-10 shadow-md ring-2 ring-amber-400/80 scale-105' : 'w-9 h-9'
                    } ${
                      d.kept
                        ? 'bg-gradient-to-b from-emerald-400 to-emerald-600 border-emerald-300/40 text-white shadow-[0_2px_8px_rgba(16,185,129,0.35)]'
                        : isTod
                        ? 'bg-[var(--surface-2)] border-emerald-500/60 text-emerald-600 dark:text-emerald-400 ring-2 ring-emerald-500/20'
                        : 'bg-[var(--surface-2)] border-rose-400/40 text-rose-500'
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
                      <Icon name="flame" size={isSel ? 16 : 14} className="text-amber-500 animate-pulse" />
                    ) : (
                      <Icon name="xmark" size={isSel ? 15 : 13} className="opacity-70" />
                    )}
                  </motion.div>
                </div>

                {/* Day Persian Letter */}
                <span
                  className={`text-[11px] mt-1.5 transition-all ${
                    isSel
                      ? 'text-emerald-600 dark:text-emerald-400 font-black scale-110'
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
                    className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-0.5 shadow-2xs"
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
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    : isToday
                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                    : 'bg-rose-500/15 text-rose-500'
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
              <span className="text-[11px] font-mono font-black text-sky-500">
                {toFaNum(selectedDay.protein)} گرم
              </span>
            </div>

            <div className="bg-[var(--surface)] p-2 rounded-xl border border-black/5 dark:border-white/5">
              <span className="text-[9.5px] text-[var(--label-2)] font-bold block mb-0.5">کربوهیدرات</span>
              <span className="text-[11px] font-mono font-black text-amber-500">
                {toFaNum(selectedDay.carbs)} گرم
              </span>
            </div>

            <div className="bg-[var(--surface)] p-2 rounded-xl border border-black/5 dark:border-white/5">
              <span className="text-[9.5px] text-[var(--label-2)] font-bold block mb-0.5">چربی</span>
              <span className="text-[11px] font-mono font-black text-purple-500">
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
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'bg-[var(--surface-2)] text-sky-600 dark:text-sky-400'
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
                    ? 'border-sky-500/40 bg-sky-500/10'
                    : isNext
                    ? 'border-sky-500/35 bg-[var(--surface-2)] hover:border-sky-500/60'
                    : 'border-black/5 dark:border-white/5 bg-[var(--surface-2)]'
                }`}
                title={`لیوان ${toFaNum(index + 1)}`}
              >
                {/* Liquid fill animation from bottom */}
                <motion.div
                  className="w-full rounded-lg bg-gradient-to-t from-sky-500/35 to-sky-400/20"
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
                        ? 'text-sky-600 dark:text-sky-400'
                        : isNext
                        ? 'text-sky-500/60'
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
