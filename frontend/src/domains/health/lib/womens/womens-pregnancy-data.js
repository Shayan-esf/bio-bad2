/* Pregnancy briefs, temperature bands, due-date calculator, and red-flag helpers. */
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export const PREGNANCY_WEEKS_BRIEF = {
  12: {
    headline: 'پایان سه ماهه اول؛ تشکیل کامل اندام‌های حیاتی',
    body: 'جنین اکنون حدود ۵ تا ۶ سانتی‌متر است. تپش قلب جنین در سونوگرافی داپلر قابل شنیدن است و تهوع صبحگاهی رو به کاهش می‌گذارد.',
    tracking: 'ضربان استراحت و دمای پوست'
  },
  20: {
    headline: 'نیمه‌ی راه؛ خواب پشت‌به‌پهلو از این هفته راحت‌تر است.',
    body: 'در هفته‌ی بیستم، رحم به اندازه‌ای بزرگ شده که خوابیدن به پشت می‌تواند جریان خون را کم کند. بیشتر افراد از همین هفته با خوابیدن به پهلوی چپ، بیداری‌های شبانه‌ی کمتری ثبت می‌کنند.',
    tracking: 'تعداد بیداری‌های شبانه و مدت خواب عمیق'
  },
  22: {
    headline: 'اختلال خواب این هفته می‌تواند HRV را پایین بیاورد و خستگی را بیشتر کند.',
    body: 'برای بعضی افراد، به‌هم‌خوردن خواب در همین هفته‌ها باعث افت تدریجی HRV و احساس خستگی بیشتر می‌شود. این افت، نشانه‌ی بدتر شدن وضعیت نیست؛ پاسخ طبیعی بدن به کم‌خوابی است. هر وقت برنامه‌ات اجازه داد، استراحت اضافه در طول روز کاملاً بجاست.',
    tracking: 'HRV شبانه و ساعت خواب'
  },
  24: {
    headline: 'ضربان استراحت معمولاً تا اوج خودش در سه‌ماهه‌ی سوم بالا می‌رود.',
    body: 'حجم خون تا این هفته حدود چهل درصد بیشتر از پیش از بارداری است و قلب برای جابه‌جا کردنش تندتر می‌زند. بالا رفتن تدریجی ضربان استراحت انتظار می‌رود؛ آنچه ارزش پیگیری دارد، جهش ناگهانی است نه روند آرام.',
    tracking: 'ضربان استراحت و دمای پوست'
  },
  28: {
    headline: 'سه‌ماهه‌ی سوم شروع شده؛ کوتاه‌تر شدن خواب شایع است.',
    body: 'از این هفته، وزن و فشار روی دیافراگم خواب را تکه‌تکه‌تر می‌کند. چرت کوتاه بعدازظهر بیشتر از خواب زودتر شبانه کمک می‌کند، چون کیفیت خواب اول شب معمولاً حفظ می‌شود.',
    tracking: 'تعداد بیداری‌ها و مجموع خواب شبانه‌روز'
  }
}

export const PREGNANCY_TRIMESTER_BRIEFS = {
  1: {
    headline: 'دمای پوستت از همین هفته‌ها بالا می‌ماند و پایین نمی‌آید.',
    body: 'برخلاف چرخه‌ی معمول که دما پیش از پریود پایین می‌آید، در بارداری بالا می‌ماند. این پایدارترین نشانه‌ای است که پایشگر می‌بیند.',
    tracking: 'دمای پوست و ضربان استراحت'
  },
  2: {
    headline: 'معمولاً پرانرژی‌ترین سه‌ماهه؛ علائم حیاتی آرام‌آرام جابه‌جا می‌شوند.',
    body: 'تهوع معمولاً فروکش کرده و انرژی برمی‌گردد، در حالی که ضربان استراحت و HRV همچنان از خط پایه‌ی پیش از بارداری فاصله می‌گیرند. هر دو انتظار می‌روند.',
    tracking: 'HRV و کیفیت خواب'
  },
  3: {
    headline: 'خواب تکه‌تکه‌تر می‌شود و ضربان استراحت به اوجش می‌رسد.',
    body: 'بدن برای زایمان آماده می‌شود: حجم خون در بیشترین مقدار است، خواب کوتاه‌تر و پرتر از بیداری. استراحت روزانه از این‌جا به بعد بخشی از برنامه است، نه تنبلی.',
    tracking: 'ضربان استراحت و مجموع استراحت شبانه‌روز'
  }
}

