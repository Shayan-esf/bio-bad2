import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import Icon from '@shared/ui/Icon.jsx'
import { exercisePicker } from '@app/sheets.jsx'
import { exerciseNameText } from '@shared/lib/i18n/format.js'
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js'
import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { findExerciseInText } from '@domains/assistant/lib/assistant-exercise-matcher.js'
import { getRoutineBankCatalog } from '@domains/workout/lib/trial-plan.js'
import {
  ensureTrainerState,
  addClass,
  updateClass,
  deleteClass,
  saveAttendance,
  getGhostCoach,
  setGhostCoach,
  clearGhostCoach,
  isCoachUser,
} from '@domains/coaching/lib/trainer/trainer.js'
import { DEFAULT_COACHES } from '@domains/coaching/components/DedicatedCoachSheet.jsx'
import { saveDietPlan } from '@domains/nutrition/lib/diet/diet-api.js'
import { generateMilestones } from '@domains/goals/lib/goals-model.js'

// Subcomponents & Features
import CoachKpiRibbon from '@domains/coaching/components/CoachKpiRibbon.jsx'
import CoachBioPadBanner from '@domains/coaching/components/CoachBioPadBanner.jsx'
import CoachSessionQuotaBanner from '@domains/coaching/components/CoachSessionQuotaBanner.jsx'
import GymClassesSection from '@domains/coaching/features/gym-classes/GymClassesSection.jsx'
import TraineesDirectorySection from '@domains/coaching/features/trainees-directory/TraineesDirectorySection.jsx'
import WorkoutBuilderSection from '@domains/coaching/features/workout-builder/WorkoutBuilderSection.jsx'
import TraineeMuscleAnalyticsSection from '@domains/coaching/features/muscle-analytics/TraineeMuscleAnalyticsSection.jsx'
import NutritionPrescriptionSection from '@domains/coaching/features/nutrition-prescriptions/NutritionPrescriptionSection.jsx'
import ProgressPhotosReviewSection from '@domains/coaching/features/progress-photos-review/ProgressPhotosReviewSection.jsx'
import TuitionBillingSection from '@domains/coaching/features/tuition-billing/TuitionBillingSection.jsx'
import CoachNotesLogsSection from '@domains/coaching/features/notes-logs/CoachNotesLogsSection.jsx'
import CoachGymMembershipSection from '@domains/coaching/features/gym-membership/CoachGymMembershipSection.jsx'
import CoachFeedbackChatSection from '@domains/coaching/features/feedback-chat/CoachFeedbackChatSection.jsx'
import PlanExportModal from '@domains/plan/components/PlanExportModal.jsx'
import CoachStudentRequestsSection from '@domains/coaching/features/requests/CoachStudentRequestsSection.jsx'
import CoachProfileSettingsModal from '@domains/coaching/features/profile/CoachProfileSettingsModal.jsx'
import TraineePhysiologySection from '@domains/coaching/features/body-analysis/TraineePhysiologySection.jsx'
import TraineeMilestoneRoadmapSection from '@domains/coaching/features/milestone-roadmap/TraineeMilestoneRoadmapSection.jsx'
import CoachRoutineBankModal from '@domains/coaching/features/workout-builder/CoachRoutineBankModal.jsx'
import CoachChallengeCreatorModal from '@domains/coaching/features/challenges/CoachChallengeCreatorModal.jsx'
import TraineeCheckinsSection from '@domains/coaching/features/checkins/TraineeCheckinsSection.jsx'
import CoachActionCenterCard from '@domains/coaching/components/CoachActionCenterCard.jsx'
import QuickFollowUpModal from '@domains/coaching/features/trainees-directory/components/QuickFollowUpModal.jsx'
import CoachProgramBankSection from '@domains/coaching/features/program-bank/CoachProgramBankSection.jsx'
import TraineeVisionAnalyticsSection from '@domains/coaching/features/vision-analytics/TraineeVisionAnalyticsSection.jsx'
import { STARTER_SPLITS } from '@domains/coaching/features/program-bank/data/starter-splits.js'

// Initial trainees database
const INITIAL_TRAINEES = [
  {
    id: 'tr_1',
    name: 'سهراب مرادی',
    initials: 'س‌م',
    age: 28,
    phone: '۰۹۱۲۳۴۵۶۷۸۹',
    goal: 'افزایش حجم خشک و هایپرتروفی عضلانی',
    level: 'متوسط رو به پیشرفته',
    membershipTier: 'private',
    planStatus: 'active',
    planExpiryDays: 14,
    currentPlanName: 'دوره ۸ هفته‌ای هایپرتروفی تخصصی',
    split: 'Push / Pull / Legs (PPL)',
    daysPerWeek: 5,
    daysSinceLastSession: 1,
    churnRiskLevel: 'low',
    hasPendingCheckin: true,
    pendingCheckinCount: 1,
    sessionQuota: {
      totalPackageSessions: 24,
      completedSessions: 18,
      remainingSessions: 6,
      attendedInGymCount: 15,
      onlineCheckinCount: 3,
    },
    biometrics: {
      weightKg: 78.5,
      bodyFatPct: 14.2,
      muscleMassKg: 38.6,
      bmi: 23.4,
    },
    biopadSync: {
      sleepAvgHours: 7.5,
      waterAvgLiters: 3.2,
      recoveryBattery: 84,
      strainAvgRpe: 7.8,
    },
    workoutDays: [
      {
        dayId: 'd1',
        title: 'روز ۱: سینه و جلو بازو (Push Focus)',
        targetMuscles: 'سینه، شانه، جلو بازو',
        exercises: [
          { id: '0025', name: 'پرس سینه با هالتر', sets: 4, reps: '8-10', rpe: '8.5', restSec: 90, load: '85kg', setType: 'normal', cue: 'اسکاپولا منقبض، مسیر کنترل‌شده' },
          { id: '0314', name: 'پرس بالا سینه با دمبل', sets: 3, reps: '10-12', rpe: '8', restSec: 75, load: '30kg', setType: 'normal', cue: 'کشش کامل در انتهای فاز منفی' },
          { id: '0171', name: 'کراس‌اوور سیم‌کش از پایین', sets: 3, reps: '12-15', rpe: '9', restSec: 60, load: '17.5kg', setType: 'dropset', cue: 'مکث ۲ ثانیه‌ای در اوج انقباض' },
        ],
      },
      {
        dayId: 'd2',
        title: 'روز ۲: زیربغل و پشت بازو (Pull Focus)',
        targetMuscles: 'زیربغل، کول، پشت بازو',
        exercises: [
          { id: '0027', name: 'زیربغل هالتر خم دست مچ برعکس', sets: 4, reps: '8-10', rpe: '8.5', restSec: 90, load: '75kg', setType: 'normal', cue: 'تمرکز روی کشش لتیسیموس دورسی' },
          { id: '0150', name: 'سیم‌کش از بالا دست باز (لت)', sets: 3, reps: '10-12', rpe: '8', restSec: 60, load: '60kg', setType: 'normal', cue: 'هدایت آرنج‌ها به سمت لگن' },
        ],
      },
    ],
    nutrition: {
      targetCalories: 2850,
      proteinGrams: 175,
      carbsGrams: 340,
      fatsGrams: 75,
      waterTargetLiters: 3.5,
      supplements: [
        { name: 'پروتئین وی ایزوله', dosage: '۳۰ گرم', timing: 'بلافاصله بعد از تمرین' },
        { name: 'کراتین مونوهیدرات', dosage: '۵ گرم', timing: 'همراه آب‌میوه بعد از تمرین' },
      ],
    },
    billing: {
      subscriptionStatus: 'active',
      monthlyTuitionToman: 2500000,
      cycleEndDate: '۱۴۰۵/۰۲/۱۵',
      daysRemaining: 18,
      receipts: [
        { receiptId: 'RCP-8921', date: '۱۴۰۵/۰۱/۱۵', amountToman: 2500000, method: 'کارت‌به‌کارت', bank: 'بانک ملت', trackingCode: 'TRK-9832104', status: 'verified' },
      ],
    },
    notes: {
      injuries: 'درد خفیف در تاندون آشیل پای راست (از اسکوات سنگین پرهیز شود)',
      prohibitedExercises: 'پرس سرشانه هالتر از پشت، ددلیفت رومانیایی بیش از ۱۲۰ کیلوگرم',
      coachLogs: [
        { date: '۱۴۰۵/۰۱/۲۰', author: 'استاد امینی', text: 'فرم اجرای پرس سینه بهبود یافته، وزنه ۵ کیلو افزایش داده شد.' },
      ],
    },
  },
  {
    id: 'tr_2',
    name: 'آرمان رستگار',
    initials: 'آ‌ر',
    age: 32,
    phone: '۰۹۳۵۱۱۲۲۳۳۴',
    goal: 'کاهش درصد چربی و حفظ توده عضلانی (کات)',
    level: 'مبتدی',
    membershipTier: 'semi_private',
    planStatus: 'needs_renewal',
    planExpiryDays: 3,
    currentPlanName: 'دوره چربی‌سوزی و تطبیق ساختاری',
    split: 'بالاتنه / پایین‌تنه (Upper / Lower)',
    daysPerWeek: 4,
    daysSinceLastSession: 9,
    churnRiskLevel: 'critical',
    sessionQuota: {
      totalPackageSessions: 12,
      completedSessions: 11,
      remainingSessions: 1,
      attendedInGymCount: 8,
      onlineCheckinCount: 3,
    },
    biometrics: {
      weightKg: 89.2,
      bodyFatPct: 24.8,
      muscleMassKg: 34.1,
      bmi: 27.6,
    },
    biopadSync: {
      sleepAvgHours: 6.0,
      waterAvgLiters: 1.8,
      recoveryBattery: 52,
      strainAvgRpe: 6.2,
    },
    workoutDays: [],
    nutrition: { targetCalories: 2100, proteinGrams: 160, carbsGrams: 190, fatsGrams: 55, waterTargetLiters: 3 },
    billing: { subscriptionStatus: 'needs_renewal', monthlyTuitionToman: 1800000, cycleEndDate: '۱۴۰۵/۰۱/۳۰', daysRemaining: 3, receipts: [] },
    notes: { injuries: 'سابقه فتق دیسک L4-L5', prohibitedExercises: 'ددلیفت سنتی، اسکوات آزاد هالتر', coachLogs: [] },
  },
]

// Initial Gym Classes
const INITIAL_CLASSES = [
  {
    id: 'cls_1',
    title: 'کلاس کراس‌فیت و آماده‌سازی جسمانی (HIIT & Power)',
    schedule: 'روزهای زوج • ساعت ۱۸:۳۰ الی ۲۰:۰۰',
    location: 'سالن شماره ۱ کراس‌فیت',
    capacity: 15,
    booked: 14,
    waitlistCount: 3,
    totalPlannedSessions: 12,
    completedSessions: 8,
    status: 'near_full',
    coachName: 'استاد امینی',
    enrolledTrainees: ['سهراب مرادی', 'آرمان رستگار', 'پویا مرادی', 'علی رضایی', 'رضا کمالی'],
  },
  {
    id: 'cls_2',
    title: 'کارگاه تخصصی کالیستنیکس و مهارتی (Calisthenics Core)',
    schedule: 'روزهای فرد • ساعت ۱۰:۰۰ الی ۱۱:۳۰',
    location: 'سالن ژیمناستیک و ژیم‌بار',
    capacity: 10,
    booked: 10,
    waitlistCount: 5,
    totalPlannedSessions: 12,
    completedSessions: 10,
    status: 'full',
    coachName: 'مربی احمدی',
    enrolledTrainees: ['سهراب مرادی', 'نیما راد', 'سارا احمدی', 'مهسا کاظمی'],
  },
]

