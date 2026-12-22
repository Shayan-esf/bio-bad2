/* Relief catalogue, supplements, companions, and default cycle logs for Womens Health. */
import { womensAsset } from './womens-model.js'
export const RELIEF_CATALOGUE = {
  heat: {
    id: 'heat',
    icon: 'flame',
    title: 'گرمای موضعی روی شکم',
    detail: 'کیسه‌ی آب گرم یا پد گرم، حدود ۴۰ درجه. در مطالعات، اثرش با ایبوپروفن قابل مقایسه بوده.',
    minutes: 20,
    strength: 'شواهد قوی'
  },
  walk: {
    id: 'walk',
    icon: 'walk',
    title: 'پیاده‌روی سبک',
    detail: 'بیست دقیقه راه رفتن، گردش خون لگن را بهتر می‌کند و درد را محسوس کم می‌کند.',
    minutes: 20,
    strength: 'شواهد قوی'
  },
  breath: {
    id: 'breath',
    icon: 'moon',
    title: 'تنفس ۴-۷-۸',
    detail: 'چهار شماره دم، هفت نگه‌داشتن، هشت بازدم. چهار دور کافی است تا ضربان پایین بیاید.',
    minutes: 3,
    strength: 'آرام‌سازی سریع'
  },
  stretch: {
    id: 'stretch',
    icon: 'stretch',
    title: 'کشش کمر و لگن',
    detail: 'حالت کودک و پیچش نشسته؛ روی گرفتگی کمر همان روز اثر می‌گذارد.',
    minutes: 8,
    strength: 'کمک‌کننده'
  },
  hydrate: {
    id: 'hydrate',
    icon: 'drop',
    title: 'آب و نمک کافی',
    detail: 'کم‌آبی سردرد و گرفتگی را بدتر می‌کند؛ دو لیوان آب همین حالا.',
    minutes: 2,
    strength: 'کمک‌کننده'
  },
  sleep: {
    id: 'sleep',
    icon: 'bed',
    title: 'نیم‌ساعت زودتر خوابیدن',
    detail: 'در روزهای سخت، خواب مؤثرترین کاری است که برای فردا می‌شود کرد.',
    minutes: 30,
    strength: 'شواهد قوی'
  },
  rest: {
    id: 'rest',
    icon: 'rest',
    title: 'یک کار را از امروز بردار',
    detail: 'ظرفیت امروز کمتر است. جابه‌جا کردن یک کار، عقب افتادن نیست.',
    minutes: 1,
    strength: 'مراقبت از خود'
  }
}

export function getReliefFor(phaseKey, loadId = 'normal') {
  switch (loadId) {
    case 'easy':
    case 'fine':
      return [RELIEF_CATALOGUE.walk, RELIEF_CATALOGUE.hydrate]
    case 'normal':
    case 'manageable':
      if (phaseKey === 'period') return [RELIEF_CATALOGUE.heat, RELIEF_CATALOGUE.walk, RELIEF_CATALOGUE.hydrate]
      if (phaseKey === 'pms') return [RELIEF_CATALOGUE.walk, RELIEF_CATALOGUE.breath, RELIEF_CATALOGUE.sleep]
      return [RELIEF_CATALOGUE.walk, RELIEF_CATALOGUE.breath]
    case 'hard':
      if (phaseKey === 'period') return [RELIEF_CATALOGUE.heat, RELIEF_CATALOGUE.stretch, RELIEF_CATALOGUE.breath, RELIEF_CATALOGUE.sleep]
      if (phaseKey === 'pms') return [RELIEF_CATALOGUE.breath, RELIEF_CATALOGUE.walk, RELIEF_CATALOGUE.sleep, RELIEF_CATALOGUE.rest]
      return [RELIEF_CATALOGUE.breath, RELIEF_CATALOGUE.stretch, RELIEF_CATALOGUE.sleep]
    case 'rough':
      return [RELIEF_CATALOGUE.heat, RELIEF_CATALOGUE.rest, RELIEF_CATALOGUE.breath, RELIEF_CATALOGUE.sleep]
    default:
      return [RELIEF_CATALOGUE.walk, RELIEF_CATALOGUE.hydrate]
  }
}