export function pregnancyBriefFor(week, trimester = 2) {
  return (
    PREGNANCY_WEEKS_BRIEF[week] ||
    PREGNANCY_TRIMESTER_BRIEFS[trimester] ||
    PREGNANCY_TRIMESTER_BRIEFS[2]
  )
}

export const PREGNANCY_TEMPERATURE = [
  { week: 1, average: null, low: -0.1, high: 0.18 },
  { week: 2, average: null, low: -0.06, high: 0.22 },
  { week: 3, average: 0.04, low: -0.02, high: 0.26 },
  { week: 4, average: 0.12, low: 0.02, high: 0.3 },
  { week: 5, average: 0.21, low: 0.06, high: 0.34 },
  { week: 6, average: 0.28, low: 0.1, high: 0.38 },
  { week: 7, average: 0.34, low: 0.12, high: 0.42 },
  { week: 8, average: 0.38, low: 0.14, high: 0.44 },
  { week: 9, average: 0.41, low: 0.15, high: 0.46 },
  { week: 10, average: 0.43, low: 0.16, high: 0.47 },
  { week: 11, average: 0.42, low: 0.16, high: 0.48 },
  { week: 12, average: 0.4, low: 0.16, high: 0.48 },
  { week: 13, average: null, low: 0.15, high: 0.48 },
  { week: 14, average: null, low: 0.15, high: 0.47 },
  { week: 15, average: 0.36, low: 0.14, high: 0.46 },
  { week: 16, average: 0.35, low: 0.14, high: 0.46 },
  { week: 17, average: 0.34, low: 0.13, high: 0.45 },
  { week: 18, average: 0.33, low: 0.12, high: 0.44 },
  { week: 19, average: 0.33, low: 0.12, high: 0.44 },
  { week: 20, average: 0.32, low: 0.11, high: 0.43 },
  { week: 21, average: 0.3, low: 0.11, high: 0.43 },
  { week: 22, average: 0.31, low: 0.1, high: 0.42 },
  { week: 23, average: null, low: 0.1, high: 0.42 },
  { week: 24, average: null, low: 0.09, high: 0.41 },
  { week: 25, average: null, low: 0.09, high: 0.41 },
  { week: 26, average: null, low: 0.08, high: 0.4 },
  { week: 27, average: null, low: 0.08, high: 0.4 },
  { week: 28, average: null, low: 0.07, high: 0.39 },
  { week: 29, average: null, low: 0.07, high: 0.38 },
  { week: 30, average: null, low: 0.06, high: 0.37 },
  { week: 31, average: null, low: 0.06, high: 0.36 },
  { week: 32, average: null, low: 0.05, high: 0.35 },
  { week: 33, average: null, low: 0.05, high: 0.34 },
  { week: 34, average: null, low: 0.04, high: 0.33 },
  { week: 35, average: null, low: 0.04, high: 0.32 },
  { week: 36, average: null, low: 0.03, high: 0.31 },
  { week: 37, average: null, low: 0.02, high: 0.3 },
  { week: 38, average: null, low: 0.01, high: 0.28 },
  { week: 39, average: null, low: 0.0, high: 0.26 },
  { week: 40, average: null, low: -0.02, high: 0.24 }
]

export function dueDateFor(week, day = 0) {
  const months = [
    'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
    'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
  ]
  const lengths = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 29]
  const anchorDaysOut = (40 - 22) * 7 - 4
  const daysOut = (40 - week) * 7 - day

  let index = 4 // مرداد
  let dayOfMonth = 22 + daysOut - anchorDaysOut
  while (dayOfMonth > lengths[index]) {
    dayOfMonth -= lengths[index]
    index = (index + 1) % 12
  }
  while (dayOfMonth < 1) {
    index = (index + 11) % 12
    dayOfMonth += lengths[index]
  }
  return `${toPersianDigits(dayOfMonth)} ${months[index]} ${toPersianDigits(1405)}`
}

