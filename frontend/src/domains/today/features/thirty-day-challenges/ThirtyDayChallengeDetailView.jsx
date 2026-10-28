import React, { useState, useMemo, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import Icon from '../../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { useUI } from '../../../../store/ui/useUI.js'
import { useStore } from '../../../../store/core/useStore.js'
import { vibrate } from '../../../../lib/app/sound.js'
import {
  generateChallengeDayPlan,
  calculateChallengeDayStats,
} from '../../../../lib/challenges/challenge-day-generator.js'
import ChallengeGordolMascot from './ChallengeGordolMascot.jsx'
import ChallengeExerciseRow from './ChallengeExerciseRow.jsx'
import ChallengeWorkoutSettingsSheet from './ChallengeWorkoutSettingsSheet.jsx'
import { startFlow } from '../../../../sheets.jsx'

export default function ThirtyDayChallengeDetailView({
  challenge,
  dayNum = 1,
  close,
}) {
  const nav = useNavigate()
  const toast = useUI(s => s.toast)
  const S = useStore(s => s.S)

  const [selectedDay, setSelectedDay] = useState(dayNum)

  // Initial generated plan state
  const [plan, setPlan] = useState(() => generateChallengeDayPlan(challenge, dayNum))
  const [intensity, setIntensity] = useState('normal') // 'lighter' | 'normal' | 'harder'
  const [warmupEnabled, setWarmupEnabled] = useState(true)
  const [cooldownEnabled, setCooldownEnabled] = useState(true)
  const [isEditMode, setIsEditMode] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  const containerRef = useRef(null)

  // Hide navigation tab bar while challenge detail page is open
  useEffect(() => {
    document.body.classList.add('hide-tabbar')
    return () => {
      document.body.classList.remove('hide-tabbar')
    }
  }, [])

  // Switch day plan
  const handleDaySelect = (d) => {
    vibrate?.(20)
    setSelectedDay(d)
    const newPlan = generateChallengeDayPlan(challenge, d, intensity)
    setPlan(newPlan)
    setWarmupEnabled(!newPlan.isRestDay)
  }

  // Change workout intensity dynamically (updates exercises, reps, sets, and stats)
  const handleIntensityChange = (nextIntensity) => {
    vibrate?.(25)
    setIntensity(nextIntensity)
    const newPlan = generateChallengeDayPlan(challenge, selectedDay, nextIntensity)
    setPlan(newPlan)
    setWarmupEnabled(!newPlan.isRestDay)
    toast(
      nextIntensity === 'lighter'
        ? 'برنامه سبک‌تر شد (کاهش دور و تکرارها)'
        : nextIntensity === 'harder'
          ? 'برنامه سنگین‌تر شد (افزایش دور و تکرارها)'
          : 'برنامه به حجم استاندارد تنظیم شد'
    )
  }

  // Track scroll for sticky compact header
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const handleScroll = () => {
      setIsScrolled(el.scrollTop > 120)
    }
    el.addEventListener('scroll', handleScroll, { passive: true })
    return () => el.removeEventListener('scroll', handleScroll)
  }, [])

  // Calculate live stats
  const stats = useMemo(() => {
    return calculateChallengeDayStats({
      warmupEnabled,
      cooldownEnabled,
      intensity,
      roundsCount: plan.roundsCount,
      warmupExercises: plan.warmupExercises,
      mainExercises: plan.mainExercises,
      cooldownExercises: plan.cooldownExercises,
    })
  }, [warmupEnabled, cooldownEnabled, intensity, plan])

  // Move exercise up/down in main list
  const moveExercise = (listKey, index, direction) => {
    vibrate?.(20)
    setPlan(prev => {
      const list = [...prev[listKey]]
      const targetIndex = index + direction
      if (targetIndex < 0 || targetIndex >= list.length) return prev
      const [moved] = list.splice(index, 1)
      list.splice(targetIndex, 0, moved)
      return { ...prev, [listKey]: list }
    })
  }

  // Swap exercise with an alternative
  const handleSwap = (listKey, index) => {
    vibrate?.(25)
    toast('حرکت با حرکت جایگزین تعویض شد')
    setPlan(prev => {
      const list = [...prev[listKey]]
      const item = { ...list[index] }
      // Mock toggle between time/reps variation
      if (item.type === 'time') {
        item.timeSec = item.timeSec === 40 ? 30 : 40
      } else {
        item.reps = item.reps === 15 ? 12 : 15
      }
      list[index] = item
      return { ...prev, [listKey]: list }
    })
  }

  // Start workout routine
  const handleStartWorkout = () => {
    vibrate?.(40)
    toast(`شروع جلسه روز ${toPersianDigits(selectedDay)} چالش «${plan.challengeTitle}»`)
    if (typeof startFlow === 'function') {
      try {
        startFlow(null) // start freestyle or custom flow
      } catch {
        nav('/workout')
      }
    } else {
      nav('/workout')
    }
    close?.()
  }

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[100] overflow-y-auto bg-[#F4F4F6] dark:bg-black text-[var(--label)] select-none"
      dir="rtl"
    >
      {/* Top Floating / Sticky Navigation Bar */}
      <header
        className={`sticky top-0 z-30 transition-all duration-200 px-4 py-3 flex items-center justify-between ${
          isScrolled
            ? 'bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md shadow-xs border-b border-black/5 dark:border-white/5'
            : 'bg-transparent'
        }`}
      >
        {/* Settings Slider Button (Right side in RTL) */}
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          className="w-10 h-10 rounded-full bg-white dark:bg-zinc-800 shadow-xs border border-black/5 dark:border-white/10 flex items-center justify-center text-[var(--label)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
          title="تنظیمات تمرین"
          aria-label="تنظیمات تمرین"
        >
          <Icon name="sliders" style={{ fontSize: 16 }} />
        </button>

        {/* Center Title (visible when scrolled) */}
        <div
          className={`text-center transition-opacity duration-200 ${
            isScrolled ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <h2 className="text-sm font-black text-[var(--label)] m-0">
            روز {toPersianDigits(selectedDay)}
          </h2>
          <span className="text-[10px] text-[var(--label-3)] font-bold">
            {plan.categoryLabel}
          </span>
        </div>

        {/* Close Button (Left side in RTL) */}
        <button
          type="button"
          onClick={close}
          className="w-10 h-10 rounded-full bg-white dark:bg-zinc-800 shadow-xs border border-black/5 dark:border-white/10 flex items-center justify-center text-[var(--label-2)] hover:text-[var(--label)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
          title="بستن"
          aria-label="بستن"
        >
          ✕
        </button>
      </header>

      {/* Main Scrollable Content */}
      <main className="max-w-md mx-auto px-4 pb-28 pt-1">
        {/* Hero Section: Mascot & Day Titles */}
        <section className="flex flex-col items-center text-center mb-4">
          {/* Blue Titan Gordol Mascot */}
          <ChallengeGordolMascot size={170} className="mb-2" />

          {/* Subtitle Category */}
          <span className="text-xs font-bold text-[var(--label-3)] mb-1">
            {plan.categoryLabel}
          </span>

          {/* Big Bold Day Headline */}
          <h1 className="text-3xl sm:text-4xl font-black text-[var(--label)] tracking-tight m-0 mb-1.5">
            روز {toPersianDigits(selectedDay)}
          </h1>

          {/* Daily Technical / Motivation Cue */}
          <p className="text-xs font-bold text-[var(--label-2)] m-0 mb-3.5">
            {plan.quote}
          </p>

          {/* 3-State Intensity Switcher */}
          <div className="inline-flex items-center p-1 rounded-2xl bg-white dark:bg-zinc-800 border border-black/5 dark:border-white/10 shadow-2xs">
            <button
              type="button"
              onClick={() => handleIntensityChange(intensity === 'lighter' ? 'normal' : 'lighter')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                intensity === 'lighter'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              سبک‌تر
            </button>

            <button
              type="button"
              onClick={() => handleIntensityChange('normal')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                intensity === 'normal'
                  ? 'text-blue-600 dark:text-blue-400 font-black'
                  : 'text-[var(--label-3)] hover:text-[var(--label-2)]'
              }`}
              title="شدت استاندارد"
            >
              <span>✨</span>
              <span className="text-[10px]">نرمال</span>
            </button>

            <button
              type="button"
              onClick={() => handleIntensityChange(intensity === 'harder' ? 'normal' : 'harder')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                intensity === 'harder'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              سخت‌تر
            </button>
          </div>
        </section>

        {/* 30-Day Horizontal Schedule Selector */}
        <section className="mb-5 px-0.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-[var(--label-2)] mb-2 px-1">
            <span>برنامه ۳۰ روزه:</span>
            <span className="text-blue-600 dark:text-blue-400 font-black">
              {plan.isRestDay ? 'روز ریکاوری و ترمیم عضلات 💤' : `جلسه ${toPersianDigits(selectedDay)} از ۳۰`}
            </span>
          </div>

          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-1.5 pt-0.5 scrollbar-none snap-x"
            style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}
          >
            {Array.from({ length: 30 }, (_, i) => i + 1).map(d => {
              const isRest = d % 7 === 0
              const isCurrent = d === selectedDay
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => handleDaySelect(d)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black shrink-0 snap-start transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-blue-600 text-white shadow-md scale-105'
                      : isRest
                        ? 'bg-zinc-200/70 dark:bg-zinc-800 text-zinc-500 border border-black/5 dark:border-white/5'
                        : 'bg-white dark:bg-zinc-800 text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 shadow-2xs'
                  }`}
                >
                  {isRest ? `${toPersianDigits(d)} 💤` : toPersianDigits(d)}
                </button>
              )
            })}
          </div>
        </section>

        {/* Dynamic Quick Stats Bar (3 Cards) */}
        <section className="grid grid-cols-3 gap-2.5 mb-5">
          {/* Minutes */}
          <div className="p-3 rounded-2xl bg-white dark:bg-zinc-800/90 border border-black/5 dark:border-white/5 flex flex-col items-center justify-center text-center shadow-2xs">
            <div className="w-8 h-8 rounded-full bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center mb-1">
              <Icon name="clock" style={{ fontSize: 15 }} />
            </div>
            <span className="text-base sm:text-lg font-black text-[var(--label)] leading-none">
              {toPersianDigits(stats.minutes)}
            </span>
            <span className="text-[11px] font-bold text-[var(--label-3)] mt-1">
              دقیقه
            </span>
          </div>

          {/* Exercises */}
          <div className="p-3 rounded-2xl bg-white dark:bg-zinc-800/90 border border-black/5 dark:border-white/5 flex flex-col items-center justify-center text-center shadow-2xs">
            <div className="w-8 h-8 rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-1">
              <Icon name="dumbbell" style={{ fontSize: 15 }} />
            </div>
            <span className="text-base sm:text-lg font-black text-[var(--label)] leading-none">
              {toPersianDigits(stats.exercisesCount)}
            </span>
            <span className="text-[11px] font-bold text-[var(--label-3)] mt-1">
              حرکت
            </span>
          </div>

          {/* Calories */}
          <div className="p-3 rounded-2xl bg-white dark:bg-zinc-800/90 border border-black/5 dark:border-white/5 flex flex-col items-center justify-center text-center shadow-2xs">
            <div className="w-8 h-8 rounded-full bg-orange-500/15 text-orange-600 dark:text-orange-400 flex items-center justify-center mb-1">
              <Icon name="flame" style={{ fontSize: 15 }} />
            </div>
            <span className="text-base sm:text-lg font-black text-[var(--label)] leading-none">
              {toPersianDigits(stats.calories)}
            </span>
            <span className="text-[11px] font-bold text-[var(--label-3)] mt-1">
              کالری
            </span>
          </div>
        </section>

        {/* Instruction Hint & Edit Switch Bar */}
        <section className="flex items-center justify-between gap-2 mb-4 px-1">
          <span className="text-xs font-bold text-[var(--label-2)]">
            {isEditMode
              ? 'بکش تا جابه‌جا شن، یا جایگزینشون کن'
              : 'روی هر حرکت بزن تا جزئیاتش رو ببینی'}
          </span>

          <button
            type="button"
            onClick={() => {
              vibrate?.(20)
              setIsEditMode(!isEditMode)
            }}
            className={`px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs ${
              isEditMode
                ? 'bg-black text-white dark:bg-white dark:text-black'
                : 'bg-white dark:bg-zinc-800 text-[var(--label)] border border-black/5 dark:border-white/10'
            }`}
          >
            {isEditMode ? (
              <span>تموم ✓</span>
            ) : (
              <>
                <Icon name="note" style={{ fontSize: 12 }} />
                <span>ویرایش</span>
              </>
            )}
          </button>
        </section>

        {/* 1. Warm-up Section */}
        <section className="mb-6 space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              {/* Toggle switch for Warm-up */}
              <div
                onClick={() => {
                  vibrate?.(20)
                  setWarmupEnabled(!warmupEnabled)
                }}
                className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer p-0.5 ${
                  warmupEnabled ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-zinc-700'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-xs transform transition-transform ${
                    warmupEnabled ? '-translate-x-5' : 'translate-x-0'
                  }`}
                />
              </div>
              <h3 className="text-sm font-black text-[var(--label)] m-0 flex items-center gap-1.5">
                <span>گرم‌کردن</span>
                <span>🔥</span>
              </h3>
            </div>
          </div>

          {warmupEnabled ? (
            <div className="space-y-2">
              {plan.warmupExercises.map((ex, idx) => (
                <ChallengeExerciseRow
                  key={ex.id}
                  exercise={ex}
                  isEditMode={isEditMode}
                  onSwap={() => handleSwap('warmupExercises', idx)}
                  onMoveUp={idx > 0 ? () => moveExercise('warmupExercises', idx, -1) : null}
                  onMoveDown={
                    idx < plan.warmupExercises.length - 1
                      ? () => moveExercise('warmupExercises', idx, 1)
                      : null
                  }
                />
              ))}
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-800/60 border border-black/5 dark:border-white/5 text-center text-xs font-bold text-[var(--label-2)]">
              گرم کردی؟ باشه، مستقیم می‌ریم سراغ تمرین.
            </div>
          )}
        </section>

        {/* 2. Main Workout Section */}
        <section className="mb-6 space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-black text-[var(--label)] m-0 flex items-center gap-1.5">
              <span>تمرین</span>
              <span>🏋️</span>
            </h3>

            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--surface-2)] text-[var(--label-2)] border border-black/5 dark:border-white/5">
              {toPersianDigits(plan.roundsCount)} دور
            </span>
          </div>

          <div className="space-y-2">
            {plan.mainExercises.map((ex, idx) => (
              <ChallengeExerciseRow
                key={ex.id}
                exercise={ex}
                isEditMode={isEditMode}
                onSwap={() => handleSwap('mainExercises', idx)}
                onMoveUp={idx > 0 ? () => moveExercise('mainExercises', idx, -1) : null}
                onMoveDown={
                  idx < plan.mainExercises.length - 1
                    ? () => moveExercise('mainExercises', idx, 1)
                    : null
                }
              />
            ))}
          </div>
        </section>

        {/* 3. Cool-down Section */}
        <section className="mb-6 space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              {/* Toggle switch for Cool-down */}
              <div
                onClick={() => {
                  vibrate?.(20)
                  setCooldownEnabled(!cooldownEnabled)
                }}
                className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer p-0.5 ${
                  cooldownEnabled ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-zinc-700'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-xs transform transition-transform ${
                    cooldownEnabled ? '-translate-x-5' : 'translate-x-0'
                  }`}
                />
              </div>
              <h3 className="text-sm font-black text-[var(--label)] m-0 flex items-center gap-1.5">
                <span>سردکردن</span>
                <span>🌿</span>
              </h3>
            </div>
          </div>

          {cooldownEnabled ? (
            <div className="space-y-2">
              {plan.cooldownExercises.map((ex, idx) => (
                <ChallengeExerciseRow
                  key={ex.id}
                  exercise={ex}
                  isEditMode={isEditMode}
                  onSwap={() => handleSwap('cooldownExercises', idx)}
                  onMoveUp={idx > 0 ? () => moveExercise('cooldownExercises', idx, -1) : null}
                  onMoveDown={
                    idx < plan.cooldownExercises.length - 1
                      ? () => moveExercise('cooldownExercises', idx, 1)
                      : null
                  }
                />
              ))}
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-800/60 border border-black/5 dark:border-white/5 text-center text-xs font-bold text-[var(--label-2)]">
              سردکردن غیرفعال شد.
            </div>
          )}
        </section>
      </main>

      {/* Sticky Bottom Action Button */}
      <footer className="fixed bottom-0 inset-x-0 z-30 p-4 bg-gradient-to-t from-[#F4F4F6] via-[#F4F4F6]/90 to-transparent dark:from-black dark:via-black/90 pointer-events-none">
        <div className="max-w-md mx-auto pointer-events-auto">
          <button
            type="button"
            onClick={handleStartWorkout}
            className="w-full h-13 rounded-full bg-black hover:bg-zinc-900 active:scale-[0.98] text-white font-black text-sm sm:text-base flex items-center justify-center gap-2 shadow-xl transition-all cursor-pointer"
          >
            <span>{plan.isRestDay ? 'مشاهده حرکات کششی ریکاوری' : `شروع روز ${toPersianDigits(selectedDay)}`}</span>
            <span className="text-xs">▶</span>
          </button>
        </div>
      </footer>

      {/* Settings Bottom Sheet Modal */}
      <AnimatePresence>
        {settingsOpen && (
          <ChallengeWorkoutSettingsSheet close={() => setSettingsOpen(false)} />
        )}
      </AnimatePresence>
    </div>
  )
}
