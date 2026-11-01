// Companion onboarding copy and option tables. Kept out of views so the steps stay markup.
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function getAgeInsight(age = 24) {
  const num = Number(age) || 24
  const digits = toPersianDigits(num)

  // 12 - 17: نوجوانی و رشد
  if (num <= 17) {
    return {
      title: `${digits} سال زندگی.`,
      subtitle: 'فصل رشد، انرژی بی‌پایان و ساختن پایه قدرت.',
      tag: 'رشد و پتانسیل بالا',
    }
  }
  // 18 - 24: شروع جوانی (مطابق تصویر رفرنس گردول ۲۴ سال)
  if (num <= 24) {
    return {
      title: `${digits} سال زندگی.`,
      subtitle: 'یک شروع تازه.',
      tag: 'شروع تازه و پرانرژی',
    }
  }
  // 25 - 32: اوج جوانی و آمادگی بدنی
  if (num <= 32) {
    return {
      title: `${digits} سال زندگی.`,
      subtitle: 'بهترین دوران برای اوج آمادگی بدنی و عضله‌سازی.',
      tag: 'اوج آمادگی بدنی',
    }
  }
  // 33 - 42: ثبات، انضباط و ریتم زندگی
  if (num <= 42) {
    return {
      title: `${digits} سال زندگی.`,
      subtitle: 'زمان اوج ثبات، تعادل و ساختن سبک زندگی پایدار.',
      tag: 'تمرکز و ثبات بالا',
    }
  }
  // 43 - 54: پختگی و حفظ جوانی متابولیسم
  if (num <= 54) {
    return {
      title: `${digits} سال زندگی.`,
      subtitle: 'فصل درخشش قدرت، استمرار و شادابی بافت‌های بدن.',
      tag: 'استمرار و قدرت پخته',
    }
  }
  // 55 - 69: سرزندگی، سلامت مفاصل و قلب
  if (num <= 69) {
    return {
      title: `${digits} سال زندگی.`,
      subtitle: 'اراده پولادین، مراقبت هوشمندانه و سرزندگی ماندگار.',
      tag: 'سلامت هوشمند و ماندگار',
    }
  }
  // 70 - 90: پیشکسوت، انگیزه خالص
  return {
    title: `${digits} سال زندگی.`,
    subtitle: 'الهام‌بخش واقعی؛ سن فقط یه عدده، درود به این انگیزه.',
    tag: 'الگوی انگیزه و سلامت',
  }
}

export const GLASSES_OPTIONS = [
  { id: 'thin_round', label: 'گرد نازک' },
  { id: 'nerd', label: 'مربعی' },
  { id: 'round', label: 'کلاسیک' },
  { id: 'sunglasses', label: 'دودی' },
  { id: 'none', label: 'بدون عینک' },
]

export const HAIR_OPTIONS = [
  { id: 'slick', label: 'کلاسیک' },
  { id: 'spiky', label: 'کوتاه' },
  { id: 'curly', label: 'فر' },
  { id: 'long', label: 'بلند' },
  { id: 'bald', label: 'ساده' },
]

export const HAIR_COLORS = [
  { id: 'default', color: '#3B82F6', label: 'هم‌رنگ بدن' },
  { id: 'black', color: '#0F172A', label: 'مشکی' },
  { id: 'brown', color: '#78350F', label: 'قهوه‌ای' },
  { id: 'blonde', color: '#FBBF24', label: 'طلایی' },
  { id: 'pink', color: '#EC4899', label: 'صورتی' },
]

export const BELLY_TYPES = [
  {
    id: 'flat_regular',
    title: 'شکم صاف یا معمولی',
    subtitle: 'نسبتاً تخت با کمی چربی سطحی',
    bellyCurve: 'M 130 145 C 138 165, 138 185, 128 200',
    bellyX: 132,
    bellyY: 172,
    radius: 20,
  },
  {
    id: 'firm_protruding',
    title: 'شکم سفت و جلوآمده',
    subtitle: 'سفت و گرد، بیشتر جلو می‌آد',
    bellyCurve: 'M 124 140 C 172 155, 172 205, 122 215',
    bellyX: 144,
    bellyY: 178,
    radius: 34,
  },
  {
    id: 'soft_hanging',
    title: 'شکم نرم و افتاده',
    subtitle: 'نرم‌تر، بیشتر متمایل به پایین',
    bellyCurve: 'M 126 142 C 148 160, 168 215, 118 222',
    bellyX: 138,
    bellyY: 192,
    radius: 32,
  },
  {
    id: 'defined_lean',
    title: 'عضلانی و تفکیک‌شده',
    subtitle: 'خطوط عضلانی و چربی کم',
    bellyCurve: 'M 128 144 C 132 165, 132 185, 124 200',
    bellyX: 128,
    bellyY: 172,
    radius: 18,
  },
]