export const SUPPLEMENTS_DATA = {
  iron: {
    id: 'iron',
    name: 'آهن',
    dose: '۱۸ میلی‌گرم',
    when: 'صبح، ناشتا یا با صبحانه',
    why: 'خونریزی هر ماه ذخیره‌ی آهن را کم می‌کند؛ خستگی نیمه‌ی اول چرخه اغلب از همین‌جاست.',
    caution: 'با ویتامین ث بخور. چای، قهوه و لبنیات تا دو ساعت جذبش را به‌شدت کم می‌کنند.',
    icon: 'drop',
    color: '#FF4D6D',
    core: true
  },
  magnesium: {
    id: 'magnesium',
    name: 'منیزیم گلایسینات',
    dose: '۳۰۰ میلی‌گرم',
    when: 'شب، یک ساعت پیش از خواب',
    why: 'روی گرفتگی عضلانی، سردرد و کیفیت خواب اثر مستقیم دارد.',
    caution: 'شکل گلایسینات را انتخاب کن؛ اکسید منیزیم بیشتر ملین است تا مکمل.',
    icon: 'moon',
    color: '#8B5CF6',
    core: true
  },
  omega3: {
    id: 'omega3',
    name: 'امگا-۳',
    dose: '۱۰۰۰ میلی‌گرم',
    when: 'همراه وعده غذایی چرب',
    why: 'پروستاگلاندین‌ها را کم می‌کند — همان چیزی که درد قاعدگی را می‌سازد.',
    icon: 'drop',
    color: '#00B4D8',
    core: true
  },
  ginger: {
    id: 'ginger',
    name: 'عصاره زنجبیل',
    dose: '۲۵۰ میلی‌گرم، ۴ بار',
    when: 'همراه غذا',
    why: 'در مطالعات، برای درد قاعدگی به اندازه‌ی مسکن‌های رایج مؤثر بوده.',
    icon: 'coffee',
    color: '#FFB703',
    core: false
  },
  vitamin_d: {
    id: 'vitamin_d',
    name: 'ویتامین D3',
    dose: '۱۰۰۰ تا ۲۰۰۰ واحد',
    when: 'همراه وعده ناهار یا شام',
    why: 'کمبودش در ایران بسیار شایع است و روی خلق، خواب و شدت PMS اثر می‌گذارد.',
    caution: 'همراه یک وعده‌ی چرب بخور؛ محلول در چربی است.',
    icon: 'sun',
    color: '#FFB703',
    core: true
  },
  zinc: {
    id: 'zinc',
    name: 'روی (زینک)',
    dose: '۱۵ میلی‌گرم',
    when: 'همراه غذا',
    why: 'روی پوست و آکنه‌ی هورمونی این روزها اثر دارد.',
    icon: 'sparkles',
    color: '#00B4D8',
    core: false
  },
  calcium: {
    id: 'calcium',
    name: 'کلسیم',
    dose: '۶۰۰ میلی‌گرم',
    when: 'عصر یا شب',
    why: 'قوی‌ترین شواهد بین مکمل‌های PMS را دارد — نفخ، خلق و درد را کم می‌کند.',
    caution: 'با آهن هم‌زمان نخور؛ سر جذب با هم رقابت می‌کنند.',
    icon: 'shield',
    color: '#10B981',
    core: true
  },
  b6: {
    id: 'b6',
    name: 'ویتامین B6',
    dose: '۵۰ میلی‌گرم',
    when: 'همراه غذا',
    why: 'یکی از معدود مکمل‌هایی است که برای علائم خلقی PMS شواهد خوبی دارد.',
    caution: 'بیش از ۱۰۰ میلی‌گرم در روز طولانی‌مدت نخور.',
    icon: 'bolt',
    color: '#8B5CF6',
    core: true
  },
  primrose: {
    id: 'primrose',
    name: 'روغن گل مغربی',
    dose: '۱۰۰۰ میلی‌گرم',
    when: 'همراه غذا',
    why: 'برای حساسیت و درد سینه در روزهای پیش از پریود.',
    icon: 'flower',
    color: '#FF7F8F',
    core: false
  },
  folate: {
    id: 'folate',
    name: 'فولیک اسید',
    dose: '۴۰۰ میکروگرم',
    when: 'صبح روزانه',
    why: 'باید دست‌کم سه ماه پیش از بارداری شروع شود — اثرش در هفته‌های اولی است که هنوز خبر نداری.',
    icon: 'heart',
    color: '#00B4D8',
    core: true
  },
  iron_prenatal: {
    id: 'iron_prenatal',
    name: 'آهن بارداری',
    dose: '۲۷ میلی‌گرم',
    when: 'صبح با آب پرتقال',
    why: 'حجم خون در بارداری تا نیمی بیشتر می‌شود و نیاز آهن با آن بالا می‌رود.',
    caution: 'با ویتامین ث بخور، جدا از کلسیم و لبنیات.',
    icon: 'drop',
    color: '#FF4D6D',
    core: true
  },
  dha: {
    id: 'dha',
    name: 'DHA جنین',
    dose: '۲۰۰ میلی‌گرم',
    when: 'همراه ناهار',
    why: 'برای رشد مغز و شبکیه‌ی جنین، مخصوصاً در سه‌ماهه‌ی دوم و سوم.',
    icon: 'sparkles',
    color: '#00B4D8',
    core: true
  },
  iodine: {
    id: 'iodine',
    name: 'ید',
    dose: '۱۵۰ میکروگرم',
    when: 'همراه وعده غذایی',
    why: 'برای تیروئید مادر و رشد عصبی جنین لازم است.',
    icon: 'shield',
    color: '#10B981',
    core: false
  }
}

