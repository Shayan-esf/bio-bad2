/* Assistant UI Component Bank
 * Renders structured AI fitness outputs into specialized, interactive, and visually stunning cards.
 */

import React, { useState } from 'react'
import Icon from '../ui/Icon.jsx'
import { Thumb } from '../media/Media.jsx'
import { exerciseDetailSheet } from '../../sheets.jsx'
import { exerciseNameFor, exerciseNameClass, t } from '../../lib/i18n/i18n.js'
import { MUSCLE_NAME } from '../../lib/exercise/muscles.js'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import { resolveExerciseFromCatalogue } from '../../lib/assistant/assistant-engine.js'
import { findExerciseInText, getPersonalizedExerciseStats } from '../../lib/assistant/assistant-exercise-matcher.js'
import { useStore } from '../../store/core/useStore.js'
import { useUI } from '../../store/ui/useUI.js'
import { useNavigate } from 'react-router-dom'
import { uid, todayISO } from '../../lib/i18n/format.js'

/**
 * 1. Visual Workout Split Card (PPL / Upper-Lower / Torso-Limb)
 */
export function SplitPlanCard({ text, exercises = [], isFa = true }) {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const [saved, setSaved] = useState(false)

  const splitDays = [
    { title: isFa ? 'روز ۱: هل (Push)' : 'Day 1: Push', muscles: isFa ? 'سینه، سرشانه، پشت‌بازو' : 'Chest, Shoulders, Triceps', color: 'from-blue-500 to-indigo-600', badge: 'Push', id: '0025' },
    { title: isFa ? 'روز ۲: کشش (Pull)' : 'Day 2: Pull', muscles: isFa ? 'زیربغل، فیله، جلوبازو' : 'Back, Biceps, Rear Delts', color: 'from-purple-500 to-indigo-600', badge: 'Pull', id: '0652' },
    { title: isFa ? 'روز ۳: پا (Legs)' : 'Day 3: Legs', muscles: isFa ? 'چهارسر، همسترینگ، باسن و ساق' : 'Quads, Hamstrings, Glutes', color: 'from-emerald-500 to-teal-600', badge: 'Legs', id: '0043' },
    { title: isFa ? 'روز ۴: استراحت / بالاتنه' : 'Day 4: Rest / Upper', muscles: isFa ? 'ریکاوری عضلانی یا بالاتنه سبک' : 'Recovery or Upper Hypertrophy', color: 'from-amber-500 to-orange-600', badge: 'Rest/Upper', id: '0314' }
  ]

  const handleCreateRoutineInPlan = () => {
    const routineId = uid()
    const rName = isFa ? 'اسپلیت تمرینی پیشنهادی AI' : 'AI Split Routine'
    const routineEx = exercises.length > 0
      ? exercises.map(e => ({ id: e.id, sets: 3, reps: 10, weight: 0 }))
      : [
          { id: '0025', sets: 4, reps: 8, weight: 0 },
          { id: '0652', sets: 4, reps: 8, weight: 0 },
          { id: '0043', sets: 4, reps: 8, weight: 0 },
          { id: '0314', sets: 3, reps: 10, weight: 0 }
        ]

    update(s => {
      s.routines = s.routines || []
      s.routines.push({
        id: routineId,
        name: rName,
        emoji: 'layers',
        ex: routineEx
      })
    })

    setSaved(true)
    toast(isFa ? `برنامه «${rName}» در تب پلن ذخیره شد` : `Saved ${rName} to Plan`, {
      action: isFa ? 'مشاهده در پلن' : 'Open Plan',
      onAction: () => nav('/plan')
    })
  }

  return (
    <div className="w-full flex flex-col rounded-2xl border border-purple-200/80 dark:border-purple-900/60 bg-gradient-to-br from-purple-50/60 via-indigo-50/40 to-blue-50/50 dark:from-purple-950/30 dark:via-indigo-950/20 dark:to-blue-950/20 p-3.5 shadow-xs my-2 text-start">
      {/* Card Header */}
      <div className="flex items-center justify-between pb-2.5 border-b border-purple-200/50 dark:border-white/[0.06]">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shadow-xs">
            <Icon name="layers" style={{ fontSize: 14 }} />
          </div>
          <div>
            <h4 className="text-[13px] font-black text-purple-950 dark:text-purple-200 m-0">
              {isFa ? 'معماری و تقسیم عضلات (Workout Split)' : 'Workout Split Architecture'}
            </h4>
            <span className="text-[10px] text-purple-700/80 dark:text-purple-300/80 font-bold block">
              {isFa ? 'بهینه‌سازی هایپرتروفی و تفکیک الگوهای حرکتی' : 'Hypertrophy & recovery optimized'}
            </span>
          </div>
        </div>
        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200/60 dark:border-purple-800/40">
          {isFa ? '۳ تا ۵ روز' : '3-5 Days'}
        </span>
      </div>

      {/* Split Days Timeline Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 my-2.5">
        {splitDays.map((day, i) => {
          const ex = resolveExerciseFromCatalogue(day.id)
          return (
            <div
              key={i}
              className="flex items-center justify-between p-2.5 rounded-xl bg-white/85 dark:bg-white/[0.04] border border-purple-100 dark:border-white/[0.05] shadow-2xs hover:border-purple-300 transition-all"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className={`w-2 h-2 rounded-full bg-gradient-to-r ${day.color} shrink-0`} />
                <div className="flex flex-col min-w-0">
                  <span className="text-[11.5px] font-black text-[var(--label)] truncate">
                    {day.title}
                  </span>
                  <span className="text-[10px] text-[var(--label-3)] truncate">
                    {day.muscles}
                  </span>
                </div>
              </div>

              {ex && (
                <button
                  type="button"
                  onClick={() => exerciseDetailSheet(ex)}
                  className="shrink-0 px-2 py-0.5 rounded-md bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 text-[10px] font-black hover:bg-purple-100 transition-colors"
                >
                  {isFa ? 'حرکت شاخص' : 'Key Move'}
                </button>
              )}
            </div>
          )
        })}
      </div>

      {/* Target Volume Metric Row */}
      <div className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-white/60 dark:bg-black/20 border border-purple-100/60 dark:border-white/[0.04] text-[11px] mb-2.5">
        <span className="text-[var(--label-2)] font-bold">
          {isFa ? 'حجم موثر هفتگی هر عضله:' : 'Weekly hard sets per muscle:'}
        </span>
        <span className="font-black text-purple-900 dark:text-purple-200">
          {isFa ? '۱۰ تا ۲۰ ست سخت (Hard Sets)' : '10-20 Hard Sets'}
        </span>
      </div>

      {/* CTA to Save into Plan */}
      <button
        type="button"
        onClick={handleCreateRoutineInPlan}
        disabled={saved}
        className={`w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-[11.5px] font-black shadow-xs transition-all active:scale-[0.985] cursor-pointer ${
          saved
            ? 'bg-emerald-600 text-white'
            : 'bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:opacity-95 text-white'
        }`}
      >
        <Icon name={saved ? 'check' : 'bookmark'} style={{ fontSize: 13 }} />
        <span>
          {saved
            ? (isFa ? 'برنامه به تب پلن اضافه شد ✓' : 'Saved to Plan ✓')
            : (isFa ? 'ساخت و ذخیره این روتین در صفحه برنامه' : 'Create Routine in Plan')}
        </span>
      </button>
    </div>
  )
}