export const BODY_TYPES = [
  {
    id: 'lean',
    label: 'لاغر',
    scaleWaist: 0.8,
    scaleTorso: 0.85,
    bellyWidth: 54,
  },
  {
    id: 'average',
    label: 'معمولی',
    scaleWaist: 1.0,
    scaleTorso: 1.0,
    bellyWidth: 68,
  },
  {
    id: 'heavy',
    label: 'درشت‌اندام',
    scaleWaist: 1.25,
    scaleTorso: 1.15,
    bellyWidth: 92,
  },
  {
    id: 'muscular',
    label: 'عضلانی',
    scaleWaist: 0.95,
    scaleTorso: 1.22,
    bellyWidth: 62,
  },
]

export const BODY_TYPE_REACTIONS = {
  heavy: {
    title: 'درشت‌اندام؛ یعنی پایۀ قوی.',
    subtitle: 'قدم‌به‌قدم، با ریتم خودت جلو می‌ریم.',
  },
  average: {
    title: 'معمولی؛ نقطۀ شروع متعادل.',
    subtitle: 'همه‌چیز آماده‌ست برای ساختن بدنی ورزیده‌تر.',
  },
  muscular: {
    title: 'عضلانی؛ پایۀ ورزشی عالی.',
    subtitle: 'تمرکز روی تفکیک، قدرت و استقامت بیشتر.',
  },
  lean: {
    title: 'لاغر؛ سبک و چابک.',
    subtitle: 'برنامه رو برای حجم عضلانی اصولی و سالم می‌چینیم.',
  },
}

export const ACTIVITY_LEVELS = [
  {
    id: 'mostly_sitting',
    title: 'بیشتر نشسته‌م',
    subtitle: 'بیشتر روز پشت میز یا روی مبلم.',
    bars: 1,
  },
  {
    id: 'light_walking',
    title: 'یه کم راه می‌رم',
    subtitle: 'بین کارها بلند می‌شم و راه می‌رم.',
    bars: 2,
  },
  {
    id: 'active_standing',
    title: 'سرپا و فعالم',
    subtitle: 'بیشتر روز سرپا و در حرکتم.',
    bars: 3,
  },
  {
    id: 'heavy_labor',
    title: 'کار فیزیکی سنگین',
    subtitle: 'تمام روز با بدنم کار می‌کنم.',
    bars: 4,
  },
]

export const MEAL_OPTIONS = [
  { id: '1-2', label: '۱ تا ۲' },
  { id: '3', label: '۳' },
  { id: '4-5', label: '۴ تا ۵' },
  { id: 'irregular', label: 'نامنظمه' },
]

export const DIET_OPTIONS = [
  { id: 'regular', label: 'معمولی' },
  { id: 'high_protein', label: 'پروتئین بالا' },
  { id: 'keto', label: 'کتوژنیک' },
  { id: 'fasting', label: 'فستینگ (ناشتایی)' },
  { id: 'vegetarian', label: 'گیاه‌خواری' },
  { id: 'low_carb', label: 'کم‌کربوهیدرات' },
]

export const FEELING_OPTIONS = [
  'اعتماد به نفس',
  'انرژی بیشتر',
  'خواب بهتر',
  'حال بهتر',
  'تمرکز',
  'قدرت',
  'سلامتی بلندمدت',
  'راضی از فرم بدنم',
  'احساس غرور',
  'نگرانی کمتر راجع به سلامتی',
]

