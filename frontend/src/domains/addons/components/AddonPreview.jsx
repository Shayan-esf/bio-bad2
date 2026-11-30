import React, { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { DEFAULT_DIET_PLAN } from '@domains/nutrition/lib/diet/diet-service.js'
import { SolarTodayCard, solarDemoState } from '@domains/solar/index.js'

// 1. Lifestyle & Base Today Cards
import {
  ReadinessHeroCard,
  SleepTodayCard,
  WaterTrackerCard,
  CaffeineTodayCard,
  NutritionTodayCard,
  DietRegimenTodayCard,
  CalorieTodayCard,
  DailyNoteCard,
  TodayChallengesCard,
} from '@domains/today/index.js'

// 2. Stats & Analytics Cards
import {
  StructuralBalanceCard,
  BodyMeasurementsCard,
  WeightTrendCard,
  ProgressPhotosCard,
  NutritionStatsCard,
} from '@domains/stats/index.js'

// 3. Health Connect & Biometric Telemetry Cards
import {
  StepsActivityCard,
  HeartRateCard,
  HrvRecoveryCard,
  SleepTelemetryCard,
  BloodOxygenCard,
  SkinTemperatureCard,
  MenstrualCycleCard,
} from '@domains/health/index.js'

/**
 * Interactive presenter for BioPad AI Performance Coach
 */
function AiCoachPreview({ isFa, nav }) {
  const [selectedTopic, setSelectedTopic] = useState('recovery')

  const topics = [
    {
      id: 'recovery',
      label: isFa ? 'ریکاوری و شدت امروز' : 'Today Recovery',
      icon: 'bolt',
      question: isFa
        ? 'شارژ باتری امروزم ۷۸٪ و خوابم ۷ ساعت و ۴۵ دقیقه بوده. آیا تمرین پرفشار بالاتنه بروم؟'
        : 'CNS battery 78%, sleep 7h45m. Should I do heavy upper body today?',
      answer: isFa
        ? 'بله، شاخص RMSSD در محدوده بهینه (۶۴ms) و ضربان استراحت ۵۸bpm است. ذخایر گلیکوژن و سیستم عصبی برای اجرای تمرینات اصلی با RIR 1-2 کاملاً آماده هستند. تمرکز بر رکورد پرس سینه بدون ریسک آسیب است.'
        : 'Yes, your RMSSD is in optimal zone (64ms) and resting HR is 58bpm. CNS and glycogen stores are primed for primary lifts with RIR 1-2.',
      tag: isFa ? 'تطبیق فیزیولوژیک' : 'Physiological Match',
      color: '#8B5CF6',
    },
    {
      id: 'deload',
      label: isFa ? 'تنظیم دیلود و تناژ' : 'Deload & Volume',
      icon: 'chart',
      question: isFa
        ? '۳ هفته است تناژ هفتگی در حال افزایش است. چه زمانی وارد فاز دیلود شوم؟'
        : 'Weekly tonnage increasing for 3 weeks. When should I deload?',
      answer: isFa
        ? 'بر اساس متد تناوب دوره‌ای BioPad، پس از اتمام هفته ۴ و در صورت افت بیش از ۱۰٪ در HRV صبحگاهی، حجم ست‌ها را ۴۰٪ کاهش داده و شدت وزنه را در سطح ۸۰٪ نگه دارید تا سوپرکامپنسیشن اتفاق بیفتد.'
        : 'Following BioPad periodization, after week 4 or if morning HRV drops >10%, cut set volume by 40% while keeping intensity at 80% for supercompensation.',
      tag: isFa ? 'مدیریت خستگی' : 'Fatigue Management',
      color: '#EC4899',
    },
    {
      id: 'supplements',
      label: isFa ? 'کافئین و کراتین' : 'Supplements Window',
      icon: 'sparkles',
      question: isFa
        ? 'ساعت خوابم ۱۱ شب است و تمرینم ۶ عصر. کافئین مصرف کنم یا نه؟'
        : 'Sleep target 11 PM, workout at 6 PM. Can I take caffeine?',
      answer: isFa
        ? 'پنجره پاکسازی کافئین شما ساعت ۱۶:۳۰ بسته می‌شود. مصرف کافئین در ۶ عصر کیفیت خواب عمیق شبانه را تا ۴۰٪ کاهش می‌دهد. به جای کافئین، مصرف ۵ گرم کراتین، الکترولیت و سیترولین مالات بدون محرک توصیه می‌شود.'
        : 'Your caffeine cutoff was 4:30 PM. Caffeine at 6 PM impairs deep sleep by 40%. Opt for 5g creatine, electrolytes and stim-free citrulline malate.',
      tag: isFa ? 'پنجره زیستی' : 'Bio-Window',
      color: '#0284C7',
    },
  ]

  const activeTopic = topics.find(t => t.id === selectedTopic) || topics[0]

  return (
    <div className="rounded-2xl p-4 bg-[var(--surface-card)] border border-black/5 dark:border-white/5 shadow-sm space-y-3.5">
      {/* 1. Header with Live AI Badge */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center">
            <Icon name="sparkles" style={{ fontSize: 16 }} />
          </div>
          <div>
            <div className="text-[13px] font-extrabold text-[var(--label)]">
              {isFa ? 'دستیار ورزشی BioPad AI' : 'BioPad AI Sports Coach'}
            </div>
            <div className="text-[10.5px] text-[var(--label-3)]">
              {isFa ? 'تحلیل لحظه‌ای بیومتریک و بار تمرین' : 'Real-time telemetry analysis'}
            </div>
          </div>
        </div>
        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
          {isFa ? 'هوشمند زنده' : 'Live Engine'}
        </span>
      </div>

      {/* 2. Interactive Quick Question Chips */}
      <div>
        <div className="text-[11px] font-bold text-[var(--label-3)] mb-1.5 px-0.5">
          {isFa ? 'پرسش‌های نمونه فیزیولوژیک (لمس کنید):' : 'Sample questions (tap to ask):'}
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {topics.map(t => {
            const isSelected = t.id === selectedTopic
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedTopic(t.id)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold shrink-0 transition-all cursor-pointer flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
                }`}
              >
                <Icon name={t.icon} style={{ fontSize: 12 }} />
                <span>{t.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 3. Simulated Conversation Bubble */}
      <div className="space-y-2.5 pt-1">
        {/* User Question Bubble */}
        <div className="flex items-start gap-2 justify-end">
          <div className="max-w-[85%] rounded-2xl rounded-br-none px-3.5 py-2.5 bg-[#0284C7] text-white text-[12px] leading-relaxed shadow-sm">
            {activeTopic.question}
          </div>
        </div>

        {/* AI Response Bubble */}
        <div className="flex items-start gap-2">
          <div className="w-6 h-6 rounded-lg bg-purple-600 text-white flex items-center justify-center shrink-0 mt-1">
            <Icon name="sparkles" style={{ fontSize: 12 }} />
          </div>
          <div className="max-w-[88%] rounded-2xl rounded-tl-none p-3.5 bg-[var(--surface-2)] border border-black/5 dark:border-white/5 space-y-2 text-[12px] leading-relaxed text-[var(--label)] shadow-sm">
            <div className="flex items-center gap-2">
              <span className="text-[9.5px] font-black px-1.5 py-0.5 rounded-md bg-purple-500/15 text-purple-600 dark:text-purple-400">
                {activeTopic.tag}
              </span>
            </div>
            <p className="m-0 text-[12px] text-[var(--label-1)] font-medium leading-relaxed">
              {activeTopic.answer}
            </p>
          </div>
        </div>
      </div>

      {/* 4. Direct CTA to Assistant */}
      <button
        type="button"
        onClick={() => nav('/assistant')}
        className="w-full h-10 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[12px] font-bold text-purple-600 dark:text-purple-400 border border-purple-500/20 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
      >
        <span>{isFa ? 'گفت‌وگو و مشاوره آزاد با دستیار هوشمند' : 'Open AI Assistant'}</span>
        <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 12 }} />
      </button>
    </div>
  )
}

/**
 * Renders the real live component for all 22 supported addons in BioPad.
 */
export default function AddonPreview({ addon, isFa }) {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const today = todayISO()

  // 1. CNS Battery & Recovery (Temporarily commented out)
  /*
  if (addon.id === 'readiness_recovery') {
    return (
      <div className="w-full pointer-events-auto">
        <ReadinessHeroCard S={S} today={today} />
      </div>
    )
  }
  */

  // 2. Sleep Recovery
  if (addon.id === 'sleep_recovery') {
    return (
      <div className="w-full pointer-events-auto">
        <SleepTodayCard S={S} today={today} />
      </div>
    )
  }

  // 3. Water & Hydration
  if (addon.id === 'water_hydration') {
    return (
      <div className="w-full pointer-events-auto">
        <WaterTrackerCard S={S} today={today} />
      </div>
    )
  }

  // 4. Caffeine & Sleep Window
  if (addon.id === 'caffeine_window') {
    return (
      <div className="w-full pointer-events-auto">
        <CaffeineTodayCard S={S} today={today} />
      </div>
    )
  }

  // 5. Protein & Nutrition
  if (addon.id === 'protein_nutrition') {
    return (
      <div className="w-full pointer-events-auto">
        <NutritionTodayCard S={S} todayISO={today} />
      </div>
    )
  }

  // 6. Weekly Diet & Meal Regimen
  if (addon.id === 'diet_regimen') {
    const dietS = S?.dietPlan ? S : { ...S, dietPlan: DEFAULT_DIET_PLAN }
    return (
      <div className="w-full pointer-events-auto">
        <DietRegimenTodayCard S={dietS} todayISO={today} />
      </div>
    )
  }

  // 7. Calorie Counter & Macro Tracking
  if (addon.id === 'calorie_counter') {
    const calorieS = S?.calories?.days?.[today]
      ? S
      : {
          ...S,
          calories: {
            ...S?.calories,
            goals: S?.calories?.goals || {
              targetKcal: 2350,
              proteinGrams: 150,
              carbsGrams: 270,
              fatGrams: 75,
            },
            days: {
              ...S?.calories?.days,
              [today]: {
                breakfast: [
                  { id: '1', nameFa: 'جو دوسر، عسل و تخم‌مرغ آب‌پز', kcal: 520, protein: 38, carbs: 68, fat: 12 },
                ],
                lunch: [
                  { id: '2', nameFa: 'چلو فیله مرغ گریل و سبزیجات بخارپز', kcal: 710, protein: 58, carbs: 84, fat: 14 },
                ],
                dinner: [
                  { id: '3', nameFa: 'ماهی قزل‌آلا و سالاد زیتون با نان جو', kcal: 540, protein: 44, carbs: 46, fat: 18 },
                ],
                snack: [
                  { id: '4', nameFa: 'شیک پروتئین وی و بادام درختی', kcal: 290, protein: 32, carbs: 14, fat: 9 },
                ],
              },
            },
          },
        }

    return (
      <div className="w-full pointer-events-auto">
        <CalorieTodayCard S={calorieS} todayISO={today} />
      </div>
    )
  }

  // 8. Daily Training Notes & Journal
  if (addon.id === 'daily_journal') {
    const journalS = S?.dayNotes?.[today]
      ? S
      : {
          ...S,
          dayNotes: {
            ...S?.dayNotes,
            [today]: {
              energy: 'high',
              soreness: 'moderate',
              tags: ['sleep_well', 'creatine', 'gym_heavy'],
              reflection: isFa
                ? 'جلسه تمرین سینه و پشت‌بازو بسیار عالی بود، پمپ عضلانی بالا.'
                : 'Great chest and triceps session, high muscle pump.',
            },
          },
        }

    return (
      <div className="w-full pointer-events-auto">
        <DailyNoteCard S={journalS} todayISO={today} />
      </div>
    )
  }

  // 9. Challenges & Consistency Streaks
  if (addon.id === 'challenges_gamification') {
    return (
      <div className="w-full pointer-events-auto">
        <TodayChallengesCard />
      </div>
    )
  }

  // 10. Structural Balance & Symmetry
  if (addon.id === 'structural_balance') {
    const structuralS = S?.workouts && S.workouts.length > 0
      ? S
      : {
          ...S,
          unit: S?.unit || 'kg',
          bodyweight: S?.bodyweight?.length ? S.bodyweight : [{ d: '2026-10-01', w: 80 }],
          workouts: [
            {
              id: 'preview_w1',
              d: '2026-10-20',
              entries: [
                { id: '0030', sets: [{ w: 100, r: 1, done: true }] },
                { id: '0047', sets: [{ w: 90, r: 1, done: true }] },
                { id: '0652', sets: [{ w: 0, r: 5, done: true }] },
                { id: '0031', sets: [{ w: 40, r: 1, done: true }] },
                { id: '0043', sets: [{ w: 140, r: 1, done: true }] },
                { id: '0042', sets: [{ w: 115, r: 1, done: true }] },
                { id: '0032', sets: [{ w: 175, r: 1, done: true }] },
              ],
            },
          ],
        }

    return (
      <div className="w-full pointer-events-auto">
        <StructuralBalanceCard S={structuralS} nav={nav} />
      </div>
    )
  }

  // 11. Body Measurements & Tape
  if (addon.id === 'body_measurements') {
    const measurementsS = S?.measurements && S.measurements.length > 0
      ? S
      : {
          ...S,
          unit: S?.unit || 'cm',
          measurements: [
            { d: '2026-09-01', waist: 84, chest: 102, armL: 38, armR: 38.2, bodyFat: 16.5 },
            { d: '2026-10-01', waist: 82, chest: 104, armL: 39, armR: 39.1, bodyFat: 15.2 },
            { d: '2026-10-25', waist: 80.5, chest: 105.5, armL: 39.8, armR: 39.9, bodyFat: 14.1 },
          ],
        }

    return (
      <div className="w-full pointer-events-auto">
        <BodyMeasurementsCard S={measurementsS} nav={nav} />
      </div>
    )
  }

  // 12. Weight Trend & Pure Mass
  if (addon.id === 'weight_trend') {
    const weightS = S?.bodyweight && S.bodyweight.length > 0
      ? S
      : {
          ...S,
          targetW: S?.targetW || 75,
          bodyweight: [
            { d: '2026-09-15', w: 82.4 },
            { d: '2026-09-22', w: 81.8 },
            { d: '2026-09-29', w: 81.1 },
            { d: '2026-10-06', w: 80.3 },
            { d: '2026-10-13', w: 79.6 },
            { d: '2026-10-20', w: 79.1 },
            { d: '2026-10-26', w: 78.5 },
          ],
        }

    return (
      <div className="w-full pointer-events-auto">
        <WeightTrendCard S={weightS} nav={nav} />
      </div>
    )
  }

  // 13. Progress Photos & Visual Timeline
  if (addon.id === 'progress_photos') {
    return (
      <div className="w-full pointer-events-auto">
        <ProgressPhotosCard S={S} nav={nav} />
      </div>
    )
  }

  // 14. AI Bio-Coach
  if (addon.id === 'ai_coach') {
    return (
      <div className="w-full pointer-events-auto">
        <AiCoachPreview isFa={isFa} nav={nav} />
      </div>
    )
  }

  // 15. Nutrition Analytics & Adaptive TDEE
  if (addon.id === 'nutrition_analytics') {
    const nutritionStatsS = S?.calories?.days && Object.keys(S.calories.days).length > 2
      ? S
      : {
          ...S,
          calories: {
            ...S?.calories,
            goals: {
              targetKcal: 2200,
              tdee: 2450,
              proteinGrams: 150,
              carbsGrams: 260,
              fatGrams: 65,
            },
            days: {
              '2026-10-20': { breakfast: [{ kcal: 500, protein: 40, carbs: 60, fat: 12 }], lunch: [{ kcal: 700, protein: 50, carbs: 80, fat: 15 }], dinner: [{ kcal: 600, protein: 45, carbs: 70, fat: 14 }] },
              '2026-10-21': { breakfast: [{ kcal: 520, protein: 38, carbs: 65, fat: 12 }], lunch: [{ kcal: 750, protein: 55, carbs: 85, fat: 16 }], dinner: [{ kcal: 620, protein: 42, carbs: 72, fat: 15 }] },
              '2026-10-22': { breakfast: [{ kcal: 480, protein: 35, carbs: 60, fat: 11 }], lunch: [{ kcal: 680, protein: 48, carbs: 78, fat: 13 }], dinner: [{ kcal: 590, protein: 40, carbs: 68, fat: 14 }] },
              '2026-10-23': { breakfast: [{ kcal: 540, protein: 42, carbs: 68, fat: 13 }], lunch: [{ kcal: 720, protein: 52, carbs: 82, fat: 15 }], dinner: [{ kcal: 610, protein: 44, carbs: 70, fat: 14 }] },
              '2026-10-24': { breakfast: [{ kcal: 510, protein: 39, carbs: 62, fat: 12 }], lunch: [{ kcal: 710, protein: 50, carbs: 80, fat: 14 }], dinner: [{ kcal: 630, protein: 46, carbs: 74, fat: 15 }] },
              '2026-10-25': { breakfast: [{ kcal: 530, protein: 41, carbs: 66, fat: 13 }], lunch: [{ kcal: 740, protein: 54, carbs: 84, fat: 16 }], dinner: [{ kcal: 600, protein: 43, carbs: 71, fat: 14 }] },
              '2026-10-26': { breakfast: [{ kcal: 520, protein: 40, carbs: 64, fat: 12 }], lunch: [{ kcal: 700, protein: 50, carbs: 80, fat: 14 }], dinner: [{ kcal: 610, protein: 44, carbs: 70, fat: 14 }] },
            },
          },
        }

    return (
      <div className="w-full pointer-events-auto">
        <NutritionStatsCard S={nutritionStatsS} nav={nav} />
      </div>
    )
  }

  // 16. Health Connect: Heart Rate & Resting BPM
  if (addon.id === 'health_vitals_heart') {
    return (
      <div className="w-full pointer-events-auto" onClick={() => nav('/health')}>
        <HeartRateCard />
      </div>
    )
  }

  // 17. Health Connect: HRV & Nervous Recovery
  if (addon.id === 'health_hrv_recovery') {
    return (
      <div className="w-full pointer-events-auto" onClick={() => nav('/health')}>
        <HrvRecoveryCard />
      </div>
    )
  }

  // 18. Health Connect: Sleep Stages Telemetry
  if (addon.id === 'health_sleep_telemetry') {
    return (
      <div className="w-full pointer-events-auto" onClick={() => nav('/health')}>
        <SleepTelemetryCard />
      </div>
    )
  }

  // 19. Health Connect: SpO2 Blood Oxygen
  if (addon.id === 'health_blood_oxygen') {
    return (
      <div className="w-full pointer-events-auto" onClick={() => nav('/health')}>
        <BloodOxygenCard />
      </div>
    )
  }

  // 20. Health Connect: Nightly Skin Temperature
  if (addon.id === 'health_skin_temperature') {
    return (
      <div className="w-full pointer-events-auto" onClick={() => nav('/health')}>
        <SkinTemperatureCard />
      </div>
    )
  }

  // 21. Health: Women's Health & Cycle
  if (addon.id === 'health_menstrual_cycle') {
    return (
      <div className="w-full pointer-events-auto" onClick={() => nav('/health')}>
        <MenstrualCycleCard />
      </div>
    )
  }

  // 22. Health Connect: Steps & Mobility
  if (addon.id === 'health_steps_activity') {
    return (
      <div className="w-full pointer-events-auto" onClick={() => nav('/health')}>
        <StepsActivityCard />
      </div>
    )
  }

  // 23. Solarium & Lotion Care — the demo state only fills in until the athlete logs a session
  if (addon.id === 'solar_lotion') {
    const solarS = S?.solar?.visits?.length ? S : solarDemoState(today)
    return (
      <div className="w-full pointer-events-auto" onClick={() => nav('/solar')}>
        <SolarTodayCard S={solarS} isFa={isFa} today={today} />
      </div>
    )
  }

  // 24. GLP-1 Metabolic Companion
  if (addon.id === 'glp1_companion') {
    return (
      <div
        className="w-full pointer-events-auto p-4 rounded-2xl border border-purple-500/20 bg-linear-to-br from-purple-500/10 via-(--surface-1) to-(--surface-2) text-start shadow-xs cursor-pointer"
        onClick={() => nav('/glp1')}
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-500 animate-pulse" />
            <span className="font-bold text-sm text-(--label)">اوزمپیک · ۰.۵ میلی‌گرم</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-700 dark:text-purple-300 font-bold">پرو</span>
          </div>
          <span className="text-xs font-mono text-(--label-2)">۳ روز تا تزریق بعدی</span>
        </div>

        <div className="p-2.5 rounded-xl bg-purple-500/5 border border-purple-500/15 mb-3">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-medium text-purple-700 dark:text-purple-300">فاز اوج اثر (Peak)</span>
            <span className="text-[11px] text-(--label-3)">ساعت ۳۶ از ۱۶۸</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
            <div className="h-full bg-purple-500 rounded-full" style={{ width: '45%' }} />
          </div>
        </div>

        <div className="mb-2">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-(--label-2)">سپر محافظت از عضله (پروتئین):</span>
            <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">۸۵ / ۱۲۰ گرم</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full" style={{ width: '71%' }} />
          </div>
        </div>

        <p className="text-[11px] text-(--label-2) leading-relaxed mt-2.5 pt-2 border-t border-(--sep)">
          💡 <span className="font-medium text-(--label)">قدم بعدی:</span> برای وعده شام از پروتئین سهل‌الهضم مانند فیله مرغ یا ماست یونانی همراه با آب جرعه‌جرعه استفاده کنید.
        </p>
      </div>
    )
  }

  // Fallback Presenter
  return (
    <div
      style={{
        padding: '16px',
        borderRadius: '18px',
        background: 'var(--surface-2)',
        border: '1px solid var(--sep)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 12,
              background: `${addon.colors[0]}1F`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: addon.colors[0],
            }}
          >
            <Icon name={addon.icon || 'sparkles'} style={{ fontSize: 18 }} />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--label)' }}>
              {isFa ? addon.name : addon.englishName}
            </div>
            <div className="muted small" style={{ fontSize: 11 }}>
              {isFa ? addon.surface || 'پیش‌نمایش زنده' : addon.surface || 'Live Component Preview'}
            </div>
          </div>
        </div>
        <span
          style={{
            fontSize: 10,
            fontWeight: 700,
            padding: '3px 8px',
            borderRadius: 99,
            background: `${addon.colors[0]}15`,
            color: addon.colors[0],
            border: `1px solid ${addon.colors[0]}33`,
          }}
        >
          {isFa ? 'پیش‌نمایش زنده' : 'Live Preview'}
        </span>
      </div>

      <div
        style={{
          padding: '12px',
          borderRadius: 12,
          background: 'var(--surface-card)',
          border: '1px dashed var(--sep)',
          fontSize: 12,
          lineHeight: 1.8,
          color: 'var(--label-2)',
        }}
      >
        {addon.tagline}
      </div>
    </div>
  )
}