// Standard Starter Split Templates for Coach Workout Builder
const STARTER_TEMPLATES = [
  {
    id: 'ppl',
    title: 'Push / Pull / Legs (PPL - ۳ روزه)',
    desc: 'اسپلیت حرفه‌ای تفکیک حرکات پرسی، کششی و پایین‌تنه با تمرکز بر هایپرتروفی و تفکیک عضلانی',
    days: [
      {
        dayId: 'd_ppl_push',
        title: 'روز ۱: سینه، سرشانه و پشت‌بازو (Push Focus)',
        targetMuscles: 'سینه، دلتوئید قدامی و میانی، پشت‌بازو',
        exercises: [
          { id: '0025', name: exerciseNameFor(EXIDX['0025']) || 'پرس سینه با هالتر', sets: 4, reps: '8-10', rpe: '8.5', restSec: 90, load: '75kg', cue: 'اسکاپولا منقبض، مسیر کنترل‌شده', setType: 'normal' },
          { id: '0289', name: exerciseNameFor(EXIDX['0289']) || 'پرس بالا سینه دمبل', sets: 3, reps: '10-12', rpe: '8', restSec: 75, load: '24kg', cue: 'زاویه نیمکت ۳۰ درجه', setType: 'normal' },
          { id: '0085', name: exerciseNameFor(EXIDX['0085']) || 'پرس سرشانه هالتر نظامی', sets: 3, reps: '8-10', rpe: '8', restSec: 90, load: '40kg', cue: 'انقباض کامل عضلات شکم و باسن', setType: 'normal' },
          { id: '0032', name: exerciseNameFor(EXIDX['0032']) || 'پشت بازو هالتر خوابیده', sets: 3, reps: '10-12', rpe: '8', restSec: 60, load: '25kg', cue: 'آرنج‌ها به داخل هدایت شوند', setType: 'normal' },
          { id: '0860', name: exerciseNameFor(EXIDX['0860']) || 'پشت بازو سیم‌کش طناب', sets: 3, reps: '12-15', rpe: '9', restSec: 60, load: '20kg', cue: 'دراپ‌ست روی ست پایانی', setType: 'dropset' },
        ],
      },
      {
        dayId: 'd_ppl_pull',
        title: 'روز ۲: زیربغل، پشت و جلوبازو (Pull Focus)',
        targetMuscles: 'پشتی بزرگ، متوازی‌الاضلاع، دلتوئید خلفی، جلوبازو',
        exercises: [
          { id: '0027', name: exerciseNameFor(EXIDX['0027']) || 'زیربغل هالتر خم', sets: 4, reps: '8-10', rpe: '8.5', restSec: 90, load: '65kg', cue: 'کشش کامل و جمع کردن کتف‌ها', setType: 'normal' },
          { id: '0150', name: exerciseNameFor(EXIDX['0150']) || 'سیم‌کش از بالا دست باز (لت)', sets: 4, reps: '10-12', rpe: '8', restSec: 75, load: '55kg', cue: 'میله تا بالای جناغ کشیده شود', setType: 'normal' },
          { id: '0293', name: exerciseNameFor(EXIDX['0293']) || 'زیربغل دمبل تک خم', sets: 3, reps: '12', rpe: '8', restSec: 60, load: '22kg', cue: 'بدون چرخش بالا تنه', setType: 'normal' },
          { id: '0031', name: exerciseNameFor(EXIDX['0031']) || 'جلو بازو هالتر ایستاده', sets: 3, reps: '10', rpe: '8', restSec: 60, load: '25kg', cue: 'بدون ضربه زدن با کمر', setType: 'normal' },
          { id: '0313', name: exerciseNameFor(EXIDX['0313']) || 'جلو بازو دمبل لاری', sets: 3, reps: '12', rpe: '8.5', restSec: 60, load: '14kg', cue: 'انقباض در اوج دامنه', setType: 'normal' },
        ],
      },
      {
        dayId: 'd_ppl_legs',
        title: 'روز ۳: پا، سرینی و شکم (Legs & Core)',
        targetMuscles: 'چهارسر، همسترینگ، سرینی، ساق و شکم',
        exercises: [
          { id: '0043', name: exerciseNameFor(EXIDX['0043']) || 'اسکوات با هالتر', sets: 4, reps: '8', rpe: '8.5', restSec: 120, load: '80kg', cue: 'عمق تا موازی زمین یا بیشتر', setType: 'normal' },
          { id: '0585', name: exerciseNameFor(EXIDX['0585']) || 'پرس پا دستگاه', sets: 3, reps: '12', rpe: '8', restSec: 90, load: '120kg', cue: 'قفل نکردن زانو در پایان', setType: 'normal' },
          { id: '0584', name: exerciseNameFor(EXIDX['0584']) || 'جلو پا دستگاه', sets: 3, reps: '12', rpe: '8.5', restSec: 60, load: '45kg', cue: 'مکث ۱ ثانیه در بالا', setType: 'normal' },
          { id: '0586', name: exerciseNameFor(EXIDX['0586']) || 'پشت پا دستگاه خوابیده', sets: 3, reps: '12', rpe: '8.5', restSec: 60, load: '40kg', cue: 'کنترل کامل در برگشت', setType: 'normal' },
          { id: '0001', name: exerciseNameFor(EXIDX['0001']) || 'کرانچ روی زمین', sets: 3, reps: '20', rpe: '8', restSec: 45, load: 'وزن بدن', cue: 'فشردن دیافراگم و عضلات شکم', setType: 'normal' },
        ],
      },
    ],
  },
  {
    id: 'upper_lower',
    title: 'بالاتنه / پایین‌تنه (Upper / Lower - ۴ روزه)',
    desc: 'تفکیک عضلات بالا و پایین تنه مناسب برای توسعه همزمان قدرت پایه و هایپرتروفی',
    days: [
      {
        dayId: 'd_ul_upper_a',
        title: 'روز ۱: بالاتنه قدرتی (Upper A)',
        targetMuscles: 'سینه، زیربغل، سرشانه و بازو',
        exercises: [
          { id: '0025', name: exerciseNameFor(EXIDX['0025']) || 'پرس سینه با هالتر', sets: 4, reps: '6-8', rpe: '8.5', restSec: 100, load: '80kg', cue: 'کنترل مسیر میله', setType: 'normal' },
          { id: '0027', name: exerciseNameFor(EXIDX['0027']) || 'زیربغل هالتر خم', sets: 4, reps: '6-8', rpe: '8.5', restSec: 100, load: '70kg', cue: 'شیب تنه ۴۵ درجه', setType: 'normal' },
          { id: '0085', name: exerciseNameFor(EXIDX['0085']) || 'پرس سرشانه هالتر نظامی', sets: 3, reps: '8-10', rpe: '8', restSec: 75, load: '42.5kg', cue: 'انقباض محوری', setType: 'normal' },
          { id: '0031', name: exerciseNameFor(EXIDX['0031']) || 'جلو بازو هالتر ایستاده', sets: 3, reps: '10', rpe: '8', restSec: 60, load: '25kg', cue: 'سوپرست با پشت بازو', setType: 'superset' },
          { id: '0032', name: exerciseNameFor(EXIDX['0032']) || 'پشت بازو هالتر خوابیده', sets: 3, reps: '10', rpe: '8', restSec: 60, load: '25kg', cue: 'سوپرست با جلو بازو', setType: 'superset' },
        ],
      },
      {
        dayId: 'd_ul_lower_a',
        title: 'روز ۲: پایین‌تنه قدرتی (Lower A)',
        targetMuscles: 'چهارسر، همسترینگ، سرینی و شکم',
        exercises: [
          { id: '0043', name: exerciseNameFor(EXIDX['0043']) || 'اسکوات با هالتر', sets: 4, reps: '6-8', rpe: '8.5', restSec: 120, load: '90kg', cue: 'انفجاری در صعود', setType: 'normal' },
          { id: '0171', name: exerciseNameFor(EXIDX['0171']) || 'ددلیفت رومانیایی با هالتر', sets: 3, reps: '8-10', rpe: '8', restSec: 90, load: '75kg', cue: 'تمرکز روی کشش همسترینگ', setType: 'normal' },
          { id: '0585', name: exerciseNameFor(EXIDX['0585']) || 'پرس پا دستگاه', sets: 3, reps: '10-12', rpe: '8', restSec: 90, load: '140kg', cue: 'دامنه کامل و مطمئن', setType: 'normal' },
          { id: '0001', name: exerciseNameFor(EXIDX['0001']) || 'کرانچ روی زمین', sets: 3, reps: '20', rpe: '8', restSec: 45, load: 'وزن بدن', cue: 'انقباض در پایان بازدم', setType: 'normal' },
        ],
      },
      {
        dayId: 'd_ul_upper_b',
        title: 'روز ۳: بالاتنه هایپرتروفی (Upper B)',
        targetMuscles: 'بالاسینه، لت، دلتوئید جانبی و بازوها',
        exercises: [
          { id: '0289', name: exerciseNameFor(EXIDX['0289']) || 'پرس بالا سینه دمبل', sets: 4, reps: '10-12', rpe: '8', restSec: 75, load: '26kg', cue: 'کشش عمیق در پایین', setType: 'normal' },
          { id: '0150', name: exerciseNameFor(EXIDX['0150']) || 'سیم‌کش از بالا دست باز (لت)', sets: 4, reps: '10-12', rpe: '8', restSec: 75, load: '60kg', cue: 'مکث ۱ ثانیه‌ای زیر چانه', setType: 'normal' },
          { id: '0334', name: exerciseNameFor(EXIDX['0334']) || 'نشر جانب دمبل', sets: 4, reps: '12-15', rpe: '8.5', restSec: 60, load: '12kg', cue: 'هدایت با آرنج', setType: 'normal' },
          { id: '0313', name: exerciseNameFor(EXIDX['0313']) || 'جلو بازو دمبل لاری', sets: 3, reps: '12', rpe: '8', restSec: 60, load: '14kg', cue: 'دامنه کامل', setType: 'normal' },
          { id: '0860', name: exerciseNameFor(EXIDX['0860']) || 'پشت بازو سیم‌کش طناب', sets: 3, reps: '15', rpe: '9', restSec: 60, load: '22.5kg', cue: 'باز کردن انتهای طناب', setType: 'dropset' },
        ],
      },
      {
        dayId: 'd_ul_lower_b',
        title: 'روز ۴: پایین‌تنه هایپرتروفی (Lower B)',
        targetMuscles: 'چهارسر، پشت پا و شکم',
        exercises: [
          { id: '0585', name: exerciseNameFor(EXIDX['0585']) || 'پرس پا دستگاه', sets: 4, reps: '12-15', rpe: '8.5', restSec: 90, load: '130kg', cue: 'پاها میانه صفحه', setType: 'normal' },
          { id: '0584', name: exerciseNameFor(EXIDX['0584']) || 'جلو پا دستگاه', sets: 3, reps: '12-15', rpe: '8.5', restSec: 60, load: '45kg', cue: 'انقباض در اوج دامنه', setType: 'normal' },
          { id: '0586', name: exerciseNameFor(EXIDX['0586']) || 'پشت پا دستگاه خوابیده', sets: 4, reps: '12', rpe: '8.5', restSec: 60, load: '40kg', cue: 'کنترل فاز منفی ۳ ثانیه', setType: 'normal' },
          { id: '0463', name: exerciseNameFor(EXIDX['0463']) || 'پلنک ایستا روی ساعد', sets: 3, reps: '۴۵ ثانیه', rpe: '8', restSec: 45, load: 'وزن بدن', cue: 'صاف نگه داشتن ستون فقرات', setType: 'normal' },
        ],
      },
    ],
  },
  {
    id: 'classic_bodybuilding',
    title: 'اسپلیت ۴ روزه هایپرتروفی کلاسیک بدنسازی',
    desc: 'برنامه تفکیکی ۴ روزه بر پایه حرکات اصلی کاتالوگ با تحریک حداکثری فیبرهای عضلانی',
    days: [
      {
        dayId: 'd_cb_1',
        title: 'روز ۱: سینه و جلو بازو',
        targetMuscles: 'سینه و جلو بازو',
        exercises: [
          { id: '0025', name: exerciseNameFor(EXIDX['0025']) || 'پرس سینه با هالتر', sets: 4, reps: '10', rpe: '8.5', restSec: 90, load: '75kg', cue: 'کنترل فاز منفی ۲ ثانیه‌ای', setType: 'normal' },
          { id: '0289', name: exerciseNameFor(EXIDX['0289']) || 'پرس بالا سینه دمبل', sets: 3, reps: '12', rpe: '8', restSec: 75, load: '24kg', cue: 'کشش عضلات بالاسینه', setType: 'normal' },
          { id: '0227', name: exerciseNameFor(EXIDX['0227']) || 'قفسه سینه دمبل', sets: 3, reps: '12', rpe: '8', restSec: 60, load: '16kg', cue: 'آرنج‌ها کمی خمیده', setType: 'normal' },
          { id: '0031', name: exerciseNameFor(EXIDX['0031']) || 'جلو بازو هالتر ایستاده', sets: 3, reps: '10', rpe: '8', restSec: 60, load: '25kg', cue: 'سوپرست بازو', setType: 'superset' },
          { id: '0313', name: exerciseNameFor(EXIDX['0313']) || 'جلو بازو دمبل لاری', sets: 3, reps: '12', rpe: '9', restSec: 75, load: '14kg', cue: 'دراپ‌ست در ست آخر', setType: 'dropset' },
        ],
      },
      {
        dayId: 'd_cb_2',
        title: 'روز ۲: زیربغل، پشت و پشت بازو',
        targetMuscles: 'زیربغل، کول و پشت بازو',
        exercises: [
          { id: '0027', name: exerciseNameFor(EXIDX['0027']) || 'زیربغل هالتر خم', sets: 4, reps: '10', rpe: '8.5', restSec: 90, load: '65kg', cue: 'کشش کامل لتیسیموس', setType: 'normal' },
          { id: '0150', name: exerciseNameFor(EXIDX['0150']) || 'سیم‌کش از بالا دست باز (لت)', sets: 4, reps: '12', rpe: '8', restSec: 75, load: '55kg', cue: 'تمرکز بر بخش پایینی عضلات پشت', setType: 'normal' },
          { id: '0293', name: exerciseNameFor(EXIDX['0293']) || 'زیربغل دمبل تک خم', sets: 3, reps: '12', rpe: '8', restSec: 60, load: '22kg', cue: 'هدایت دمبل به سمت لگن', setType: 'normal' },
          { id: '0032', name: exerciseNameFor(EXIDX['0032']) || 'پشت بازو هالتر خوابیده', sets: 3, reps: '10', rpe: '8', restSec: 60, load: '25kg', cue: 'حرکت خالص از مفصل آرنج', setType: 'normal' },
          { id: '0860', name: exerciseNameFor(EXIDX['0860']) || 'پشت بازو سیم‌کش طناب', sets: 3, reps: '12', rpe: '9', restSec: 60, load: '20kg', cue: 'دراپ‌ست روی ست پایانی', setType: 'dropset' },
        ],
      },
      {
        dayId: 'd_cb_3',
        title: 'روز ۳: عضلات پا و شکم',
        targetMuscles: 'چهارسر، همسترینگ، سرینی و شکم',
        exercises: [
          { id: '0043', name: exerciseNameFor(EXIDX['0043']) || 'اسکوات با هالتر', sets: 4, reps: '8', rpe: '8.5', restSec: 120, load: '85kg', cue: 'عمق اصولی و تثبیت زانوها', setType: 'normal' },
          { id: '0585', name: exerciseNameFor(EXIDX['0585']) || 'پرس پا دستگاه', sets: 3, reps: '12', rpe: '8', restSec: 90, load: '130kg', cue: 'فشردن پاشنه‌ها روی صفحه', setType: 'normal' },
          { id: '0584', name: exerciseNameFor(EXIDX['0584']) || 'جلو پا دستگاه', sets: 3, reps: '12', rpe: '8.5', restSec: 60, load: '45kg', cue: 'مکث ۱ ثانیه در اوج دامنه', setType: 'normal' },
          { id: '0586', name: exerciseNameFor(EXIDX['0586']) || 'پشت پا دستگاه خوابیده', sets: 3, reps: '12', rpe: '8.5', restSec: 60, load: '40kg', cue: 'کنترل کامل در برگشت', setType: 'normal' },
          { id: '0001', name: exerciseNameFor(EXIDX['0001']) || 'کرانچ روی زمین', sets: 3, reps: '20', rpe: '8', restSec: 45, load: 'وزن بدن', cue: 'تخلیه کامل بازدم حین انقباض', setType: 'normal' },
        ],
      },
      {
        dayId: 'd_cb_4',
        title: 'روز ۴: سرشانه و کول',
        targetMuscles: 'دلتوئید قدامی، جانبی، خلفی و ذوزنقه‌ای',
        exercises: [
          { id: '0085', name: exerciseNameFor(EXIDX['0085']) || 'پرس سرشانه هالتر نظامی', sets: 4, reps: '8', rpe: '8.5', restSec: 90, load: '42.5kg', cue: 'ستون فقرات کاملاً خنثی', setType: 'normal' },
          { id: '0334', name: exerciseNameFor(EXIDX['0334']) || 'نشر جانب دمبل', sets: 4, reps: '12', rpe: '8.5', restSec: 60, load: '12kg', cue: 'تا ناتوانی در ست چهارم', setType: 'normal' },
          { id: '0310', name: exerciseNameFor(EXIDX['0310']) || 'نشر خم دمبل', sets: 3, reps: '12', rpe: '8', restSec: 60, load: '12kg', cue: 'فشار بر دلتوئید خلفی', setType: 'normal' },
          { id: '0095', name: exerciseNameFor(EXIDX['0095']) || 'شراگ هالتر ایستاده', sets: 4, reps: '12', rpe: '8', restSec: 60, load: '65kg', cue: 'بالا بردن مستقیم بدون چرخش شانه', setType: 'normal' },
        ],
      },
    ],
  },
]

