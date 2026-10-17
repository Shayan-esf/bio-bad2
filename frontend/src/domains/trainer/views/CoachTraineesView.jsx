import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { todayISO } from '../../../lib/i18n/format.js'
import { useStore } from '../../../store/core/useStore.js'
import { useUI } from '../../../store/ui/useUI.js'
import Icon from '../../../components/ui/Icon.jsx'
import { exercisePicker } from '../../../sheets.jsx'
import { exerciseNameText } from '../../../lib/i18n/format.js'
import { exerciseNameFor } from '../../../lib/i18n/i18n.js'
import { EXIDX } from '../../../lib/exercise/exercises.js'
import { findExerciseInText } from '../../../lib/assistant/assistant-exercise-matcher.js'
import {
  ensureTrainerState,
  addClass,
  updateClass,
  deleteClass,
  saveAttendance,
} from '../../../lib/trainer/trainer.js'

// Subcomponents & Features
import CoachKpiRibbon from '../components/CoachKpiRibbon.jsx'
import CoachBioPadBanner from '../components/CoachBioPadBanner.jsx'
import CoachSessionQuotaBanner from '../components/CoachSessionQuotaBanner.jsx'
import GymClassesSection from '../features/gym-classes/GymClassesSection.jsx'
import TraineesDirectorySection from '../features/trainees-directory/TraineesDirectorySection.jsx'
import WorkoutBuilderSection from '../features/workout-builder/WorkoutBuilderSection.jsx'
import TraineeMuscleAnalyticsSection from '../features/muscle-analytics/TraineeMuscleAnalyticsSection.jsx'
import NutritionPrescriptionSection from '../features/nutrition-prescriptions/NutritionPrescriptionSection.jsx'
import ProgressPhotosReviewSection from '../features/progress-photos-review/ProgressPhotosReviewSection.jsx'
import TuitionBillingSection from '../features/tuition-billing/TuitionBillingSection.jsx'
import CoachNotesLogsSection from '../features/notes-logs/CoachNotesLogsSection.jsx'
import CoachGymMembershipSection from '../features/gym-membership/CoachGymMembershipSection.jsx'
import CoachFeedbackChatSection from '../features/feedback-chat/CoachFeedbackChatSection.jsx'
import PlanExportModal from '../features/export-plan/PlanExportModal.jsx'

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

  const handleReEngageTrainee = (trainee, e) => {
    e?.stopPropagation()
    toast(`پیامک پیگیری و بررسی علت غیبت برای ${trainee.name} ارسال شد.`)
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
    setTraineesList(prevList =>
      prevList.map(t => {
        if (t.id !== selectedTrainee.id) return t
        return { ...t, nutrition, dietPlan }
      })
    )
    useStore.getState().update(draft => {
      if (dietPlan) draft.dietPlan = dietPlan
      if (!draft.calories) draft.calories = {}
      draft.calories.goals = {
        calories: nutrition.targetCalories,
        protein: nutrition.proteinGrams,
        carbs: nutrition.carbsGrams,
        fat: nutrition.fatsGrams,
      }
      if (!draft.nutrition) draft.nutrition = { targets: {}, presets: [], logs: {} }
      draft.nutrition.targets = {
        calories: nutrition.targetCalories,
        protein: nutrition.proteinGrams,
        carbs: nutrition.carbsGrams,
        fat: nutrition.fatsGrams,
        water: nutrition.waterTargetLiters,
      }
      if (nutrition.supplements?.length) {
        draft.nutrition.presets = nutrition.supplements.map(s => ({
          id: s.name,
          name: s.name,
          amount: s.dosage,
          note: s.timing,
        }))
      }
    })
    toast(`رژیم غذایی و مکمل‌های «${selectedTrainee.name}» با موفقیت همگام‌سازی شد!`)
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
    openSheet(close => (
      <div className="p-4 sm:p-5 space-y-4 text-start font-sans">
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
          <div className="flex items-center gap-2">
            <span className="text-amber-500 font-black text-base">✨</span>
            <h3 className="text-sm sm:text-base font-extrabold text-[var(--label)] m-0">
              الگوهای استاندارد و آماده مربی (Starter Splits)
            </h3>
          </div>
          <button
            type="button"
            onClick={close}
            className="p-1 rounded-lg text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
          >
            <Icon name="x" size={17} />
          </button>
        </div>

        <p className="text-xs text-[var(--label-3)] m-0 leading-relaxed">
          یک سیستم اسپلیت انتخاب کنید تا جلسات و حرکات استاندارد کاتالوگ در برنامه این شاگرد جایگذاری شود:
        </p>

        <div className="space-y-2.5 max-h-[60vh] overflow-y-auto pr-1">
          {STARTER_TEMPLATES.map(tpl => (
            <div
              key={tpl.id}
              onClick={() => {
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
                close()
                toast(`الگوی «${tpl.title}» روی برنامه شاگرد اعمال شد.`)
              }}
              className="p-3.5 rounded-2xl bg-[var(--surface-2)] hover:bg-black/5 dark:hover:bg-white/5 border border-[var(--sep)] hover:border-amber-500/50 cursor-pointer transition-all flex items-start justify-between gap-3 group"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-[var(--label)] group-hover:text-amber-600 transition-colors">
                    {tpl.title}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 font-extrabold">
                    {toPersianDigits(tpl.days.length)} روز
                  </span>
                </div>
                <p className="text-[11px] text-[var(--label-3)] m-0 leading-relaxed">
                  {tpl.desc}
                </p>
                <div className="text-[10.5px] text-[var(--label-2)] pt-1 flex items-center gap-1.5 flex-wrap">
                  {tpl.days.map(d => (
                    <span key={d.dayId} className="px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--sep)] text-[10px]">
                      {d.title.split(':')[0]}
                    </span>
                  ))}
                </div>
              </div>

              <Icon name="chevronLeft" size={16} className="text-[var(--label-3)] group-hover:text-amber-500 shrink-0 mt-1 transition-colors" />
            </div>
          ))}
        </div>
      </div>
    ))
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

  return (
    <div className="w-full max-w-6xl mx-auto px-2.5 py-3 sm:p-6 pb-24 space-y-3.5 sm:space-y-5 text-start font-sans select-text">
      {/* Top Header Card */}
      <div className="p-3.5 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-[var(--surface)] to-transparent border border-amber-500/20 shadow-xs flex items-center justify-between flex-wrap gap-3 sm:gap-4">
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-md flex items-center justify-center font-black shrink-0">
            <Icon name="dumbbell" size={20} className="sm:scale-120" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <h1 className="text-sm sm:text-xl font-black text-[var(--label)] m-0 truncate">
                پنل مدیریت مربی و باشگاه ورزشی
              </h1>
      
            </div>
            <p className="text-[11px] sm:text-xs text-[var(--label-3)] m-0 mt-0.5 sm:mt-1 truncate">
              مدیریت هوشمند شاگردان VIP، سانس‌های کلاسی و تدوین برنامه‌های ورزشی و تغذیه
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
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
        <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setActiveMainTab('dashboard')}
            className={`py-2 sm:py-2.5 px-2 sm:px-4 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 ${
              activeMainTab === 'dashboard'
                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md font-black'
                : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5 font-bold border border-transparent'
            }`}
          >
            <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-lg flex items-center justify-center shrink-0 ${activeMainTab === 'dashboard' ? 'bg-white/20 text-white' : 'text-amber-500 bg-amber-500/10'}`}>
              <Icon name="dumbbell" size={13} />
            </div>
            <span className="text-xs sm:text-sm whitespace-nowrap">
              داشبورد کلاس‌ها
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMainTab('trainee_dossier')}
            className={`py-2 sm:py-2.5 px-2 sm:px-4 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 ${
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
        </div>
      </div>

      {/* VIEW 1: Integrated Dashboard (KPI Hub + Gym Classes + Trainees Directory) */}
      {activeMainTab === 'dashboard' && (
        <div className="space-y-6">
          {/* KPI Stats Ribbon */}
          <CoachKpiRibbon />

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
                { id: 'muscle_analytics', label: 'آنالیز عضلانی', fullLabel: 'آنالیز و ریپورت عضلانی', icon: 'activity' },
                { id: 'nutrition_rx', label: 'رژیم و مکمل', fullLabel: 'رژیم و مکمل‌ها', icon: 'apple' },
                { id: 'feedback_chat', label: 'یادداشت شاگرد', fullLabel: 'یادداشت‌ها و توصیه‌های مربی به شاگرد', icon: 'messageSquare' },
                { id: 'gym_membership', label: 'کارت باشگاه', fullLabel: 'کارت باشگاه و کلاس‌ها', icon: 'trophy' },
                { id: 'body_progress', label: 'عکس پیشرفت', fullLabel: 'عکس‌های پیشرفت بدنی', icon: 'camera' },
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

          {dossierSubTab === 'muscle_analytics' && (
            <TraineeMuscleAnalyticsSection
              selectedTrainee={selectedTrainee}
              activeDayIdx={activeDayIdx}
            />
          )}

          {dossierSubTab === 'nutrition_rx' && (
            <NutritionPrescriptionSection
              selectedTrainee={selectedTrainee}
              onSendPlan={handleSendPlan}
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
        selectedTrainee={selectedTrainee}
        routines={selectedTrainee?.planDays || []}
        nutrition={selectedTrainee?.nutrition}
      />
    </div>
  )
}