export function getSupplementsFor(phaseKey, mode = 'track') {
  if (mode === 'pregnant') {
    return [
      SUPPLEMENTS_DATA.folate,
      SUPPLEMENTS_DATA.iron_prenatal,
      SUPPLEMENTS_DATA.dha,
      SUPPLEMENTS_DATA.vitamin_d,
      SUPPLEMENTS_DATA.iodine
    ]
  }

  let base = []
  switch (phaseKey) {
    case 'period':
      base = [SUPPLEMENTS_DATA.iron, SUPPLEMENTS_DATA.magnesium, SUPPLEMENTS_DATA.omega3, SUPPLEMENTS_DATA.ginger]
      break
    case 'follicular':
      base = [SUPPLEMENTS_DATA.vitamin_d, SUPPLEMENTS_DATA.iron, SUPPLEMENTS_DATA.omega3]
      break
    case 'ovulation':
      base = [SUPPLEMENTS_DATA.vitamin_d, SUPPLEMENTS_DATA.zinc, SUPPLEMENTS_DATA.omega3]
      break
    case 'luteal':
      base = [SUPPLEMENTS_DATA.magnesium, SUPPLEMENTS_DATA.calcium, SUPPLEMENTS_DATA.b6, SUPPLEMENTS_DATA.vitamin_d]
      break
    case 'pms':
      base = [SUPPLEMENTS_DATA.calcium, SUPPLEMENTS_DATA.b6, SUPPLEMENTS_DATA.magnesium, SUPPLEMENTS_DATA.primrose]
      break
    default:
      base = [SUPPLEMENTS_DATA.vitamin_d, SUPPLEMENTS_DATA.omega3]
  }

  if (mode === 'conceive') {
    return [SUPPLEMENTS_DATA.folate, ...base]
  }
  return base
}

