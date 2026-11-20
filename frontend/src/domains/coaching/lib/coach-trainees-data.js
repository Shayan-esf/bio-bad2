// Starter templates and initial demo data for the coach trainees view.
import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js'

export const EMPTY_LOGS = []

export const EMPTY_SUB = {}

export const INITIAL_CLASSES = [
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

export const INITIAL_TRAINEES = [
  {
    id: 'tr_1',
    name: 'سهراب مرادی',
    initials: 'س‌م',
    avatarId: 'iron_power',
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
    avatarId: 'calisthenics_god',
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

export const STARTER_TEMPLATES = [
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