export const FEELING_INSIGHTS = {
  'اعتماد به نفس': {
    action: 'دوباره با تمام وجود به خودت و بدنت باور پیدا کنی',
  },
  'انرژی بیشتر': {
    action: 'صبح‌ها سبک و باانرژی بیدار شی و طول روز خستگی حس نکنی',
  },
  'خواب بهتر': {
    action: 'شب‌ها خوابی عمیق و رها تجربه کنی تا بدنت کاملاً ریکاوری بشه',
  },
  'حال بهتر': {
    action: 'طراوت، شادابی و سبکی درونی رو تو تک‌تک لحظه‌هات حس کنی',
  },
  'تمرکز': {
    action: 'ذهنت شفاف و آروم بشه و بدون حواس‌پرتی روی کارهات متمرکز بمونی',
  },
  'قدرت': {
    action: 'حس توانمندی، صلابت و استقامت رو توی عضلاتت بسازی',
  },
  'سلامتی بلندمدت': {
    action: 'سرمایه‌گذاری مطمئنی روی تندرستی و سلامت سال‌های آینده‌ات بکنی',
  },
  'راضی از فرم بدنم': {
    action: 'وقتی جلوی آینه میری از تماشای فرم بدنت لذت ببری',
  },
  'احساس غرور': {
    action: 'به اراده پولادینت و قولی که به خودت دادی افتخار کنی',
  },
  'نگرانی کمتر راجع به سلامتی': {
    action: 'خیالت از چکاپ‌ها، مفاصل و سلامت عمومی بدنت کاملاً راحت باشه',
  },
}

export function synthesizeFeelings(feelings = []) {
  if (!feelings || feelings.length === 0) {
    return {
      sentence: 'می‌خوای با ساختن یه ریتم منظم، به بهترین حس و فرم بدنت برسی.',
      followUp: 'این، دلیل توئه. یادمون می‌مونه و قدم‌به‌قدم می‌سازیمش.',
    }
  }

  const items = feelings.slice(0, 3).map((f) => FEELING_INSIGHTS[f]?.action || f)
  let sentence = ''
  if (items.length === 1) {
    sentence = `می‌فهمم؛ تمام تمرکزمون رو می‌ذاریم تا ${items[0]}.`
  } else if (items.length === 2) {
    sentence = `کاملاً درکت می‌کنم؛ می‌خوای هم ${items[0]} و هم ${items[1]}.`
  } else {
    sentence = `می‌فهمم؛ هدفمون اینه که ${items[0]}، ${items[1]} و در نهایت ${items[2]}.`
  }

  return {
    sentence,
    followUp: 'این، دلیل توئه. یادمون می‌مونه و قدم‌به‌قدم با هم می‌سازیمش.',
  }
}

export const ALLERGY_ITEMS = [
  { id: 'gluten', label: 'گلوتن' },
  { id: 'dairy', label: 'لبنیات' },
  { id: 'nuts', label: 'آجیل' },
  { id: 'egg', label: 'تخم‌مرغ' },
  { id: 'seafood', label: 'غذای دریایی' },
  { id: 'none', label: 'هیچ‌کدوم' },
]

export function getGoalReaction(goal = 'lose_weight') {
  if (goal === 'gain_weight') {
    return {
      title: 'کمی قوی‌تر.',
      subtitle: 'هر روز، کمی بهتر.',
    }
  }
  if (goal === 'maintain') {
    return {
      title: 'متعادل و پایدار.',
      subtitle: 'هر روز، کمی بهتر.',
    }
  }
  return {
    title: 'کمی سبک‌تر.',
    subtitle: 'هر روز، کمی بهتر.',
  }
}

export const INTENSITY_OPTIONS = [
  {
    id: 'light',
    label: 'ملایم، برای شروع',
    desc: 'بدون خستگی شدید، تمرکز روی فرم و عادت',
  },
  {
    id: 'moderate',
    label: 'یه کم عرق کنم',
    desc: 'ریتم متعادل و بالا رفتن ضربان قلب',
  },
  {
    id: 'challenging',
    label: 'یه کم چالشی',
    desc: 'فشار هدفمند روی عضلات و چالش واقعی',
  },
]

export const TIME_OPTIONS = [
  { id: 'never', label: 'هیچ‌وقت', blurPx: 26, opacity: 0.5 },
  { id: 'more_than_3_years', label: 'بیشتر از ۳ سال پیش', blurPx: 18, opacity: 0.65 },
  { id: '1_to_3_years', label: '۱ تا ۳ سال پیش', blurPx: 10, opacity: 0.82 },
  { id: 'less_than_1_year', label: 'کمتر از ۱ سال پیش', blurPx: 4, opacity: 0.94 },
  { id: 'now', label: 'همین حالا', blurPx: 0, opacity: 1 },
]