export const CYCLE_RED_FLAGS = [
  {
    id: 'flag_duration',
    icon: 'clock',
    text: 'خونریزی بیشتر از هفت روز، یا چرخه‌ی کوتاه‌تر از ۲۱ و بلندتر از ۳۵ روز'
  },
  {
    id: 'flag_heavy',
    icon: 'droplet',
    text: 'پر شدن یک پد یا تامپون در کمتر از یک ساعت، چند ساعت پیاپی'
  },
  {
    id: 'flag_pain',
    icon: 'alertCircle',
    text: 'دردی که با مسکن معمولی کم نمی‌شود یا مانع کار و مدرسه می‌شود'
  },
  {
    id: 'flag_faint',
    icon: 'zap',
    text: 'غش، سرگیجه‌ی شدید، یا تنگی نفس همراه با خونریزی'
  },
  {
    id: 'flag_amenorrhea',
    icon: 'calendar',
    text: 'نیامدن پریود برای سه چرخه متوالی، بدون بارداری'
  }
]

export const PREGNANCY_TAGS = [
  { id: 'high_energy', label: 'پرانرژی', icon: 'zap' },
  { id: 'fatigue', label: 'خستگی', icon: 'battery' },
  { id: 'nausea', label: 'تهوع', icon: 'frown' },
  { id: 'evening_sun', label: 'آفتاب عصرگاهی', icon: 'sun' },
  { id: 'altitude', label: 'ارتفاع بالا', icon: 'mapPin' },
  { id: 'light_exercise', label: 'ورزش سبک', icon: 'activity' },
  { id: 'dehydration', label: 'کم‌آبی', icon: 'droplet' },
  { id: 'insomnia', label: 'شب‌بیداری', icon: 'moon' },
  { id: 'travel', label: 'سفر', icon: 'navigation' },
  { id: 'warm_room', label: 'اتاق گرم', icon: 'thermometer' }
]

export const ASK_FOR_HELP_MESSAGES = [
  { id: 'dinner', icon: 'coffee', text: 'امروز حالم خوب نیست — امشب شام با تو؟' },
  { id: 'tea', icon: 'coffee', text: 'یه چیز گرم برام درست می‌کنی؟ حالش رو ندارم.' },
  { id: 'rest', icon: 'moon', text: 'امروز باید بیشتر استراحت کنم؛ کارها را عقب می‌اندازم.' },
  { id: 'meds', icon: 'alertCircle', text: 'سر راهت مسکن و کیسه‌ی آب گرم می‌گیری؟' },
  { id: 'quiet', icon: 'heart', text: 'فقط می‌خواستم بدونی امروز روز سختیه. کاری لازم نیست بکنی.' }
]

export const PRENATAL_SUPPLEMENTS = [
  {
    id: 'folate',
    nameFa: 'فولیک اسید (Folate)',
    doseFa: '۴۰۰ میکروگرم',
    whenFa: 'صبح، معده خالی',
    reasonFa: 'نقش حیاتی در تشکیل لوله عصبی جنین در هفته‌های آغازین',
    core: true
  },
  {
    id: 'iron_prenatal',
    nameFa: 'آهن پره‌ناتال (Elemental Iron)',
    doseFa: '۲۷ میلی‌گرم',
    whenFa: 'صبح همراه ویتامین ث',
    reasonFa: 'جبران افزایش ۵۰ درصدی حجم خون مادر و اکسیژن‌رسانی جفتی',
    core: true
  },
  {
    id: 'dha',
    nameFa: 'امگا-۳ و DHA',
    doseFa: '۲۰۰ میلی‌گرم',
    whenFa: 'همراه غذا',
    reasonFa: 'تکامل بافت مغزی و شبکیه چشم جنین در سه‌ماهه دوم و سوم',
    core: true
  },
  {
    id: 'vitamin_d',
    nameFa: 'ویتامین D3',
    doseFa: '۱۰۰۰ تا ۲۰۰۰ واحد',
    whenFa: 'همراه وعده چرب',
    reasonFa: 'کمک به جذب کلسیم و تشکیل استخوان‌های جنین و ایمنی مادر',
    core: true
  },
  {
    id: 'iodine',
    nameFa: 'ید (Iodine)',
    doseFa: '۱۵۰ میکروگرم',
    whenFa: 'همراه غذا',
    reasonFa: 'عملکرد بهینه غده تیروئید مادر و رشد عصبی مغز جنین',
    core: false
  }
]