export const RELIEF_ACTIONS = [
  { id: 'heat_pack', label: 'کمپرس یا کیسه آب گرم', icon: 'zap' },
  { id: 'hot_shower', label: 'دوش آب گرم', icon: 'droplet' },
  { id: 'herbal_tea', label: 'دمنوش بابونه یا زنجبیل', icon: 'coffee' },
  { id: 'gentle_walk', label: 'پیاده‌روی بسیار آرام', icon: 'activity' },
  { id: 'breathing', label: 'تنفس ۴-۷-۸ و استراحت', icon: 'moon' }
]

export const SHARE_SCOPES = [
  { id: 'phase', label: 'فاز و روز چرخه', desc: 'مشاهده فاز جاری و روز چرخه', defaultOn: true },
  { id: 'prediction', label: 'پیش‌بینی زمان پریود', desc: 'مشاهده روز شروع پریود بعدی', defaultOn: true },
  { id: 'symptoms', label: 'علائم ثبت‌شده', desc: 'علائم جسمی، خلقی و سطح انرژی', defaultOn: true },
  { id: 'notes', label: 'یادداشت‌های آزاد شخصی', desc: 'متن یادداشت‌های روزانه', defaultOn: false }
]

export const MOCK_COMPANIONS = [
  { id: 'partner', name: 'امیر', relation: 'همسر', scopes: ['phase', 'prediction'], pending: false },
  { id: 'maman', name: 'مامان آذر', relation: 'مادر', avatar: womensAsset('avatar-maman.png'), scopes: ['phase', 'prediction', 'symptoms'], pending: false },
  { id: 'sara', name: 'سارا', relation: 'دوست', scopes: ['phase'], pending: true }
]

export const MOCK_FRIENDS = [
  {
    id: 'niloofar',
    name: 'نیلوفر',
    relation: 'دوست',
    day: 2,
    cycleLength: 28,
    phase: 'period',
    phaseName: 'پریود',
    scopes: ['phase', 'prediction', 'symptoms'],
    symptoms: ['درد شکم', 'خستگی']
  },
  {
    id: 'shima',
    name: 'شیما',
    relation: 'خواهر',
    day: 25,
    cycleLength: 29,
    phase: 'pms',
    phaseName: 'PMS',
    scopes: ['phase', 'prediction'],
    symptoms: []
  },
  {
    id: 'maryam',
    name: 'مریم',
    relation: 'همکار',
    day: 13,
    cycleLength: 28,
    phase: 'ovulation',
    phaseName: 'تخمک‌گذاری',
    scopes: ['phase'],
    symptoms: []
  }
]

export const DEFAULT_CYCLE_LOGS = [
  {
    id: 'log_today',
    date: '۱۵ مرداد',
    day: 2,
    answers: {
      bleeding: ['medium'],
      color: ['light'],
      physical: ['cramps', 'fatigue'],
      mood: ['low'],
      pain: ['3'],
      energy: ['2'],
      meds: ['painkiller', 'iron']
    },
    note: 'صبح دل‌درد داشتم، با مسکن بهتر شد.',
    symptomCount: 9
  },
  {
    id: 'log_3',
    date: '۱۲ شهریور',
    day: 24,
    answers: {
      physical: ['bloating', 'headache'],
      mood: ['irritable'],
      discharge: ['creamy']
    },
    note: 'عصر سردرد گرفتم، احتمالاً کم‌آبی.',
    symptomCount: 4
  },
  {
    id: 'log_2',
    date: '۹ شهریور',
    day: 21,
    answers: {
      physical: ['fatigue'],
      mood: ['low', 'anxious']
    },
    note: '',
    symptomCount: 3
  },
  {
    id: 'log_1',
    date: '۲ شهریور',
    day: 14,
    answers: {
      physical: ['none'],
      mood: ['happy', 'focused'],
      discharge: ['eggwhite']
    },
    note: 'انرژی خیلی خوب بود، رکورد اسکات زدم.',
    symptomCount: 4
  }
]