const EMPTY_LOGS = []
const EMPTY_SUB = {}

export default function CoachTraineesView() {
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)
  const nav = useNavigate()

  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const isCoach = isCoachUser(user, S)

  // Ghost Mode state & listener
  const [ghostCoach, setGhostCoachState] = useState(() => getGhostCoach())
  const [availableCoaches, setAvailableCoaches] = useState(DEFAULT_COACHES)
  const [showCoachSwitchModal, setShowCoachSwitchModal] = useState(false)
  const [showProfileModal, setShowProfileModal] = useState(false)
  const [showChallengeModal, setShowChallengeModal] = useState(false)
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0)

  useEffect(() => {
    const handleGhost = () => setGhostCoachState(getGhostCoach())
    window.addEventListener('ghost-coach-change', handleGhost)
    return () => window.removeEventListener('ghost-coach-change', handleGhost)
  }, [])

  // Guard access: strictly for admin, actual coach user, or active ghost mode
  useEffect(() => {
    if (!user?.admin && !isCoach && !ghostCoach) {
      nav('/home', { replace: true })
    }
  }, [user, isCoach, ghostCoach, nav])

  // Fetch coach list for ghost switcher
  useEffect(() => {
    if (user?.admin || ghostCoach) {
      api('/api/admin/coaches')
        .then(res => {
          if (Array.isArray(res?.coaches) && res.coaches.length > 0) {
            setAvailableCoaches(res.coaches)
          }
        })
        .catch(() => {})
    }
  }, [user?.admin, ghostCoach])

  // Fetch pending student requests count
  const fetchPendingCount = () => {
    const coachId = ghostCoach?.id || user?.coachId || ''
    api(`/api/coach/requests?coachId=${encodeURIComponent(coachId)}`)
      .then(res => {
        if (Array.isArray(res?.requests)) {
          const count = res.requests.filter(r => r.status === 'pending').length
          setPendingRequestsCount(count)
        }
      })
      .catch(() => {})
  }

  useEffect(() => {
    fetchPendingCount()
  }, [ghostCoach, user])

  // Reload approved trainees from server
  const loadApprovedTrainees = () => {
    const coachId = ghostCoach?.id || user?.coachId || ''
    api(`/api/coach/my-trainees?coachId=${encodeURIComponent(coachId)}`)
      .then(res => {
        if (Array.isArray(res?.trainees) && res.trainees.length > 0) {
          setTraineesList(prev => {
            const map = new Map(prev.map(t => [t.id, t]))
            res.trainees.forEach(serverT => {
              const existing = map.get(serverT.id)
              map.set(serverT.id, {
                workoutDays: [],
                nutrition: { targetCalories: 2400, proteinGrams: 165, carbsGrams: 240, fatsGrams: 65, waterTargetLiters: 3 },
                billing: { subscriptionStatus: 'active', monthlyTuitionToman: 1400000, cycleEndDate: '۱۴۰۵/۰۲/۱۵', daysRemaining: 30, receipts: [] },
                notes: { injuries: 'ندارد', prohibitedExercises: 'ندارد', coachLogs: [] },
                ...existing,
                ...serverT,
              })
            })
            return Array.from(map.values())
          })
        }
      })
      .catch(() => {})
  }

  // Fetch real-time approved trainees from server & sync with coach roster
  useEffect(() => {
    loadApprovedTrainees()
  }, [ghostCoach, user])

  const handleTraineeApproved = () => {
    fetchPendingCount()
    loadApprovedTrainees()
  }

  const bodyweightLogs = S?.bodyweight || EMPTY_LOGS
  const measurementsLogs = S?.measurements || EMPTY_LOGS
  const subscriptionState = S?.subscription || EMPTY_SUB

  // Primary navigation tabs: 'dashboard' | 'trainee_dossier'
  const [activeMainTab, setActiveMainTab] = useState('dashboard')
  const [selectedTraineeId, setSelectedTraineeId] = useState(INITIAL_TRAINEES[0].id)
  const [dossierSubTab, setDossierSubTab] = useState('workout_builder')

  // Lists state
  const [traineesList, setTraineesList] = useState(INITIAL_TRAINEES)
  const [gymClasses, setGymClasses] = useState(() => {
    const storeClasses = useStore.getState().S?.trainer?.classes
    if (storeClasses && Array.isArray(storeClasses) && storeClasses.length > 0) {
      return storeClasses
    }
    useStore.getState().update(draft => {
      ensureTrainerState(draft)
      if (!draft.trainer.classes || draft.trainer.classes.length === 0) {
        draft.trainer.classes = INITIAL_CLASSES
      }
    })
    return INITIAL_CLASSES
  })

  // Filters & search
  const [searchQuery, setSearchQuery] = useState('')
  const [tierFilter, setTierFilter] = useState('all')
  const [churnRiskFilter, setChurnRiskFilter] = useState('all')
  const [traineeFilter, setTraineeFilter] = useState('all')

  // Builder active day
  const [activeDayIdx, setActiveDayIdx] = useState(0)

  // Photos comparator state
  const [selectedPoseAngle, setSelectedPoseAngle] = useState('front')
  const [compareBeforePhotoId, setCompareBeforePhotoId] = useState('ph_1')
  const [compareAfterPhotoId, setCompareAfterPhotoId] = useState('ph_2')
  const [compareSliderPct, setCompareSliderPct] = useState(50)

  // Modals state
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false)
  const [selectedClassForAttendance, setSelectedClassForAttendance] = useState(null)
  const [isIntakeModalOpen, setIsIntakeModalOpen] = useState(false)
  const [isExportModalOpen, setIsExportModalOpen] = useState(false)
  const [isRoutineBankModalOpen, setIsRoutineBankModalOpen] = useState(false)
  const [isFollowUpModalOpen, setIsFollowUpModalOpen] = useState(false)
  const [followUpTrainee, setFollowUpTrainee] = useState(null)
  const [followUpContext, setFollowUpContext] = useState('at_risk')
  const [intakeForm, setIntakeForm] = useState({
    name: '',
    age: '',
    phone: '',
    goal: '',
    tier: 'private',
    packageSessions: 12,
  })

  const selectedTrainee = traineesList.find(t => t.id === selectedTraineeId) || traineesList[0]

  // Filter trainees
  const filteredTrainees = traineesList.filter(t => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      const match =
        t.name.toLowerCase().includes(q) ||
        t.goal.toLowerCase().includes(q) ||
        t.phone.includes(q)
      if (!match) return false
    }
    if (tierFilter !== 'all' && t.membershipTier !== tierFilter) return false
    if (churnRiskFilter !== 'all' && t.churnRiskLevel !== churnRiskFilter) return false
    if (traineeFilter === 'needs_renewal' && t.planStatus !== 'needs_renewal') return false
    if (traineeFilter === 'active' && t.planStatus !== 'active') return false
    if (traineeFilter === 'expired' && t.planStatus !== 'expired') return false
    if (traineeFilter === 'pending_checkin' && !t.hasPendingCheckin) return false
    return true
  })

  // Handlers
  const handleOpenTraineeDossier = (traineeId, subTab = 'workout_builder') => {
    setSelectedTraineeId(traineeId)
    setDossierSubTab(subTab)
    setActiveMainTab('trainee_dossier')
  }

  const handlePunchTraineeSession = (traineeId, e) => {
    e?.stopPropagation()
    setTraineesList(prevList =>
      prevList.map(t => {
        if (t.id !== traineeId) return t
        const currentQuota = t.sessionQuota || {
          totalPackageSessions: 12,
          completedSessions: 0,
          remainingSessions: 12,
        }
        if (currentQuota.remainingSessions <= 0) {
          toast(`جلسات بسته تمرینی «${t.name}» به پایان رسیده و نیازمند تمدید است.`)
          return t
        }
        const updatedQuota = {
          ...currentQuota,
          completedSessions: currentQuota.completedSessions + 1,
          remainingSessions: Math.max(0, currentQuota.remainingSessions - 1),
          attendedInGymCount: (currentQuota.attendedInGymCount || 0) + 1,
        }
        toast(`۱ جلسه از سهمیه «${t.name}» کسر شد. (مانده: ${toPersianDigits(updatedQuota.remainingSessions)} جلسه)`)
        return { ...t, sessionQuota: updatedQuota, daysSinceLastSession: 0, churnRiskLevel: 'low' }
      })
    )
  }

  const handleOpenFollowUp = (trainee, context = 'at_risk') => {
    setFollowUpTrainee(trainee)
    setFollowUpContext(context)
    setIsFollowUpModalOpen(true)
  }

  const handleExtendTraineePlan = traineeId => {
    setTraineesList(prevList =>
      prevList.map(t => {
        if (t.id !== traineeId) return t
        const prevQuota = t.sessionQuota || { totalPackageSessions: 12, completedSessions: 0, remainingSessions: 0 }
        toast(`دوره ورزشی «${t.name}» به مدت ۴ هفته و ۱۲ جلسه تمدید شد.`)
        return {
          ...t,
          planStatus: 'active',
          planExpiryDays: (t.planExpiryDays || 0) + 28,
          churnRiskLevel: 'low',
          sessionQuota: {
            ...prevQuota,
            totalPackageSessions: prevQuota.totalPackageSessions + 12,
            remainingSessions: prevQuota.remainingSessions + 12,
          },
        }
      })
    )
  }

  const handleReEngageTrainee = (trainee, e) => {
    e?.stopPropagation()
    handleOpenFollowUp(trainee, 'at_risk')
  }

  // Gym Classes Management Handlers (connected to store & backend)
  const handleAddGymClass = newClass => {
    setGymClasses(prev => [newClass, ...prev])
    useStore.getState().update(draft => {
      ensureTrainerState(draft)
      addClass(draft, newClass)
    })
    toast(`کلاس «${newClass.title}» ایجاد و در سیستم ثبت شد.`)
  }

  const handleUpdateGymClass = (classId, patch) => {
    setGymClasses(prev =>
      prev.map(c => (c.id === classId ? { ...c, ...patch } : c))
    )
    useStore.getState().update(draft => {
      ensureTrainerState(draft)
      updateClass(draft, classId, patch)
    })
  }

  const handleDeleteGymClass = classId => {
    setGymClasses(prev => prev.filter(c => c.id !== classId))
    useStore.getState().update(draft => {
      ensureTrainerState(draft)
      deleteClass(draft, classId)
    })
    toast('کلاس با موفقیت حذف شد.')
  }

  const handleClassSessionComplete = classId => {
    setGymClasses(prev =>
      prev.map(c => {
        if (c.id !== classId) return c
        const nextDone = (c.completedSessions || 0) + 1
        toast(`جلسه کلاس «${c.title}» برگزار شد (${toPersianDigits(nextDone)} از ${toPersianDigits(c.totalPlannedSessions)}).`)
        return { ...c, completedSessions: nextDone }
      })
    )
    useStore.getState().update(draft => {
      ensureTrainerState(draft)
      const target = draft.trainer.classes.find(c => c.id === classId)
      if (target) {
        target.completedSessions = (target.completedSessions || 0) + 1
      }
    })
  }

  const handleSaveClassAttendance = (classId, attendanceMap) => {
    useStore.getState().update(draft => {
      ensureTrainerState(draft)
      saveAttendance(draft, classId, attendanceMap)
    })
    toast('حضور و غیاب جلسه با موفقیت در پایگاه داده ثبت شد.')
  }

  const handleSendPlan = () => {
    if (!selectedTrainee) return
    const days = selectedTrainee.workoutDays || []
    if (!days.length) {
      toast('ابتدا حداقل یک روز تمرینی برای شاگرد طراحی کنید.')
      return
    }

    // Weekday mapping for Iranian calendar (شنبه، یکشنبه، دوشنبه، سه‌شنبه، چهارشنبه، پنج‌شنبه):
    const defaultWeekDays = ['6', '0', '1', '2', '3', '4']

    useStore.getState().update(draft => {
      // 1. Build canonical OpenGym routines with routine.ex = [...]
      const routines = days.map((d, i) => {
        const routineId = `routine_coach_${selectedTrainee.id}_${i + 1}`
        return {
          id: routineId,
          name: d.title || `جلسه ${toPersianDigits(i + 1)}`,
          emoji: 'dumbbell',
          color: i % 2 === 0 ? 'var(--accent)' : 'var(--blue)',
          ex: (d.exercises || []).map(ex => {
            const catEx = EXIDX[ex.id]
            const exName = catEx ? exerciseNameFor(catEx) : (ex.name || 'حرکت ورزشی')
            const numSets = Number(ex.sets) || 3
            return {
              id: ex.id,
              name: exName,
              sets: numSets,
              reps: String(ex.reps || '10-12'),
              weight: ex.load ? Number(String(ex.load).replace(/[^\d.]/g, '')) || 0 : 0,
              load: ex.load || '',
              restSec: Number(ex.restSec) || 90,
              rpe: ex.rpe || '8',
              cue: ex.cue || '',
              setType: ex.setType || 'normal',
              supersetGroup: ex.supersetGroup || null,
              supersetOrder: ex.supersetOrder || null,
              interExerciseRestSec: Number(ex.interExerciseRestSec) || 0,
              interRoundRestSec: Number(ex.interRoundRestSec) || Number(ex.restSec) || 90,
            }
          }),
        }
      })

      draft.routines = routines

      // 2. Schedule routines into draft.week
      if (!draft.week) draft.week = {}
      draft.week = {}
      routines.forEach((r, idx) => {
        const wd = defaultWeekDays[idx % defaultWeekDays.length]
        draft.week[wd] = [r.id]
      })

      // 3. Set up rotation sequence
      draft.rotation = {
        id: `rot_${selectedTrainee.id}_${Date.now()}`,
        label: selectedTrainee.currentPlanName || `برنامه اختصاصی ${selectedTrainee.name}`,
        phase: selectedTrainee.periodizationPhase || 'hypertrophy',
        sequence: routines.map(r => r.id),
      }
      draft.scheduleMode = 'week'

      // 4. Synchronize nutrition goals
      if (selectedTrainee.nutrition) {
        draft.dietPlan = {
          calories: selectedTrainee.nutrition.targetCalories,
          protein: selectedTrainee.nutrition.proteinGrams,
          carbs: selectedTrainee.nutrition.carbsGrams,
          fat: selectedTrainee.nutrition.fatsGrams,
          waterLiters: selectedTrainee.nutrition.waterTargetLiters,
        }
        if (!draft.calories) draft.calories = {}
        draft.calories.goals = {
          calories: selectedTrainee.nutrition.targetCalories,
          protein: selectedTrainee.nutrition.proteinGrams,
          carbs: selectedTrainee.nutrition.carbsGrams,
          fat: selectedTrainee.nutrition.fatsGrams,
        }
      }
    })

    toast(`برنامه تمرینی «${selectedTrainee.name}» با موفقیت همگام‌سازی شد و در صفحه برنامه تمرینات کاربر فعال شد!`)
  }

  const handleUpdateNutrition = (nutrition, dietPlan) => {
    const supplementList = nutrition.supplements || dietPlan?.supplements || []
    const supplementNamesOrIds = supplementList.map(s => s.id || s.name)

    setTraineesList(prevList =>
      prevList.map(t => {
        if (t.id !== selectedTrainee.id) return t
        const updatedProfile = {
          ...(t.profile || {}),
          supplements: supplementNamesOrIds,
          prescribedSupplements: supplementList,
          _ts: Date.now(),
        }
        return {
          ...t,
          nutrition: {
            ...nutrition,
            supplements: supplementList,
            prescribedSupplements: supplementList,
          },
          dietPlan: {
            ...dietPlan,
            supplements: supplementList,
          },
          profile: updatedProfile,
        }
      })
    )
    useStore.getState().update(draft => {
      const coachLabel = selectedTrainee?.coachName || 'مربی رسمی بیو پاد'
      if (dietPlan) {
        draft.dietPlan = {
          ...dietPlan,
          supplements: supplementList,
          isCoachPrescribed: true,
          coachName: coachLabel,
          coachId: selectedTrainee?.coachId || '',
          prescribedAt: dietPlan.prescribedAt || new Date().toISOString(),
        }
      }
      if (!draft.calories) draft.calories = {}
      draft.calories.goals = {
        calories: nutrition.targetCalories,
        protein: nutrition.proteinGrams,
        carbs: nutrition.carbsGrams,
        fat: nutrition.fatsGrams,
        isCoachLocked: true,
        coachName: coachLabel,
      }
      if (!draft.nutrition) draft.nutrition = { targets: {}, presets: [], logs: {} }
      draft.nutrition.targets = {
        calories: nutrition.targetCalories,
        protein: nutrition.proteinGrams,
        carbs: nutrition.carbsGrams,
        fat: nutrition.fatsGrams,
        water: nutrition.waterTargetLiters,
        isCoachLocked: true,
        coachName: coachLabel,
      }
      // Direct synchronization to prescribed supplements and presets
      draft.nutrition.prescribedSupplements = supplementList
      draft.nutrition.supplements = supplementList
      draft.nutrition.presets = supplementList.map(s => ({
        id: s.name,
        name: s.name,
        amount: s.dosage,
        note: s.timing,
        method: s.method,
      }))

      // Direct synchronization to user profile
      if (!draft.profile) draft.profile = {}
      draft.profile.supplements = supplementNamesOrIds
      draft.profile.prescribedSupplements = supplementList
      draft.profile._ts = Date.now()
    })

    if (dietPlan) {
      const targetUid = selectedTrainee?.userId || selectedTrainee?.id
      const payloadPlan = {
        ...dietPlan,
        supplements: supplementList,
      }
      saveDietPlan(payloadPlan, targetUid).catch(err => {
        console.warn('saveDietPlan error:', err)
      })
    }

    toast(`رژیم غذایی و مکمل‌های «${selectedTrainee.name}» با موفقیت همگام‌سازی شد و در پروفایل و صفحه مکمل‌ها ثبت گردید!`)
  }

  const handleSendDietPlan = async (nutrition, dietPlan) => {
    if (!selectedTrainee) return
    handleUpdateNutrition(nutrition, dietPlan)
    toast(`رژیم غذایی اختصاصی با موفقیت به پروفایل «${selectedTrainee.name}» ارسال شد و برای شاگرد فعال گردید!`)
  }

  const handleLogWeighIn = ({ w, note }) => {
    useStore.getState().update(draft => {
      if (!Array.isArray(draft.bodyweight)) draft.bodyweight = []
      draft.bodyweight.unshift({ d: todayISO(), w, note })
    })
    toast(`توزین جدید (${toPersianDigits(w)} کیلوگرم) با موفقیت در پرونده شاگرد ثبت شد.`)
  }

  const handleLogMeasurement = measurements => {
    useStore.getState().update(draft => {
      if (!Array.isArray(draft.measurements)) draft.measurements = []
      draft.measurements.unshift({ d: todayISO(), ...measurements })
    })
    toast('سایزهای جدید دور عضلات در پروفایل آنتروپومتریک شاگرد ثبت شد.')
  }

  const handleRenewSubscription = () => {
    setTraineesList(prevList =>
      prevList.map(t => {
        if (t.id !== selectedTrainee.id) return t
        const billing = t.billing || {}
        return {
          ...t,
          billing: {
            ...billing,
            subscriptionStatus: 'active',
            daysRemaining: 30,
            cycleEndDate: '۱۴۰۵/۰۲/۲۵',
          },
        }
      })
    )
    useStore.getState().update(draft => {
      if (!draft.subscription) draft.subscription = {}
      draft.subscription.active = true
      draft.subscription.tier = 'premium'
      draft.subscription.expiresAt = Date.now() + 30 * 86400000
    })
    toast(`اشتراک دوره و پکیج «${selectedTrainee.name}» به مدت ۳۰ روز تمدید شد.`)
  }

  const handleIssueInvoice = invoice => {
    setTraineesList(prevList =>
      prevList.map(t => {
        if (t.id !== selectedTrainee.id) return t
        const billing = t.billing || {}
        const receipts = [invoice, ...(billing.receipts || [])]
        return {
          ...t,
          billing: { ...billing, receipts },
        }
      })
    )
    toast(`رسید واریز «${invoice.receiptId}» با موفقیت صادر و تایید شد.`)
  }

  const handleUpdateMedicalNotes = ({ injuries, prohibitedExercises, medicalNotes }) => {
    setTraineesList(prevList =>
      prevList.map(t => {
        if (t.id !== selectedTrainee.id) return t
        return {
          ...t,
          notes: {
            ...(t.notes || {}),
            injuries,
            prohibitedExercises,
            medicalNotes,
          },
        }
      })
    )
    useStore.getState().update(draft => {
      if (!draft.profile) draft.profile = {}
      draft.profile.injuries = injuries
      draft.profile.medicalNotes = medicalNotes
      draft.profile.caveats = prohibitedExercises
    })
    toast('ملاحظات پزشکی و پرهیزهای حرکتی در پرونده سلامت ذخیره شد.')
  }

  const handleAddCoachNote = noteObj => {
    setTraineesList(prevList =>
      prevList.map(t => {
        if (t.id !== selectedTrainee.id) return t
        const notes = t.notes || {}
        const coachLogs = [noteObj, ...(notes.coachLogs || [])]
        return {
          ...t,
          notes: { ...notes, coachLogs },
        }
      })
    )
    useStore.getState().update(draft => {
      if (!draft.dayNotes) draft.dayNotes = {}
      draft.dayNotes[todayISO()] = { tag: 'coach', text: noteObj.text, _ts: Date.now() }
    })
    toast('یادداشت مربی در سوابق شاگرد ذخیره شد.')
  }

  const handleDeleteCoachNote = noteIdx => {
    setTraineesList(prevList =>
      prevList.map(t => {
        if (t.id !== selectedTrainee.id) return t
        const notes = t.notes || {}
        const coachLogs = (notes.coachLogs || []).filter((_, idx) => idx !== noteIdx)
        return {
          ...t,
          notes: { ...notes, coachLogs },
        }
      })
    )
    toast('یادداشت مربی حذف شد.')
  }

  const handleOpenAddExercise = () => {
    exercisePicker(pickedEx => {
      if (!pickedEx) return
      const exId = pickedEx.id
      const exName = exerciseNameFor(pickedEx) || pickedEx.n || pickedEx.name || 'حرکت ورزشی'

      setTraineesList(prevList =>
        prevList.map(t => {
          if (t.id !== selectedTrainee.id) return t
          const days = [...(t.workoutDays || [])]
          if (!days[activeDayIdx]) return t
          const exercises = [...(days[activeDayIdx].exercises || [])]
          exercises.push({
            id: exId,
            name: exName,
            sets: 3,
            reps: '10-12',
            rpe: '8',
            restSec: 90,
            load: '',
            cue: '',
            setType: 'normal',
          })
          days[activeDayIdx] = { ...days[activeDayIdx], exercises }
          return { ...t, workoutDays: days }
        })
      )
      toast(`حرکت «${exName}» از کاتالوگ به جلسه اضافه شد.`)
    }, { title: 'انتخاب حرکت از کاتالوگ بیوپاد' })
  }

  const handleOpenTemplateModal = () => {
    setIsRoutineBankModalOpen(true)
  }

  const handleSelectStarterTemplate = tpl => {
    setTraineesList(prevList =>
      prevList.map(t => {
        if (t.id !== selectedTrainee.id) return t
        return {
          ...t,
          split: tpl.title.split('(')[0].trim(),
          workoutDays: structuredClone(tpl.days),
        }
      })
    )
    setActiveDayIdx(0)
    toast(`الگوی «${tpl.title}» روی برنامه شاگرد اعمال شد.`)
  }

  const handleSelectRoutineBankPlan = item => {
    const importedDays = (item.plan?.routines || []).map((r, rIdx) => ({
      dayId: `day_${Date.now()}_${rIdx}`,
      title: r.name || `جلسه ${toPersianDigits(rIdx + 1)}`,
      targetMuscles: r.name || 'عضلات هدف',
      exercises: (r.ex || []).map(exTuple => {
        const exId = Array.isArray(exTuple) ? exTuple[0] : exTuple.id
        const sets = Array.isArray(exTuple) ? exTuple[1] : exTuple.sets
        const reps = Array.isArray(exTuple) ? exTuple[2] : exTuple.reps
        const load = Array.isArray(exTuple) ? exTuple[3] : exTuple.load
        const catEx = EXIDX[exId]
        const exName = catEx ? exerciseNameFor(catEx) : (typeof exId === 'string' ? exId : 'حرکت ورزشی')
        return {
          id: String(exId),
          name: exName,
          sets: Number(sets) || 3,
          reps: String(reps || '10-12'),
          rpe: '8',
          restSec: 75,
          load: load ? `${load}kg` : '',
          setType: 'normal',
          cue: catEx?.instructions?.[0] || 'فرم استاندارد و تمرکز بر دامنه کامل حرکتی',
        }
      }),
    }))

    setTraineesList(prevList =>
      prevList.map(t => {
        if (t.id !== selectedTrainee.id) return t
        return {
          ...t,
          split: item.planTitleFa,
          currentPlanName: item.planTitleFa,
          workoutDays: importedDays,
        }
      })
    )
    setActiveDayIdx(0)
    toast(`برنامه «${item.planTitleFa}» از بانک روتین‌ها با موفقیت درون‌ریزی شد!`)
  }

  const handleUpdateExerciseField = (exId, field, val) => {
    setTraineesList(prevList =>
      prevList.map(t => {
        if (t.id !== selectedTrainee.id) return t
        const days = [...(t.workoutDays || [])]
        if (!days[activeDayIdx]) return t
        const exercises = days[activeDayIdx].exercises.map(e =>
          e.id === exId ? { ...e, [field]: val } : e
        )
        days[activeDayIdx] = { ...days[activeDayIdx], exercises }
        return { ...t, workoutDays: days }
      })
    )
  }

  const handleRemoveExercise = exId => {
    setTraineesList(prevList =>
      prevList.map(t => {
        if (t.id !== selectedTrainee.id) return t
        const days = [...(t.workoutDays || [])]
        if (!days[activeDayIdx]) return t
        const exercises = days[activeDayIdx].exercises.filter(e => e.id !== exId)
        days[activeDayIdx] = { ...days[activeDayIdx], exercises }
        return { ...t, workoutDays: days }
      })
    )
    toast('حرکت حذف شد.')
  }

  const handleAddWorkoutDay = () => {
    setTraineesList(prevList =>
      prevList.map(t => {
        if (t.id !== selectedTrainee.id) return t
        const days = [...(t.workoutDays || [])]
        const newDayIdx = days.length + 1
        days.push({
          dayId: `d_${Date.now()}`,
          title: `روز ${toPersianDigits(newDayIdx)}: جلسه تکمیلی`,
          targetMuscles: 'تمرین کل بدن / مهارتی',
          exercises: [],
        })
        return { ...t, workoutDays: days }
      })
    )
    setActiveDayIdx((selectedTrainee.workoutDays || []).length)
    toast('روز تمرینی جدید افزوده شد.')
  }

  const handleRemoveWorkoutDay = dayIdx => {
    setTraineesList(prevList =>
      prevList.map(t => {
        if (t.id !== selectedTrainee.id) return t
        const days = (t.workoutDays || []).filter((_, idx) => idx !== dayIdx)
        return { ...t, workoutDays: days }
      })
    )
    setActiveDayIdx(0)
    toast('جلسه تمرینی حذف شد.')
  }

  const handleApplyWorkoutPlanToTrainee = (traineeId, workoutDays, splitTitle) => {
    setTraineesList(prevList =>
      prevList.map(t => {
        if (t.id !== traineeId) return t
        return {
          ...t,
          split: splitTitle || t.split,
          workoutDays: structuredClone(workoutDays),
        }
      })
    )
  }

  const handleApplyDietPlanToTrainee = (traineeId, dietData) => {
    setTraineesList(prevList =>
      prevList.map(t => {
        if (t.id !== traineeId) return t
        return {
          ...t,
          nutrition: {
            ...t.nutrition,
            targetCalories: dietData.targetCalories || t.nutrition.targetCalories,
            proteinGrams: dietData.proteinGrams || t.nutrition.proteinGrams,
            carbsGrams: dietData.carbsGrams || t.nutrition.carbsGrams,
            fatsGrams: dietData.fatsGrams || t.nutrition.fatsGrams,
            planTitle: dietData.title || t.nutrition.planTitle,
          },
        }
      })
    )
  }

  const handleApplySupplementsToTrainee = (traineeId, supplements) => {
    setTraineesList(prevList =>
      prevList.map(t => {
        if (t.id !== traineeId) return t
        const normalizedSupplements = (supplements || []).map((s, idx) => ({
          id: s.id || `sup_${Date.now()}_${idx}`,
          name: s.name,
          dosage: s.dosage || '۱ واحد',
          timing: s.timing || 'همراه با وعده',
          method: s.method || 'همراه با آب',
          scheduleDays: 'everyday',
          notes: s.notes || '',
        }))
        return {
          ...t,
          nutrition: {
            ...t.nutrition,
            supplements: normalizedSupplements,
          },
        }
      })
    )
  }

  const handleSaveComprehensiveGoals = (roadmap) => {
    if (!selectedTrainee) return
    const coachLabel = ghostCoach?.name || user?.name || 'مربی رسمی بیوپاد'

    // 1. Update Coach Local Trainees List
    setTraineesList(prev =>
      prev.map(t => {
        if (t.id !== selectedTrainee.id) return t
        return {
          ...t,
          goalTargetWeight: roadmap.targetWeight,
          weeklyRate: roadmap.weeklyRate,
          targetBfp: roadmap.targetBfp,
          goalType: roadmap.goalType,
          goals: {
            ...roadmap,
            coachName: coachLabel,
            assignedAt: new Date().toISOString(),
          },
          nutrition: {
            ...t.nutrition,
            ...(roadmap.nutrition || {}),
          },
          workoutGoals: roadmap.workout,
          lifestyleGoals: roadmap.lifestyle,
        }
      })
    )

    // 2. Direct Sync into Global App Store for Trainee Active Session
    useStore.getState().update(draft => {
      // Sync North Star Body & Goals Model
      if (!draft.goals) draft.goals = {}
      draft.goals = {
        ...draft.goals,
        type: roadmap.goalType || draft.goals.type || 'fat_loss',
        targetWeightKg: roadmap.targetWeight,
        weeklyPaceKg: roadmap.weeklyRate,
        targetDate: roadmap.estimatedWeeks
          ? new Date(Date.now() + roadmap.estimatedWeeks * 7 * 86400000).toISOString()
          : draft.goals.targetDate,
        habits: {
          ...(draft.goals.habits || {}),
          workoutDaysPerWeek: roadmap.workout?.workoutDaysPerWeek || 4,
          dailyCalories: roadmap.nutrition?.targetCalories,
          dailyProteinG: roadmap.nutrition?.proteinGrams,
          dailyWaterMl: Math.round((roadmap.nutrition?.waterTargetLiters || 3) * 1000),
          dailySleepHours: roadmap.lifestyle?.dailySleepHours || 8,
          dailySteps: roadmap.lifestyle?.dailySteps || 10000,
        },
        measurements: {
          ...(draft.goals.measurements || {}),
          targetBfp: roadmap.targetBfp,
        },
        performance: {
          ...(draft.goals.performance || {}),
          target1RM: {
            bench_press: { labelFa: 'پرس سینه هالتر', targetKg: roadmap.workout?.target1RM?.benchPress },
            squat: { labelFa: 'اسکوات پا', targetKg: roadmap.workout?.target1RM?.squat },
            deadlift: { labelFa: 'ددلیفت رومانیایی/کلاسیک', targetKg: roadmap.workout?.target1RM?.deadlift },
          },
        },
        coachPrescription: {
          coachName: coachLabel,
          coachNotes: roadmap.coachNotes,
          assignedAt: new Date().toISOString(),
        },
        _ts: Date.now(),
      }

      // Sync Profile Biometric Targets
      if (!draft.profile) draft.profile = {}
      draft.profile.targetWeight = roadmap.targetWeight
      draft.profile.targetWeightKg = roadmap.targetWeight
      draft.profile.targetBodyFat = roadmap.targetBfp
      draft.targetW = roadmap.targetWeight

      // Generate progressive checkpoints for Weight Roadmap Card
      const currentBw = draft.profile?.weight || draft.profile?.weightKg || selectedTrainee.weightKg || 78
      if (roadmap.targetWeight) {
        draft.goals.milestones = generateMilestones(currentBw, roadmap.targetWeight, roadmap.goalType || 'fat_loss')
      }

      if (roadmap.nutrition?.waterTargetLiters) {
        draft.profile.dailyWaterMl = Math.round(roadmap.nutrition.waterTargetLiters * 1000)
      }

      // Sync Nutrition & Calorie Counter Active Prescriptions
      if (roadmap.nutrition) {
        if (!draft.calories) draft.calories = {}
        draft.calories.goals = {
          calories: roadmap.nutrition.targetCalories,
          protein: roadmap.nutrition.proteinGrams,
          carbs: roadmap.nutrition.carbsGrams,
          fat: roadmap.nutrition.fatsGrams,
          waterLiters: roadmap.nutrition.waterTargetLiters,
        }
        draft.nutrition = {
          ...(draft.nutrition || {}),
          targetCalories: roadmap.nutrition.targetCalories,
          proteinGrams: roadmap.nutrition.proteinGrams,
          carbsGrams: roadmap.nutrition.carbsGrams,
          fatsGrams: roadmap.nutrition.fatsGrams,
          waterTargetLiters: roadmap.nutrition.waterTargetLiters,
        }
      }
    })

    toast(`اهداف جامع شاگرد «${selectedTrainee.name}» در تمام ابعاد (وزن، کالری، تمرین، خواب) ثبت و با پروفایل او همگام‌سازی شد!`)
  }

  if (!user?.admin && !isCoach && !ghostCoach) return null

  return (
    <div className="w-full max-w-6xl mx-auto px-2.5 py-3 sm:p-6 pb-24 space-y-3.5 sm:space-y-5 text-start font-sans select-text">
      {/* Ghost Impersonation Banner (Visible when admin is viewing as a coach) */}
      {ghostCoach && (
        <div className="p-3 sm:p-4 rounded-2xl bg-gradient-to-r from-purple-900/95 via-indigo-950/95 to-slate-900/95 text-white border border-purple-500/40 shadow-xl flex items-center justify-between gap-3 flex-wrap animate-[fadeIn_0.15s_ease-out]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-purple-500/25 text-purple-300 flex items-center justify-center text-lg font-black shrink-0 border border-purple-400/30">
              👁
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-purple-500/30 text-purple-200 border border-purple-400/40">
                  حالت گوست فعال (Ghost Mode)
                </span>
                <span className="text-sm font-black truncate">
                  در حال مشاهده پنل: استاد {ghostCoach.name}
                </span>
              </div>
              <p className="text-[11px] text-purple-200/80 m-0 mt-0.5 truncate">
                تخصص: {ghostCoach.specialty || 'بدنسازی و فیتنس'} · شناسه: {ghostCoach.id} · دسترسی مربیگری
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {/* Quick Switch Coach Modal Trigger */}
            <button
              type="button"
              onClick={() => setShowCoachSwitchModal(true)}
              className="px-3 py-1.5 rounded-xl bg-purple-500/30 hover:bg-purple-500/50 active:scale-95 text-purple-100 font-bold text-xs border border-purple-400/30 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Icon name="arrowLeftRight" size={13} />
              <span>تغییر مربی</span>
            </button>

            {/* Exit Ghost Mode */}
            <button
              type="button"
              onClick={() => {
                clearGhostCoach()
                toast('از حالت گوست خارج شدید.')
                nav('/admin?tab=coaches')
              }}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-white font-bold text-xs border border-white/20 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Icon name="xmark" size={12} />
              <span>خروج و بازگشت به ادمین</span>
            </button>
          </div>
        </div>
      )}

      {/* Admin Quick Ghost Mode Trigger (If admin entered without picking a coach) */}
      {(user?.admin && !ghostCoach) && (
        <div className="p-2.5 px-3.5 rounded-2xl bg-purple-500/[0.08] dark:bg-purple-950/20 border border-purple-500/20 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-purple-700 dark:text-purple-300 font-bold min-w-0 truncate">
            <span>👁</span>
            <span className="truncate">پنل مربیان در نمای عمومی ادمین · مشاهده پنل مربیان در حالت گوست:</span>
          </div>
          <button
            type="button"
            onClick={() => setShowCoachSwitchModal(true)}
            className="px-2.5 py-1 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-[11px] shrink-0 border-0 cursor-pointer"
          >
            انتخاب مربی گوست
          </button>
        </div>
      )}

      {/* Top Header Card */}
      <div className="p-3.5 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-[var(--surface)] to-transparent border border-amber-500/20 shadow-xs flex items-center justify-between flex-wrap gap-3 sm:gap-4">
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-md flex items-center justify-center font-black shrink-0">
            <Icon name="dumbbell" size={20} className="sm:scale-120" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <h1 className="text-sm sm:text-xl font-black text-[var(--label)] m-0 truncate">
                {ghostCoach ? `پنل مربیگری: ${ghostCoach.name}` : 'پنل مدیریت مربی و باشگاه ورزشی'}
              </h1>
              {ghostCoach && (
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-600 dark:text-purple-300 border border-purple-500/30">
                  گوست
                </span>
              )}
            </div>
            <p className="text-[11px] sm:text-xs text-[var(--label-3)] m-0 mt-0.5 sm:mt-1 truncate">
              {ghostCoach
                ? `مشاهده به عنوان ${ghostCoach.name} · ${ghostCoach.specialty || 'مربی رسمی بیوپاد'}`
                : 'مدیریت هوشمند شاگردان VIP، سانس‌های کلاسی و تدوین برنامه‌های ورزشی و تغذیه'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowChallengeModal(true)}
            className="p-1.5 sm:p-2 px-3 rounded-xl bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/25 border border-indigo-500/30 cursor-pointer transition-colors flex items-center gap-1.5 text-xs font-bold"
            title="تعریف چالش جدید برای شاگردان"
          >
            <span>🏆</span>
            <span className="hidden sm:inline">تعریف چالش شاگردان</span>
          </button>

          <button
            type="button"
            onClick={() => setShowProfileModal(true)}
            className="p-1.5 sm:p-2 rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] border border-[var(--sep)] cursor-pointer transition-colors flex items-center gap-1.5 text-xs font-bold"
            title="تنظیمات پروفایل و پکیج‌های مربی"
          >
            <Icon name="gear" size={15} />
            <span className="hidden sm:inline">تنظیمات مربیگری</span>
          </button>

          <button
            type="button"
            onClick={() => nav(-1)}
            className="p-1.5 sm:p-2 rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] border border-[var(--sep)] cursor-pointer transition-colors"
            title="بازگشت"
          >
            <Icon name="arrowLeft" size={16} />
          </button>
        </div>
      </div>

      {/* Main Mode Navigation Tabs (Pill Segmented Control with Prominent Spacing & Visual Hierarchy) */}
      <div className="p-1 sm:p-2 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setActiveMainTab('dashboard')}
            className={`py-2 sm:py-2.5 px-2 sm:px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 ${
              activeMainTab === 'dashboard'
                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md font-black'
                : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5 font-bold border border-transparent'
            }`}
          >
            <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-lg flex items-center justify-center shrink-0 ${activeMainTab === 'dashboard' ? 'bg-white/20 text-white' : 'text-amber-500 bg-amber-500/10'}`}>
              <Icon name="dumbbell" size={13} />
            </div>
            <span className="text-xs sm:text-sm whitespace-nowrap">
              داشبورد و کلاس‌ها
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMainTab('requests')}
            className={`py-2 sm:py-2.5 px-2 sm:px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 ${
              activeMainTab === 'requests'
                ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-md font-black'
                : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5 font-bold border border-transparent'
            }`}
          >
            <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-lg flex items-center justify-center shrink-0 ${activeMainTab === 'requests' ? 'bg-white/20 text-white' : 'text-emerald-500 bg-emerald-500/10'}`}>
              <Icon name="bell" size={13} />
            </div>
            <span className="text-xs sm:text-sm whitespace-nowrap">
              درخواست‌ها
            </span>
            {pendingRequestsCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px] font-black animate-pulse">
                {toPersianDigits(pendingRequestsCount)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveMainTab('trainee_dossier')}
            className={`py-2 sm:py-2.5 px-2 sm:px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 ${
              activeMainTab === 'trainee_dossier'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md font-black'
                : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5 font-bold border border-transparent'
            }`}
          >
            <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-lg flex items-center justify-center shrink-0 ${activeMainTab === 'trainee_dossier' ? 'bg-white/20 text-white' : 'text-purple-500 bg-purple-500/10'}`}>
              <Icon name="fileText" size={13} />
            </div>
            <span className="text-xs sm:text-sm whitespace-nowrap">
              پرونده شاگرد
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMainTab('program_bank')}
            className={`py-2 sm:py-2.5 px-2 sm:px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 ${
              activeMainTab === 'program_bank'
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md font-black'
                : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5 font-bold border border-transparent'
            }`}
          >
            <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-lg flex items-center justify-center shrink-0 ${activeMainTab === 'program_bank' ? 'bg-white/20 text-white' : 'text-indigo-500 bg-indigo-500/10'}`}>
              <Icon name="bookmark" size={13} />
            </div>
            <span className="text-xs sm:text-sm whitespace-nowrap">
              بانک برنامه‌ها
            </span>
          </button>
        </div>
      </div>

      {/* VIEW: Coach Student Requests Section */}
      {activeMainTab === 'requests' && (
        <CoachStudentRequestsSection
          coachId={ghostCoach?.id || user?.coachId || ''}
          coachName={ghostCoach?.name || user?.name || 'مربی بیوپاد'}
          onTraineeApproved={() => {
            loadApprovedTrainees()
            fetchPendingCount()
          }}
          toast={toast}
        />
      )}

      {/* VIEW 1: Integrated Dashboard (KPI Hub + Gym Classes + Trainees Directory) */}
      {activeMainTab === 'dashboard' && (
        <div className="space-y-6">
          {/* KPI Stats Ribbon */}
          <CoachKpiRibbon />

          {/* Rapid Action Center & Anti-Churn Telemetry */}
          <CoachActionCenterCard
            trainees={traineesList}
            onOpenDossier={handleOpenTraineeDossier}
            onOpenFollowUp={handleOpenFollowUp}
            onExtendPlan={handleExtendTraineePlan}
          />

          {/* Gym Classes Section */}
          <GymClassesSection
            gymClasses={gymClasses}
            traineesList={traineesList}
            onAddClass={handleAddGymClass}
            onUpdateClass={handleUpdateGymClass}
            onDeleteClass={handleDeleteGymClass}
            onClassSessionComplete={handleClassSessionComplete}
            onSaveAttendance={handleSaveClassAttendance}
          />

          {/* Trainees Directory Section */}
          <TraineesDirectorySection
            filteredTrainees={filteredTrainees}
            traineesCount={filteredTrainees.length}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            tierFilter={tierFilter}
            setTierFilter={setTierFilter}
            churnRiskFilter={churnRiskFilter}
            setChurnRiskFilter={setChurnRiskFilter}
            traineeFilter={traineeFilter}
            setTraineeFilter={setTraineeFilter}
            onOpenIntakeModal={() => setIsIntakeModalOpen(true)}
            onReEngageTrainee={handleReEngageTrainee}
            onPunchTraineeSession={handlePunchTraineeSession}
            onOpenTraineeDossier={handleOpenTraineeDossier}
            onOpenFollowUp={handleOpenFollowUp}
          />
        </div>
      )}

      {/* VIEW 2: Trainee Dossier with Sub-features */}
      {activeMainTab === 'trainee_dossier' && (
        <div className="space-y-3.5 sm:space-y-4">
          {/* Dossier Header and Trainee Picker */}
          <div className="p-3 sm:p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white text-xs font-black flex items-center justify-center shrink-0 shadow-2xs">
                {selectedTrainee?.initials || 'ش'}
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 flex-1 sm:flex-initial min-w-0">
                <span className="text-[11px] sm:text-xs font-bold text-[var(--label-3)] shrink-0">شاگرد فعال:</span>
                <div className="relative flex-1 sm:flex-initial min-w-0">
                  <select
                    value={selectedTraineeId}
                    onChange={e => setSelectedTraineeId(e.target.value)}
                    className="w-full sm:w-auto appearance-none ps-2.5 pe-7 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[11px] sm:text-xs font-black text-[var(--label)] cursor-pointer focus:outline-none focus:border-amber-500 transition-colors truncate"
                  >
                    {traineesList.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.membershipTier === 'private' ? 'VIP' : 'نیمه‌خصوصی'})
                      </option>
                    ))}
                  </select>
                  <Icon name="chevronDown" size={13} className="absolute end-2 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--label-3)]" />
                </div>
              </div>
              <span className={`shrink-0 text-[9.5px] sm:text-[10px] font-black px-2 py-0.5 rounded-full border ${selectedTrainee?.membershipTier === 'private' ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30' : 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30'}`}>
                {selectedTrainee?.membershipTier === 'private' ? 'خصوصی VIP' : 'نیمه‌خصوصی'}
              </span>
            </div>

            <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end pt-1.5 sm:pt-0 border-t sm:border-t-0 border-[var(--sep)]">
              <button
                type="button"
                onClick={() => setIsExportModalOpen(true)}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/25 hover:bg-orange-500/20 cursor-pointer transition-colors"
                title="خروجی رسمی و PDF"
              >
                <Icon name="file" size={13} />
                <span>خروجی PDF</span>
              </button>

              <button
                type="button"
                onClick={() => handlePunchTraineeSession(selectedTrainee.id)}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-black bg-amber-600 hover:bg-amber-500 text-white shadow-xs cursor-pointer transition-colors"
                title="پانچ حضور جلسه امروز"
              >
                <Icon name="check" size={13} />
                <span>پانچ حضور<span className="hidden sm:inline"> جلسه امروز</span></span>
              </button>
            </div>
          </div>

          {/* Session Quota Banner */}
          <CoachSessionQuotaBanner
            selectedTrainee={selectedTrainee}
            onPunchSession={() => handlePunchTraineeSession(selectedTrainee.id)}
            onRenewPackage={() => toast(`فرم تمدید پکیج برای «${selectedTrainee.name}» باز شد.`)}
          />

          {/* BioPad Telemetry Banner */}
          <CoachBioPadBanner
            selectedTrainee={selectedTrainee}
            onTriggerDeload={() => toast(`هفته دی‌لود با کاهش ۵۰ درصدی حجم برای «${selectedTrainee.name}» تجویز شد.`)}
          />

          {/* Dossier Sub-tabs (Elevated Segmented Bar with Visual Indicator) */}
          <div className="p-2 sm:p-2.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm space-y-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] sm:text-xs font-bold text-[var(--label-3)]">
                بخش‌های پرونده ورزشی شاگرد (برای جابجایی افقی بکشید):
              </span>
          
            </div>

            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs font-bold overflow-x-auto scrollbar-none snap-x">
              {[
                { id: 'workout_builder', label: 'برنامه تمرینی', fullLabel: 'طراحی برنامه تمرینی', icon: 'dumbbell' },
                { id: 'body_analysis', label: 'آنالیز فیزیولوژی', fullLabel: 'آنالیز جامع فیزیولوژی و بادی‌کامپوزیشن', icon: 'scale' },
                { id: 'milestone_roadmap', label: 'نقشه راه هدف', fullLabel: 'نقشه راه و مایل‌استون‌های شاگرد', icon: 'flag' },
                { id: 'muscle_analytics', label: 'آنالیز عضلانی', fullLabel: 'آنالیز و ریپورت عضلانی', icon: 'activity' },
                { id: 'vision_analytics', label: 'بینایی و تکنیک', fullLabel: 'آنالیز بیومکانیک و خطاهای تکنیکی دوربین', icon: 'camera' },
                { id: 'nutrition_rx', label: 'رژیم و مکمل', fullLabel: 'رژیم و مکمل‌ها', icon: 'apple' },
                { id: 'feedback_chat', label: 'یادداشت شاگرد', fullLabel: 'یادداشت‌ها و توصیه‌های مربی به شاگرد', icon: 'chat' },
                { id: 'gym_membership', label: 'کارت باشگاه', fullLabel: 'کارت باشگاه و کلاس‌ها', icon: 'trophy' },
                { id: 'body_progress', label: 'عکس پیشرفت', fullLabel: 'عکس‌های پیشرفت بدنی', icon: 'camera' },
                { id: 'weekly_checkins', label: 'چک‌این هفتگی', fullLabel: 'ارزیابی هفتگی هوشمند (Weekly Check-in)', icon: 'clipboard' },
                { id: 'billing_hub', label: 'شهریه و مالی', fullLabel: 'شهریه و وضعیت مالی', icon: 'creditCard' },
                { id: 'notes_logs', label: 'پرونده پزشکی', fullLabel: 'پرونده پزشکی و یادداشت‌ها', icon: 'fileText' },
              ].map(tab => {
                const isActive = dossierSubTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setDossierSubTab(tab.id)}
                    className={`shrink-0 snap-start py-2 px-3 sm:px-3.5 rounded-lg sm:rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5 text-xs ${
                      isActive
                        ? 'bg-[var(--surface)] text-[var(--label)] shadow-xs font-black border border-[var(--sep)] ring-2 ring-amber-500/30'
                        : 'text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface)]/50'
                    }`}
                    title={tab.fullLabel}
                  >
                    <Icon name={tab.icon} size={14} className={isActive ? 'text-amber-500' : 'text-[var(--label-3)]'} />
                    <span>{tab.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Sub-tab Content Feature Switcher */}
          {dossierSubTab === 'workout_builder' && (
            <WorkoutBuilderSection
              selectedTrainee={selectedTrainee}
              activeDayIdx={activeDayIdx}
              setActiveDayIdx={setActiveDayIdx}
              onOpenTemplateModal={handleOpenTemplateModal}
              onSaveTemplate={() => toast('برنامه جاری به عنوان الگوی آماده مربی ذخیره شد.')}
              onSendPlan={handleSendPlan}
              onAddWorkoutDay={handleAddWorkoutDay}
              onRemoveWorkoutDay={handleRemoveWorkoutDay}
              onOpenAddExerciseModal={handleOpenAddExercise}
              onUpdateExerciseField={handleUpdateExerciseField}
              onRemoveExercise={handleRemoveExercise}
            />
          )}

          {dossierSubTab === 'body_analysis' && (
            <TraineePhysiologySection
              selectedTrainee={selectedTrainee}
              onLogMeasurement={handleLogMeasurement}
              onLogWeighIn={handleLogWeighIn}
            />
          )}

          {dossierSubTab === 'milestone_roadmap' && (
            <TraineeMilestoneRoadmapSection
              selectedTrainee={selectedTrainee}
              onSaveRoadmap={handleSaveComprehensiveGoals}
            />
          )}

          {dossierSubTab === 'muscle_analytics' && (
            <TraineeMuscleAnalyticsSection
              selectedTrainee={selectedTrainee}
              activeDayIdx={activeDayIdx}
            />
          )}

          {dossierSubTab === 'vision_analytics' && (
            <TraineeVisionAnalyticsSection
              selectedTrainee={selectedTrainee}
            />
          )}

          {dossierSubTab === 'nutrition_rx' && (
            <NutritionPrescriptionSection
              selectedTrainee={selectedTrainee}
              onSendPlan={handleSendDietPlan}
              onUpdateNutrition={handleUpdateNutrition}
              onAddSupplementClick={() => toast('افزودن مکمل به پروتکل تجویز شاگرد.')}
            />
          )}

          {dossierSubTab === 'feedback_chat' && (
            <CoachFeedbackChatSection
              selectedTrainee={selectedTrainee}
              onAddCoachNote={handleAddCoachNote}
              onDeleteCoachNote={handleDeleteCoachNote}
            />
          )}

          {dossierSubTab === 'gym_membership' && (
            <CoachGymMembershipSection
              selectedTrainee={selectedTrainee}
              gymClasses={gymClasses}
              onOpenClassAttendance={cls => {
                setSelectedClassForAttendance(cls)
                setIsAttendanceModalOpen(true)
              }}
              onClassSessionComplete={clsId => {
                setGymClasses(prev =>
                  prev.map(c => {
                    if (c.id !== clsId) return c
                    const nextDone = c.completedSessions + 1
                    toast(`جلسه کلاس «${c.title}» برگزار شد (${toPersianDigits(nextDone)} از ${toPersianDigits(c.totalPlannedSessions)}).`)
                    return { ...c, completedSessions: nextDone }
                  })
                )
              }}
            />
          )}

          {dossierSubTab === 'body_progress' && (
            <ProgressPhotosReviewSection
              selectedTrainee={selectedTrainee}
              selectedPoseAngle={selectedPoseAngle}
              setSelectedPoseAngle={setSelectedPoseAngle}
              compareBeforePhotoId={compareBeforePhotoId}
              setCompareBeforePhotoId={setCompareBeforePhotoId}
              compareAfterPhotoId={compareAfterPhotoId}
              setCompareAfterPhotoId={setCompareAfterPhotoId}
              compareSliderPct={compareSliderPct}
              setCompareSliderPct={setCompareSliderPct}
              onRequestNewPhotos={() => toast(`درخواست آپلود عکس فیگور برای ${selectedTrainee.name} ارسال شد.`)}
              onOpenPhotoDetail={item => toast(`بررسی مرحله ${item.jalaliDate} با وزن ${item.weightKg}kg`)}
              bodyweightLogs={bodyweightLogs}
              measurementsLogs={measurementsLogs}
              onLogWeighIn={handleLogWeighIn}
              onLogMeasurement={handleLogMeasurement}
            />
          )}

          {dossierSubTab === 'weekly_checkins' && (
            <TraineeCheckinsSection
              selectedTrainee={selectedTrainee}
              onOpenWorkoutBuilder={() => setDossierSubTab('workout_builder')}
              onOpenNutritionRx={() => setDossierSubTab('nutrition_rx')}
            />
          )}

          {dossierSubTab === 'billing_hub' && (
            <TuitionBillingSection
              selectedTrainee={selectedTrainee}
              subscription={subscriptionState}
              onOpenReminderModal={() => toast(`یادآور تمدید شهریه برای ${selectedTrainee.phone} ارسال شد.`)}
              onOpenReceipt={rcp => toast(`مشاهده رسید ${rcp.receiptId} به مبلغ ${rcp.amountToman.toLocaleString('fa-IR')} تومان`)}
              onRenewSubscription={handleRenewSubscription}
              onIssueInvoice={handleIssueInvoice}
            />
          )}

          {dossierSubTab === 'notes_logs' && (
            <CoachNotesLogsSection
              selectedTrainee={selectedTrainee}
              onAddCoachNote={handleAddCoachNote}
              onExportPdf={() => setIsExportModalOpen(true)}
              onUpdateMedicalNotes={handleUpdateMedicalNotes}
            />
          )}
        </div>
      )}

      {/* VIEW 3: Coach Program Bank & Templates */}
      {activeMainTab === 'program_bank' && (
        <CoachProgramBankSection
          traineesList={traineesList}
          selectedTrainee={selectedTrainee}
          starterSplits={STARTER_SPLITS}
          onApplyWorkoutPlan={handleApplyWorkoutPlanToTrainee}
          onApplyDietPlan={handleApplyDietPlanToTrainee}
          onApplySupplements={handleApplySupplementsToTrainee}
          onOpenTraineeDossier={tId => {
            setSelectedTraineeId(tId)
            setActiveMainTab('trainee_dossier')
          }}
          toast={toast}
        />
      )}

      {/* Class Attendance Modal */}
      {isAttendanceModalOpen && selectedClassForAttendance && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-[var(--surface)] border border-[var(--sep)] shadow-lg rounded-2xl p-5 w-full max-w-lg space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
              <h3 className="text-sm font-extrabold text-[var(--label)] m-0">
                حضور و غیاب: {selectedClassForAttendance.title}
              </h3>
              <button
                type="button"
                onClick={() => setIsAttendanceModalOpen(false)}
                className="p-1 rounded-lg text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
              >
                <Icon name="x" size={17} />
              </button>
            </div>

            <p className="text-xs text-[var(--label-3)] m-0 leading-relaxed">
              با تایید حضور، یک جلسه از پکیج اعضای حاضر کسر شده و آمار هفتگی کلاس به‌روزرسانی می‌شود.
            </p>

            <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[var(--label-3)]">ظرفیت کل:</span>
                <span className="font-bold">{toPersianDigits(selectedClassForAttendance.capacity)} نفر</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--label-3)]">ثبت‌نام شده:</span>
                <span className="font-bold text-blue-600">{toPersianDigits(selectedClassForAttendance.booked)} نفر</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--label-3)]">لیست انتظار:</span>
                <span className="font-bold text-amber-600">{toPersianDigits(selectedClassForAttendance.waitlistCount)} نفر</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAttendanceModalOpen(false)}
                className="px-3.5 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs font-bold cursor-pointer"
              >
                بستن
              </button>
              <button
                type="button"
                onClick={() => {
                  handleClassSessionComplete(selectedClassForAttendance.id)
                  setIsAttendanceModalOpen(false)
                }}
                className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black shadow-xs cursor-pointer"
              >
                ثبت حضور کل و کسر سهمیه
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Intake Modal */}
      {isIntakeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-[var(--surface)] border border-[var(--sep)] shadow-lg rounded-2xl p-5 w-full max-w-md space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
              <h3 className="text-sm font-extrabold text-[var(--label)] m-0">ثبت شاگرد جدید</h3>
              <button
                type="button"
                onClick={() => setIsIntakeModalOpen(false)}
                className="p-1 rounded-lg text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
              >
                <Icon name="x" size={17} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-[11px] font-bold text-[var(--label-3)] block mb-1">نام و نام خانوادگی:</label>
                <input
                  type="text"
                  value={intakeForm.name}
                  onChange={e => setIntakeForm(f => ({ ...f, name: e.target.value }))}
                  className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] font-bold text-[var(--label)] focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-bold text-[var(--label-3)] block mb-1">سن:</label>
                  <input
                    type="number"
                    value={intakeForm.age}
                    onChange={e => setIntakeForm(f => ({ ...f, age: e.target.value }))}
                    className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] font-bold text-[var(--label)] focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-[var(--label-3)] block mb-1">شماره تماس:</label>
                  <input
                    type="text"
                    value={intakeForm.phone}
                    onChange={e => setIntakeForm(f => ({ ...f, phone: e.target.value }))}
                    className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] font-bold text-[var(--label)] focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-[var(--label-3)] block mb-1">هدف ورزشی:</label>
                <input
                  type="text"
                  value={intakeForm.goal}
                  onChange={e => setIntakeForm(f => ({ ...f, goal: e.target.value }))}
                  className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] font-bold text-[var(--label)] focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-bold text-[var(--label-3)] block mb-1">سطح عضویت:</label>
                  <select
                    value={intakeForm.tier}
                    onChange={e => setIntakeForm(f => ({ ...f, tier: e.target.value }))}
                    className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] font-bold text-[var(--label)] focus:outline-none focus:border-amber-500"
                  >
                    <option value="private">VIP خصوصی</option>
                    <option value="semi_private">نیمه‌خصوصی</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-[var(--label-3)] block mb-1">جلسات پکیج:</label>
                  <input
                    type="number"
                    value={intakeForm.packageSessions}
                    onChange={e => setIntakeForm(f => ({ ...f, packageSessions: Number(e.target.value) }))}
                    className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] font-bold text-[var(--label)] focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--sep)]">
              <button
                type="button"
                onClick={() => setIsIntakeModalOpen(false)}
                className="px-3.5 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs font-bold cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!intakeForm.name.trim()) return
                  const newTrainee = {
                    id: `tr_${Date.now()}`,
                    name: intakeForm.name,
                    initials: intakeForm.name.slice(0, 2),
                    age: Number(intakeForm.age) || 25,
                    phone: intakeForm.phone || '۰۹xxxxxxxxx',
                    goal: intakeForm.goal || 'آمادگی جسمانی',
                    level: 'تازه‌وارد',
                    membershipTier: intakeForm.tier,
                    planStatus: 'active',
                    planExpiryDays: 30,
                    currentPlanName: 'دوره جدید',
                    split: 'فول بادی',
                    daysPerWeek: 3,
                    daysSinceLastSession: 0,
                    churnRiskLevel: 'low',
                    sessionQuota: {
                      totalPackageSessions: intakeForm.packageSessions || 12,
                      completedSessions: 0,
                      remainingSessions: intakeForm.packageSessions || 12,
                      attendedInGymCount: 0,
                      onlineCheckinCount: 0,
                    },
                    biometrics: { weightKg: 70, bodyFatPct: 18, muscleMassKg: 32, bmi: 22 },
                    biopadSync: { sleepAvgHours: 7, waterAvgLiters: 2.5, recoveryBattery: 80, strainAvgRpe: 7 },
                    workoutDays: [],
                    nutrition: { targetCalories: 2300, proteinGrams: 140, carbsGrams: 260, fatsGrams: 60, waterTargetLiters: 3 },
                    billing: { subscriptionStatus: 'active', monthlyTuitionToman: 2000000, cycleEndDate: '۱۴۰۵/۰۲/۳۰', daysRemaining: 30, receipts: [] },
                    notes: { injuries: '', prohibitedExercises: '', coachLogs: [] },
                  }
                  setTraineesList(prev => [newTrainee, ...prev])
                  setIsIntakeModalOpen(false)
                  toast(`شاگرد «${intakeForm.name}» ثبت شد.`)
                }}
                className="px-4 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-black shadow-xs cursor-pointer"
              >
                ثبت شاگرد
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Official Plan Export to PDF / Share Modal */}
      <PlanExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        mode="coach"
        selectedTrainee={selectedTrainee}
        routines={selectedTrainee?.planDays || []}
        nutrition={selectedTrainee?.nutrition}
        dietPlan={selectedTrainee?.dietPlan}
        coachName={ghostCoach?.name || user?.name || 'مربی ارشد شایان اصفهانی‌زاده'}
        gymName="باشگاه ورزشی بیوپاد (BioPod High-Performance)"
      />

      {/* Switch Coach Modal in Ghost Mode */}
      {showCoachSwitchModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowCoachSwitchModal(false)}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-none"
          dir="rtl"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-[var(--surface,#1c1c1e)] border border-[var(--sep)] text-[var(--label)] shadow-2xl overflow-hidden flex flex-col max-h-[80vh] animate-[scaleUp_0.15s_ease-out]"
          >
            <div className="p-4 border-b border-[var(--sep)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-lg">👁</span>
                <h3 className="text-base font-extrabold m-0">انتخاب مربی در حالت گوست</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCoachSwitchModal(false)}
                className="w-7 h-7 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] flex items-center justify-center border-0 cursor-pointer"
              >
                <Icon name="xmark" size={13} />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-2.5 flex-1 overscroll-contain">
              {availableCoaches.map(c => {
                const isCurrent = ghostCoach?.id === c.id
                return (
                  <div
                    key={c.id}
                    onClick={() => {
                      setGhostCoach(c)
                      setGhostCoachState(c)
                      setShowCoachSwitchModal(false)
                      toast(`به پنل مربیگری «${c.name}» سوئیچ شد.`)
                    }}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isCurrent
                        ? 'bg-purple-500/15 border-purple-500/40 text-[var(--label)]'
                        : 'bg-[var(--surface-2)] border-[var(--sep)] hover:border-purple-500/30'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 font-bold flex items-center justify-center shrink-0 border border-purple-500/20">
                        <Icon name="dumbbell" size={18} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs sm:text-sm font-extrabold truncate">{c.name}</span>
                          {isCurrent && (
                            <span className="text-[9.5px] font-bold px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-600 dark:text-purple-300">
                              فعال
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[var(--label-2)] truncate mt-0.5">
                          {c.specialty || 'مربی رسمی'} · {toPersianDigits(c.activeTrainees || 0)} شاگرد
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      className={`px-3 py-1.5 rounded-xl text-xs font-black border-0 cursor-pointer transition-transform active:scale-95 shrink-0 ${
                        isCurrent
                          ? 'bg-purple-600 text-white'
                          : 'bg-[var(--surface-3)] text-[var(--label)] hover:bg-purple-600 hover:text-white'
                      }`}
                    >
                      {isCurrent ? 'درحال مشاهده' : 'مشاهده پنل'}
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Coach Profile, Packages & Pricing Settings Modal */}
      <CoachProfileSettingsModal
        coach={ghostCoach || availableCoaches.find(c => c.id === user?.coachId) || availableCoaches[0] || user}
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        onCoachUpdated={(updatedCoach) => {
          if (ghostCoach) {
            setGhostCoach(updatedCoach)
            setGhostCoachState(updatedCoach)
          }
          setAvailableCoaches(prev => prev.map(c => c.id === updatedCoach.id ? updatedCoach : c))
          toast('پروفایل و تعرفه‌های مربی به‌روزرسانی شد.')
        }}
        toast={toast}
      />

      {/* Coach Routine Bank & Templates Modal */}
      <CoachRoutineBankModal
        isOpen={isRoutineBankModalOpen}
        onClose={() => setIsRoutineBankModalOpen(false)}
        starterTemplates={STARTER_TEMPLATES}
        routineBankCatalog={getRoutineBankCatalog(selectedTrainee?.profile || {}, S)}
        onSelectStarterTemplate={handleSelectStarterTemplate}
        onSelectRoutineBankPlan={handleSelectRoutineBankPlan}
      />

      {/* Coach Challenge Creator Modal */}
      {showChallengeModal && (
        <CoachChallengeCreatorModal
          onClose={() => setShowChallengeModal(false)}
          onCreated={() => {
            setShowChallengeModal(false)
            toast('چالش اختصاصی مربی با موفقیت برای شاگردان ثبت شد.')
          }}
        />
      )}

      {/* Smart WhatsApp Follow-up Modal */}
      <QuickFollowUpModal
        isOpen={isFollowUpModalOpen}
        onClose={() => setIsFollowUpModalOpen(false)}
        trainee={followUpTrainee}
        initialContext={followUpContext}
        coachName={ghostCoach?.name || user?.name || 'مربی شما'}
      />
    </div>
  )
}