export const MINDSET_STATEMENTS = [
  {
    id: 'exercise_selection',
    text: 'انتخاب حرکت مناسب برای خودم برام سخته.',
  },
  {
    id: 'boring_quitting',
    text: 'تمرین‌ها رو سخت یا خسته‌کننده می‌بینم و راحت ول می‌کنم.',
  },
  {
    id: 'losing_motivation',
    text: 'وقتی نتیجه رو نمی‌بینم، انگیزه‌ام می‌پره.',
  },
]

export const OBSTACLE_OPTIONS = [
  'وقت ندارم',
  'انگیزه‌ام زود می‌پره',
  'نمی‌دونم از کجا شروع کنم',
  'گوشی و حواس‌پرتی',
  'هوس و بی‌برنامگی',
  'تنهایی سخته',
]

export const OCCUPATION_OPTIONS = [
  { id: 'student', label: 'دانش‌آموز یا دانشجو' },
  { id: 'desk_job', label: 'کارمند پشت میز' },
  { id: 'physical_job', label: 'کار ایستاده یا فیزیکی' },
  { id: 'business_owner', label: 'صاحب کسب‌وکار' },
  { id: 'homemaker', label: 'خانه‌دار' },
  { id: 'shift_worker', label: 'شیفتی' },
  { id: 'retired', label: 'بازنشسته' },
  { id: 'job_seeker', label: 'دنبال فرصت تازه‌ام' },
  { id: 'life_transition', label: 'مرحلهٔ تازه‌ای از زندگی' },
  { id: 'other', label: 'یه چیز دیگه' },
]

export const PACE_PRESETS = [
  {
    id: 'slow',
    grams: 250,
    label: 'آروم',
    icon: 'feet',
    months: 18,
    calories: 4400,
    desc: 'بسیار راحت و ملایم، برای کسانی که می‌خوان آهسته و بدون فشار پیش برن.',
  },
  {
    id: 'recommended',
    grams: 500,
    label: 'پیشنهادی',
    icon: 'walk',
    months: 10,
    calories: 4100,
    desc: 'تعادل خوبی بین سرعت و راحتیه؛ برای بیشتر آدم‌ها بهترین انتخابه.',
  },
  {
    id: 'fast',
    grams: 800,
    label: 'سریع',
    icon: 'bolt',
    months: 6,
    calories: 3700,
    desc: 'نتیجه سریع‌تر، به تعهد و دقت بالاتری در رژیم غذایی نیاز داره.',
  },
]

export const JOURNEY_OPTIONS = [
  {
    id: 'never_achieved',
    title: 'هیچ‌وقت به نتیجه نرسیدم',
    curve: 'M 42 165 C 110 160, 210 152, 326 150',
    colorGrad: 'gradNever',
    dotY: 150,
    bubblePos: { x: 44, y: 140 },
    reaction: {
      title: 'این بار قفلش رو می‌شکنیم.',
      subtitle: 'وقتی تمرین با ریتم و توان خودت پیش بره، نتیجه موندگار می‌شه.',
    },
    face: 'grumpy',
  },
  {
    id: 'reached_lost',
    title: 'رسیدم، ولی دوباره از دست دادم',
    curve: 'M 42 165 C 110 145, 155 42, 185 40 C 210 42, 255 130, 326 168',
    colorGrad: 'gradLost',
    dotY: 168,
    bubblePos: { x: 44, y: 138 },
    reaction: {
      title: 'رسیدن یه چیزه، نگه‌داشتن یه چیز دیگه.',
      subtitle: 'این بار نگه‌داشتنش رو هم برنامه‌ریزی می‌کنیم.',
    },
    face: 'sweat',
  },
  {
    id: 'was_strong',
    title: 'قوی بودم، ولی الان نه',
    curve: 'M 42 68 C 110 85, 210 140, 326 168',
    colorGrad: 'gradWasStrong',
    dotY: 168,
    bubblePos: { x: 44, y: 44 },
    reaction: {
      title: 'بدنت حافظه فوق‌العاده‌ای داره.',
      subtitle: 'عضله‌ها و قدرتت خیلی زودتر از چیزی که فکر کنی برمی‌گردن.',
    },
    face: 'wink',
  },
  {
    id: 'reached_want_more',
    title: 'رسیدم و بیشتر می‌خوام',
    curve: 'M 42 165 C 120 155, 200 110, 326 42',
    colorGrad: 'gradMore',
    dotY: 42,
    bubblePos: { x: 44, y: 140 },
    reaction: {
      title: 'اشتهای پیشرفت یعنی روحیه قهرمانی.',
      subtitle: 'سطح جدیدی از قدرت و زیبایی رو با هم می‌سازیم.',
    },
    face: 'excited',
  },
]