/**
 * 2. Visual Double Progression & RIR Matrix Card
 */
export function ProgressionRuleCard({ text, isFa = true }) {
  const steps = [
    {
      title: isFa ? 'تثبیت تکرارها (Rep Ceiling)' : 'Lock Rep Ceiling',
      desc: isFa ? 'رسیدن به سقف تکرار مشخص‌شده (مثلاً ۱۲ تکرار) در تمام ست‌های کاری' : 'Hit upper rep ceiling on all working sets'
    },
    {
      title: isFa ? 'افزایش ۲.۵٪ وزنه (Micro-load)' : '+2.5% Micro-load',
      desc: isFa ? 'افزایش بار کاری با وزنه‌های کوچک (۲.۵kg بالاتنه / ۵kg پایین‌تنه)' : 'Increase weight marginally by 2.5kg upper / 5kg lower'
    },
    {
      title: isFa ? 'مدیریت شدت و RIR' : 'RIR Management',
      desc: isFa ? 'چندمفصلی‌ها روی RIR 1-2 (۱ تا ۲ تکرار ذخیره) و ایزولیشن‌ها ست آخر ناتوانی (RIR 0)' : 'Compounds at RIR 1-2, isolation final set to failure (RIR 0)'
    }
  ]

  return (
    <div className="w-full flex flex-col rounded-2xl border border-emerald-200/80 dark:border-emerald-900/60 bg-gradient-to-br from-emerald-50/60 via-teal-50/40 to-blue-50/50 dark:from-emerald-950/30 dark:via-teal-950/20 dark:to-blue-950/20 p-3.5 shadow-xs my-2 text-start">
      <div className="flex items-center justify-between pb-2.5 border-b border-emerald-200/50 dark:border-white/[0.06] mb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-emerald-600 to-teal-600 text-white flex items-center justify-center shadow-xs">
            <Icon name="chartLine" style={{ fontSize: 14 }} />
          </div>
          <div>
            <h4 className="text-[13px] font-black text-emerald-950 dark:text-emerald-200 m-0">
              {isFa ? 'قانون پیشرفت دوگانه (Double Progression)' : 'Double Progression System'}
            </h4>
            <span className="text-[10px] text-emerald-700/80 dark:text-emerald-300/80 font-bold block">
              {isFa ? 'متد علمی افزایش وزنه و جلوگیری از استپ تمرینی' : 'Systematic overload without plateaus'}
            </span>
          </div>
        </div>
        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/40">
          +۲.۵٪
        </span>
      </div>

      {/* Overload Steps */}
      <div className="flex flex-col gap-2">
        {steps.map((st, idx) => (
          <div
            key={idx}
            className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white/85 dark:bg-white/[0.04] border border-emerald-100/70 dark:border-white/[0.05] shadow-2xs"
          >
            <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">
              {toPersianDigits(idx + 1)}
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-[12px] font-black text-[var(--label)]">
                {st.title}
              </span>
              <span className="text-[11px] text-[var(--label-2)] leading-relaxed mt-0.5">
                {st.desc}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Deload Warning Callout */}
      <div className="mt-2.5 p-2.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/50 flex items-center gap-2 text-[11px] text-amber-900 dark:text-amber-200">
        <Icon name="bolt" style={{ fontSize: 13 }} className="text-amber-600 shrink-0" />
        <span className="font-bold">
          {isFa
            ? 'شاخص دیسلود: در صورت افت رکورد یا ناتوانی در رسیدن به تکرارها طی ۲ جلسه پیاپی، ۱ هفته حجم را ۴۰٪ کاهش دهید.'
            : 'Deload trigger: If performance drops 2 sessions consecutively, reduce weekly volume by 40% for 1 week.'}
        </span>
      </div>
    </div>
  )
}

/**
 * 3. Visual Warm-up & Ramp-up Protocol Card
 */
export function WarmupProtocolCard({ isFa = true }) {
  const phases = [
    { time: isFa ? '۳ دقیقه' : '3 Min', title: isFa ? 'موبیلیتی دینامیک مفاصل' : 'Dynamic Joint Mobility', desc: isFa ? 'چرخش صفحه اسکپولار شانه، Cat-Cow و لانج مچ پا' : 'Scapular rotations, Cat-Cow and ankle mobility lunges' },
    { time: isFa ? '۳ ست' : '3 Sets', title: isFa ? 'ست‌های رمپ‌آپ صعودی' : 'Ramp-up Pyramids', desc: isFa ? 'میله خالی (۱۰ تکرار) ➔ ۵۰٪ وزنه کاری (۵ تکرار) ➔ ۸۰٪ (۲ تکرار بدون خستگی)' : 'Empty bar (10 reps) ➔ 50% working weight (5 reps) ➔ 80% (2 reps non-fatiguing)' },
    { time: isFa ? '۲ دقیقه' : '2 Min', title: isFa ? 'بازیابی فسفاژن (ATP-CP)' : 'ATP-CP Rest', desc: isFa ? 'استراحت کامل برای شارژ دستگاه انرژی قبل از شروع ست اصلی سنگین' : 'Full rest for phosphagen replenishment before heavy working set' }
  ]

  return (
    <div className="w-full flex flex-col rounded-2xl border border-amber-200/80 dark:border-amber-900/60 bg-gradient-to-br from-amber-50/60 via-orange-50/40 to-yellow-50/50 dark:from-amber-950/30 dark:via-orange-950/20 dark:to-yellow-950/20 p-3.5 shadow-xs my-2 text-start">
      <div className="flex items-center justify-between pb-2.5 border-b border-amber-200/50 dark:border-white/[0.06] mb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-amber-500 to-orange-600 text-white flex items-center justify-center shadow-xs">
            <Icon name="flame" style={{ fontSize: 14 }} />
          </div>
          <div>
            <h4 className="text-[13px] font-black text-amber-950 dark:text-amber-200 m-0">
              {isFa ? 'پروتکل علمی گرم‌کردن و موبیلیتی' : 'Warm-up & Activation Protocol'}
            </h4>
            <span className="text-[10px] text-amber-700/80 dark:text-amber-300/80 font-bold block">
              {isFa ? 'آماده‌سازی عصب-عضله بدون تولید اسید لاکتیک' : 'CNS priming without lactic burn'}
            </span>
          </div>
        </div>
        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200/60 dark:border-amber-800/40">
          {isFa ? '۵ تا ۷ دقیقه' : '5-7 Min'}
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {phases.map((ph, idx) => (
          <div
            key={idx}
            className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white/85 dark:bg-white/[0.04] border border-amber-100/70 dark:border-white/[0.05] shadow-2xs"
          >
            <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-extrabold text-[10px] shrink-0 mt-0.5">
              {ph.time}
            </span>
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-[12px] font-black text-[var(--label)]">
                {ph.title}
              </span>
              <span className="text-[11px] text-[var(--label-2)] leading-relaxed mt-0.5">
                {ph.desc}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * 4. Smart Swap Biomechanical Comparison Card
 */
export function ExerciseSwapCompareCard({ isFa = true }) {
  const swaps = [
    {
      original: { name: isFa ? 'پرس سینه هالتر' : 'Barbell Bench Press', note: isFa ? 'فشار محوری به شانه' : 'High shoulder strain' },
      alt: resolveExerciseFromCatalogue('0314'),
      altNote: isFa ? 'دامنه طبیعی و شیب بهینه بالاسینه' : 'Natural convergent plane'
    },
    {
      original: { name: isFa ? 'اسکوات با هالتر' : 'Barbell Back Squat', note: isFa ? 'بار فشاری ستون فقرات' : 'Spinal compression' },
      alt: resolveExerciseFromCatalogue('0444'),
      altNote: isFa ? 'تنش ماکسیمم چهارسر بدون خستگی مهره‌ها' : 'Pure quad tension'
    }
  ]

  return (
    <div className="w-full flex flex-col rounded-2xl border border-cyan-200/80 dark:border-cyan-900/60 bg-gradient-to-br from-cyan-50/60 via-blue-50/40 to-indigo-50/50 dark:from-cyan-950/30 dark:via-blue-950/20 dark:to-indigo-950/20 p-3.5 shadow-xs my-2 text-start">
      <div className="flex items-center justify-between pb-2.5 border-b border-cyan-200/50 dark:border-white/[0.06] mb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-cyan-500 to-blue-600 text-white flex items-center justify-center shadow-xs">
            <Icon name="swap" style={{ fontSize: 14 }} />
          </div>
          <div>
            <h4 className="text-[13px] font-black text-cyan-950 dark:text-cyan-200 m-0">
              {isFa ? 'جدول تعویض هوشمند و جایگزین‌ها' : 'Smart Biomechanical Swaps'}
            </h4>
            <span className="text-[10px] text-cyan-700/80 dark:text-cyan-300/80 font-bold block">
              {isFa ? 'جایگزین‌های هم‌عضله در زمان اشغال بودن دستگاه' : 'Equal hypertrophy with safer angles'}
            </span>
          </div>
        </div>
        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-cyan-100 dark:bg-cyan-950 text-cyan-700 dark:text-cyan-300 border border-cyan-200/60 dark:border-cyan-800/40">
          {isFa ? 'بیومکانیک' : 'Biomechanics'}
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {swaps.map((item, idx) => (
          <div
            key={idx}
            className="flex flex-col p-2.5 rounded-xl bg-white/85 dark:bg-white/[0.04] border border-cyan-100/70 dark:border-white/[0.05] shadow-2xs"
          >
            {/* From vs To Row */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <span className="text-[11.5px] font-bold text-rose-700 dark:text-rose-400 line-through opacity-85 truncate">
                  {item.original.name}
                </span>
              </div>
              <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-cyan-100/70 dark:bg-cyan-950/70 text-cyan-800 dark:text-cyan-300 text-[10px] font-black shrink-0">
                <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 10 }} />
                <span>{isFa ? 'جایگزین' : 'Swap'}</span>
              </div>
              <div className="flex items-center gap-2 min-w-0 flex-1 justify-end">
                <span className="text-[12px] font-black text-blue-900 dark:text-blue-200 truncate">
                  {exerciseNameFor(item.alt) || item.alt?.n}
                </span>
                {item.alt && (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => exerciseDetailSheet(item.alt)}
                    className="w-7 h-7 rounded-lg overflow-hidden bg-black/5 dark:bg-black/30 shrink-0 cursor-pointer hover:scale-105 transition-transform"
                    title={isFa ? 'مشاهده ویدیو و جزئیات' : 'View video'}
                  >
                    <Thumb ex={item.alt} />
                  </div>
                )}
              </div>
            </div>

            <div className="mt-1.5 pt-1.5 border-t border-black/[0.04] dark:border-white/[0.04] flex items-center justify-between text-[10.5px]">
              <span className="text-emerald-700 dark:text-emerald-400 font-extrabold">
                ✓ {item.altNote}
              </span>
              {item.alt && (
                <button
                  type="button"
                  onClick={() => exerciseDetailSheet(item.alt)}
                  className="text-blue-600 dark:text-blue-400 font-extrabold flex items-center gap-0.5 hover:underline"
                >
                  <span>{isFa ? 'ویدیو و آناتومی' : 'View details'}</span>
                  <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 10 }} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * 5. Joint-Guard Safety & Biomechanical Shield Card
 */
export function JointGuardAlertCard({ isFa = true }) {
  const safeMoves = [
    { name: isFa ? 'پرس بالاسینه دمبل (شیب ۳۰ درجه)' : 'Incline DB Press (30°)', ex: resolveExerciseFromCatalogue('0314'), note: isFa ? 'صفحه اسکپولار، بدون گیرافتادگی شانه' : 'Scapular plane, zero shoulder impingement' },
    { name: isFa ? 'پرس پا زاویه‌دار / هک اسکوات' : 'Incline Leg Press / Hack Squat', ex: resolveExerciseFromCatalogue('0444'), note: isFa ? 'حذف بار محوری از ستون فقرات و دیسک' : 'Zero spinal compression' }
  ]

  return (
    <div className="w-full flex flex-col rounded-2xl border border-rose-200/80 dark:border-rose-900/60 bg-gradient-to-br from-rose-50/70 via-amber-50/40 to-orange-50/50 dark:from-rose-950/30 dark:via-amber-950/20 dark:to-orange-950/20 p-3.5 shadow-xs my-2 text-start">
      <div className="flex items-center justify-between pb-2.5 border-b border-rose-200/50 dark:border-white/[0.06] mb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-rose-600 to-amber-600 text-white flex items-center justify-center shadow-xs">
            <Icon name="shield" style={{ fontSize: 14 }} />
          </div>
          <div>
            <h4 className="text-[13px] font-black text-rose-950 dark:text-rose-200 m-0">
              {isFa ? 'سپر ایمنی مفاصل (Auto Joint-Guard)' : 'Joint-Guard Biomechanics Shield'}
            </h4>
            <span className="text-[10px] text-rose-700/80 dark:text-rose-300/80 font-bold block">
              {isFa ? 'اصلاح فوری زاویه بار برای جلوگیری از آسیب تاندون و دیسک' : 'Load angle correction to protect tendons & spine'}
            </span>
          </div>
        </div>
        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200/60 dark:border-rose-800/40">
          {isFa ? 'ضد آسیب' : 'Joint Safe'}
        </span>
      </div>

      <div className="space-y-2 mb-2.5">
        <div className="p-2.5 rounded-xl bg-white/85 dark:bg-white/[0.04] border border-rose-100/70 dark:border-white/[0.05] text-[11px] text-[var(--label)] leading-relaxed">
          <div className="font-extrabold text-rose-800 dark:text-rose-300 mb-1 flex items-center gap-1.5">
            <Icon name="bolt" style={{ fontSize: 11 }} />
            <span>{isFa ? '۳ اصل طلایی اصلاح فوری در باشگاه:' : '3 Immediate Lifting Corrections:'}</span>
          </div>
          <ul className="list-disc list-inside space-y-1 text-[var(--label-2)] font-medium">
            <li>{isFa ? 'زاویه شانه ۳۰ درجه (صفحه اسکپولار) به جای باز بودن ۹۰ درجه آرنج' : 'Scapular plane (30° flare) instead of flared elbows'}</li>
            <li>{isFa ? 'استفاده از گریپ نیمه‌خنثی (Neutral/Semi-neutral) در دمبل و دستگاه' : 'Neutral or semi-neutral grip for bicep tendon relief'}</li>
            <li>{isFa ? 'عدم قفل کردن کامل مفاصل در اوج دامنه (حفظ تنش مداوم روی فیبر عضلانی)' : 'Avoid hard joint lockouts at peak contraction'}</li>
          </ul>
        </div>
      </div>

      {/* Recommended safe moves */}
      <div className="flex flex-col gap-1.5">
        <span className="text-[10.5px] font-black text-[var(--label-2)]">
          {isFa ? 'حرکات جایگزین بدون فشار مفصلی:' : 'Recommended joint-friendly moves:'}
        </span>
        {safeMoves.map((sm, i) => (
          <div
            key={i}
            role="button"
            tabIndex={0}
            onClick={() => sm.ex && exerciseDetailSheet(sm.ex)}
            className="flex items-center justify-between p-2 rounded-xl bg-white/90 dark:bg-white/[0.03] border border-rose-100/60 dark:border-white/[0.04] hover:border-rose-300 transition-all cursor-pointer text-start"
          >
            <div className="flex items-center gap-2 min-w-0">
              {sm.ex && (
                <div className="w-8 h-8 rounded-lg overflow-hidden bg-black/5 dark:bg-black/30 shrink-0">
                  <Thumb ex={sm.ex} />
                </div>
              )}
              <div className="flex flex-col min-w-0">
                <span className="text-[11.5px] font-black text-[var(--label)] truncate">
                  {sm.name}
                </span>
                <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-bold truncate">
                  ✓ {sm.note}
                </span>
              </div>
            </div>
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 11 }} className="text-[var(--label-3)] shrink-0" />
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * 6. Structured AI Card Dispatcher
 * Analyzes the assistant message text and determines whether to embed a specialized UI card!
 */
export function AssistantStructuredCardDispatcher({ text, exercises = [], isFa = true }) {
  if (!text || typeof text !== 'string') return null
  const lower = text.toLowerCase()

  // Ignore default greetings and error notices from rendering specialized cards
  if (lower.includes('سلام! مربی هوشمند') || lower.includes('خطای اتصال') || lower.includes('اختلال مواجه شده')) {
    return null
  }

  // Match Joint Pain / Joint Guard
  if (lower.includes('درد مفصل') || lower.includes('شانه درد') || lower.includes('کمردرد') || lower.includes('تیر کشیدن') || lower.includes('آسیب مفصلی') || lower.includes('گیرافتادگی') || lower.includes('اصلاح زاویه مفصل')) {
    return <JointGuardAlertCard isFa={isFa} />
  }

  // Match Split / PPL / Routine Design
  if (lower.includes('اسپلیت ppl') || lower.includes('هل/کشش/پا') || lower.includes('تقسیم عضلات') || lower.includes('بالاتنه/پایین‌تنه')) {
    return <SplitPlanCard text={text} exercises={exercises} isFa={isFa} />
  }

  // Match Progressive Overload / RIR
  if (lower.includes('پیشرفت دوگانه') || lower.includes('قاعده اضافه‌بار') || lower.includes('مدیریت rir') || lower.includes('اورلود تصاعدی')) {
    return <ProgressionRuleCard text={text} isFa={isFa} />
  }

  // Match Warm-up / Mobility
  if (lower.includes('موبیلیتی پویا') || lower.includes('ست‌های رمپ‌آپ') || lower.includes('بازیابی فسفاژن')) {
    return <WarmupProtocolCard isFa={isFa} />
  }

  // Match Smart Swap
  if (lower.includes('جایگزین پرس') || lower.includes('جایگزین بیومکانیکی') || lower.includes('اشغال بودن دستگاه') || lower.includes('جدول تعویض')) {
    return <ExerciseSwapCompareCard isFa={isFa} />
  }

  return null
}
