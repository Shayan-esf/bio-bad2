// BioPad Challenges Business Logic & Model
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export const CHALLENGE_CATEGORIES = {
  streak: {
    id: 'streak',
    labelFa: 'پیوستگی و استریک',
    icon: 'flame',
    color: '#10b981', // emerald
    gradient: 'from-emerald-500/20 via-teal-500/10 to-transparent',
    border: 'border-emerald-500/30',
    textTone: 'text-emerald-600 dark:text-emerald-400',
    bgBadge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  },
  weight_loss: {
    id: 'weight_loss',
    labelFa: 'لاغری و کاهش وزن',
    icon: 'scale',
    color: '#f59e0b', // amber
    gradient: 'from-amber-500/20 via-orange-500/10 to-transparent',
    border: 'border-amber-500/30',
    textTone: 'text-amber-600 dark:text-amber-400',
    bgBadge: 'bg-amber-500/15 text-amber-800 dark:text-amber-300',
  },
  workout_count: {
    id: 'workout_count',
    labelFa: 'تعداد جلسات تمرین',
    icon: 'figureStrength',
    color: '#06b6d4', // cyan
    gradient: 'from-cyan-500/20 via-blue-500/10 to-transparent',
    border: 'border-cyan-500/30',
    textTone: 'text-cyan-600 dark:text-cyan-400',
    bgBadge: 'bg-cyan-500/15 text-cyan-800 dark:text-cyan-300',
  },
  pr_record: {
    id: 'pr_record',
    labelFa: 'رکورد و پیشرفت وزنه',
    icon: 'dumbbell',
    color: '#a855f7', // purple
    gradient: 'from-purple-500/20 via-indigo-500/10 to-transparent',
    border: 'border-purple-500/30',
    textTone: 'text-purple-600 dark:text-purple-400',
    bgBadge: 'bg-purple-500/15 text-purple-800 dark:text-purple-300',
  },
}

export function getCategoryMeta(cat) {
  return CHALLENGE_CATEGORIES[cat] || CHALLENGE_CATEGORIES.streak
}

export function formatRemainingDays(endDate) {
  if (!endDate) return 'نامشخص'
  const diffMs = new Date(endDate).getTime() - Date.now()
  if (diffMs <= 0) return 'به پایان رسیده'
  const days = Math.ceil(diffMs / 86400000)
  return `${toPersianDigits(days)} روز باقی‌مانده`
}

export const FALLBACK_CHALLENGES = [
  {
    id: 'ch_streak_21',
    title: 'چالش ۲۱ روزه پیوستگی و نظم آهنین',
    description: '۲۱ روز بدون وقفه در تمرینات ثبت‌شده یا فعالیت بدنی روزانه جهت تثبیت عادت ورزشی',
    category: 'streak',
    creatorType: 'admin',
    coachId: null,
    coachName: 'تیم بیوپاد',
    targetValue: 21,
    targetUnit: 'روز',
    durationDays: 21,
    rewardPoints: 250,
    badgeTitle: 'قهرمان پیوستگی',
    isPublic: true,
    isJoined: true,
    myProgress: {
      progressPct: 57,
      currentVal: 12,
      lastCheckinDate: new Date().toISOString().slice(0, 10),
      completed: false,
    },
    participants: [
      { userName: 'سهراب مرادی', currentVal: 16, progressPct: 76 },
      { userName: 'شما', currentVal: 12, progressPct: 57 },
      { userName: 'پویا مرادی', currentVal: 9, progressPct: 43 },
    ],
  },
  {
    id: 'ch_coach_bench_pr',
    title: 'چالش رکورد پرس سینه (مربی علی امینی)',
    description: 'افزایش ۱۰ کیلوگرم به رکورد بیشینه (1RM) پرس سینه در دوره ۴ هفته‌ای تمرینات هایپرتروفی',
    category: 'pr_record',
    creatorType: 'coach',
    coachId: 'c_1',
    coachName: 'استاد علی امینی',
    coachPhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
    targetValue: 10,
    targetUnit: 'کیلوگرم',
    exerciseId: '0025',
    exerciseName: 'پرس سینه با هالتر',
    durationDays: 28,
    rewardPoints: 400,
    badgeTitle: 'تایتان پرس سینه',
    isPublic: false,
    isJoined: true,
    myProgress: {
      progressPct: 50,
      currentVal: 5,
      lastCheckinDate: new Date().toISOString().slice(0, 10),
      completed: false,
    },
    participants: [
      { userName: 'شما', currentVal: 5, progressPct: 50 },
      { userName: 'آرمان رستگار', currentVal: 7.5, progressPct: 75 },
    ],
  },
  {
    id: 'ch_fat_loss_30',
    title: 'چالش ۳۰ روزه چربی‌سوزی و تفکیک بدنی',
    description: 'کاهش ۳ کیلوگرم وزن با تمرکز بر حفظ حداکثری توده عضلانی و کسر کالری استاندارد',
    category: 'weight_loss',
    creatorType: 'admin',
    coachId: null,
    coachName: 'دپارتمان تغذیه بیوپاد',
    targetValue: 3,
    targetUnit: 'کیلوگرم',
    durationDays: 30,
    rewardPoints: 300,
    badgeTitle: 'ستاره چربی‌سوزی',
    isPublic: true,
    isJoined: false,
    myProgress: null,
    participants: [
      { userName: 'رضا کمالی', currentVal: 2.2, progressPct: 73 },
      { userName: 'سهراب مرادی', currentVal: 1.4, progressPct: 46 },
    ],
  },
  {
    id: 'ch_coach_sessions_16',
    title: 'چالش ۱۶ جلسه تمرین منظم ماهانه (مربی سارا احمدی)',
    description: 'تکمیل ۱۶ جلسه تمرین منظم اصلاحی، پیلاتس و فانکشنال در طول یک ماه زیر نظر مربی',
    category: 'workout_count',
    creatorType: 'coach',
    coachId: 'c_2',
    coachName: 'سارا احمدی',
    coachPhoto: 'https://images.unsplash.com/photo-1594381898411-846e7d193883?auto=format&fit=crop&w=800&q=80',
    targetValue: 16,
    targetUnit: 'جلسه',
    durationDays: 30,
    rewardPoints: 350,
    badgeTitle: 'انضباط طلایی',
    isPublic: false,
    isJoined: true,
    myProgress: {
      progressPct: 44,
      currentVal: 7,
      lastCheckinDate: new Date().toISOString().slice(0, 10),
      completed: false,
    },
    participants: [
      { userName: 'نیما راد', currentVal: 10, progressPct: 62 },
      { userName: 'شما', currentVal: 7, progressPct: 44 },
    ],
  },
]