export const TARGET_MUSCLES = [
  {
    id: 'abs',
    label: 'شکم',
    iconPath: (
      <path
        d="M 14 6 C 14 6, 26 6, 26 6 C 28 6, 30 10, 30 20 C 30 30, 28 34, 26 34 L 14 34 C 12 34, 10 30, 10 20 C 10 10, 12 6, 14 6 Z M 20 8 L 20 32 M 13 14 L 27 14 M 13 20 L 27 20 M 13 26 L 27 26"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    ),
  },
  {
    id: 'chest',
    label: 'سینه',
    iconPath: (
      <path
        d="M 6 16 C 10 10, 16 10, 20 15 C 24 10, 30 10, 34 16 C 35 24, 26 30, 20 28 C 14 30, 5 24, 6 16 Z M 20 15 L 20 28 M 10 19 Q 15 23 19 21 M 30 19 Q 25 23 21 21"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    ),
  },
  {
    id: 'legs',
    label: 'پا',
    iconPath: (
      <path
        d="M 12 6 L 14 20 L 12 34 M 28 6 L 26 20 L 28 34 M 14 18 C 18 20, 22 20, 26 18 M 12 26 C 16 28, 16 32, 11 34 M 28 26 C 24 28, 24 32, 29 34"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    ),
  },
  {
    id: 'all',
    label: 'کل بدن',
    iconPath: (
      <g>
        <circle cx="20" cy="9" r="4.5" stroke="currentColor" strokeWidth="2" fill="none" />
        <path
          d="M 11 16 L 20 17 L 29 16 M 20 17 L 20 26 M 20 26 L 14 35 M 20 26 L 26 35"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="20" r="14" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" fill="none" />
      </g>
    ),
  },
  {
    id: 'arms',
    label: 'بازو',
    iconPath: (
      <path
        d="M 8 26 C 8 20, 12 14, 18 14 C 24 14, 26 18, 28 20 C 31 16, 33 16, 32 23 C 31 28, 26 31, 20 31 C 13 31, 8 29, 8 26 Z M 16 16 C 19 12, 25 13, 27 18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    ),
  },
  {
    id: 'glutes',
    label: 'باسن',
    iconPath: (
      <path
        d="M 10 14 C 10 24, 18 28, 20 27 C 22 28, 30 24, 30 14 C 30 10, 24 8, 20 9 C 16 8, 10 10, 10 14 Z M 20 9 L 20 27 M 13 18 Q 17 22 20 20 M 27 18 Q 23 22 20 20"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    ),
  },
  {
    id: 'shoulders_back',
    label: 'سرشانه و پشت',
    iconPath: (
      <path
        d="M 6 15 C 10 10, 16 12, 20 14 C 24 12, 30 10, 34 15 C 32 22, 26 27, 20 28 C 14 27, 8 22, 6 15 Z M 11 14 L 14 24 M 29 14 L 26 24 M 20 14 L 20 28"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    ),
  },
]

export function getMusclesSynthesis(selected = ['all']) {
  if (!selected || selected.length === 0 || selected.includes('all')) {
    return {
      title: 'رشد و تعادل یکدست تمام عضلات',
      subtitle: 'ترکیب حرکات چندمفصلی برای فرم‌دهی و قدرت کامل سراسر بدن.',
    }
  }

  const map = {
    abs: 'میان‌تنه و شکم',
    chest: 'عضلات سینه',
    legs: 'پاها و ران',
    arms: 'بازو و ساعد',
    glutes: 'عضلات باسن و پشت پا',
    shoulders_back: 'سرشانه و زیربغل',
  }

  if (selected.length === 1) {
    const name = map[selected[0]] || 'این بخش'
    return {
      title: `تمرکز ویژه روی ${name}`,
      subtitle: `تعداد ست‌ها و تنوع حرکتی اختصاصی برای رسیدن به اوج فرم ${name}.`,
    }
  }

  const name1 = map[selected[0]] || selected[0]
  const name2 = map[selected[1]] || selected[1]
  return {
    title: `اولویت: ${name1} و ${name2}`,
    subtitle: 'تمریناتی متمرکز و هماهنگ در این دو بخش برای تقارن و قدرت بدنی ایده‌آل.',
  }
}

export const TARGET_PHYSIQUES = [
  {
    id: 'lean',
    title: 'لاغر و باریک',
    fatRange: '۸ تا ۱۱ ٪',
    fatPct: 10,
    widthScale: 0.85,
    muscleDef: 1,
  },
  {
    id: 'athletic',
    title: 'متناسب و فیت',
    fatRange: '۱۰ تا ۱۳ ٪',
    fatPct: 12,
    widthScale: 0.95,
    muscleDef: 2,
  },
  {
    id: 'muscular',
    title: 'عضلانی',
    fatRange: '۱۲ تا ۱۵ ٪',
    fatPct: 14,
    widthScale: 1.05,
    muscleDef: 3,
  },
  {
    id: 'heavy_muscle',
    title: 'حجیم و قدرتی',
    fatRange: '۱۵ تا ۱۸ ٪',
    fatPct: 17,
    widthScale: 1.18,
    muscleDef: 4,
  },
]

export const REWARD_OPTIONS = [
  {
    id: 'trip',
    title: 'سفر یا تفریح خاص',
    type: 'trip',
  },
  {
    id: 'gift',
    title: 'هدیه‌ای که مدتیه می‌خوام بخرم',
    type: 'gift',
  },
  {
    id: 'clothes',
    title: 'لباس جدید با سایز دلخواهم',
    type: 'clothes',
  },
  {
    id: 'party',
    title: 'یک جشن یا شام عالی با دوستان',
    type: 'party',
  },
]

export const WORKOUT_DAYS_FEEDBACK = {
  1: 'یه شروع ملایم؛ برای جا افتادن عادت ورزش در هفته عالیه.',
  2: 'شروع حساب‌شده؛ دو روز در هفته پایه قدرتت رو محکم می‌کنه.',
  3: 'تعادل طلایی! ۳ روز در هفته بهترین ریتم برای نتیجه پایدار و انرژی بالاست.',
  4: 'ریتم عالی و منظم؛ ۴ روز در هفته سرعت عضله‌سازی و چربی‌سوزی رو بالا می‌بره.',
  5: 'اراده فولادی! ۵ روز در هفته برای پیشرفت سریع و فوق‌العاده.',
  6: 'تعهد قهرمانانه! ۶ روز تمرین جدی همراه با ریکاوری دقیق و منظم.',
  7: 'آمادگی بی‌نهایت! هر روز با ترکیبی از تمرین، کشش و استراحت فعال.',
}

export function getDurationInsight(duration = 60) {
  if (duration <= 30) {
    return {
      tag: 'وقت فشرده و متمرکز',
      title: 'کوتاه، سریع و پربازده.',
      subtitle: 'تمرینات پرشدت متناوب؛ بدون اتلاف وقت حتی برای یک ثانیه.',
    }
  }
  if (duration <= 45) {
    return {
      tag: 'تعادل هوشمند',
      title: '۴۵ دقیقه طلایی و دقیق.',
      subtitle: 'فرصت عالی برای گرم‌کردن استاندارد و ست‌های اصلی پرفشار.',
    }
  }
  if (duration <= 75) {
    return {
      tag: 'وقت زیاده',
      title: 'یه ساعت کامل، جدی می‌گیریم.',
      subtitle: 'گرم‌کردن، تمرین اصلی و ریکاوری. هر سه جا می‌شن.',
    }
  }
  return {
    tag: 'تعهد حرفه‌ای',
    title: 'جلسه تمرینی کامل و همه‌جانبه.',
    subtitle: 'تمرین سنگین، تکنیک‌های پیشرفته و کشش‌های عمیق پایان تمرین.',
  }
}
