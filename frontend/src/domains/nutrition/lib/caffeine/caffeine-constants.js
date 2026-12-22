/* Static caffeine thresholds, settings, drink kinds, and drink catalogue. */
export const SLEEP_THRESHOLD_MG = 50.0

export const CAFFEINE_REACTIONS = [
  { id: 'focus', labelFa: 'تمرکز عالی', labelEn: 'Sharp Focus', icon: 'bolt', tone: 'emerald' },
  { id: 'calm', labelFa: 'انرژی ملایم', labelEn: 'Smooth Energy', icon: 'sparkles', tone: 'coffee' },
  { id: 'jitters', labelFa: 'تپش / لرزش', labelEn: 'Jitters', icon: 'flame', tone: 'amber' },
  { id: 'crash', labelFa: 'افت انرژی', labelEn: 'Crash', icon: 'moon', tone: 'rose' },
]

export const DEFAULT_CAFFEINE_SETTINGS = {
  bedtime: 23 * 60 + 30, // 23:30 in minutes
  wakeTime: 7 * 60,      // 07:00 in minutes
  bufferHours: 8,        // 8 hours before bedtime
  halfLifeHours: 5.5,    // CDC reference midpoint (5-6h)
  dailyGoal: 200,        // Conservative daily cap (mg)
  preWorkoutTarget: 200, // Ergogenic booster standard dose (mg)
}

export const CAFFEINE_KINDS = {
  coffee: { id: 'coffee', labelFa: 'قهوه', labelEn: 'Coffee', color: '#A77450', icon: 'coffee' },
  tea: { id: 'tea', labelFa: 'چای', labelEn: 'Tea', color: '#729382', icon: 'cup' },
  energy: { id: 'energy', labelFa: 'انرژی‌زا', labelEn: 'Energy Drink', color: '#E6AB51', icon: 'bolt' },
  pre_workout: { id: 'pre_workout', labelFa: 'پمپ / مکمل قبل تمرین', labelEn: 'Pre-Workout', color: '#D97706', icon: 'dumbbell' },
  soda: { id: 'soda', labelFa: 'نوشابه / کولا', labelEn: 'Soda', color: '#739CC9', icon: 'drop' },
  other: { id: 'other', labelFa: 'سایر / شکلات', labelEn: 'Other', color: '#AA90BE', icon: 'sparkles' },
}

export const DEFAULT_CAFFEINE_DRINKS = [
  {
    id: 'espresso',
    name: 'اسپرسو',
    enName: 'Espresso Single',
    kind: 'coffee',
    serving: 'یک شات · ۳۰ میلی‌لیتر',
    mg: 60,
    popular: true,
  },
  {
    id: 'double_espresso',
    name: 'دبل اسپرسو (دوپیو)',
    enName: 'Double Espresso',
    kind: 'coffee',
    serving: 'دو شات · ۶۰ میلی‌لیتر',
    mg: 120,
    popular: true,
  },
  {
    id: 'latte',
    name: 'لاته / کاپوچینو',
    enName: 'Latte / Cappuccino',
    kind: 'coffee',
    serving: 'یک لیوان · یک شات',
    mg: 60,
    kcal: 120,
    protein: 6,
    carbs: 10,
    fat: 6,
    sugar: 9,
    popular: true,
  },
  {
    id: 'brew',
    name: 'قهوه دمی / فرانسه / V60',
    enName: 'Filter / Brewed Coffee',
    kind: 'coffee',
    serving: 'یک ماگ · ۲۴۰ میلی‌لیتر',
    mg: 95,
    popular: true,
  },
  {
    id: 'americano',
    name: 'آمریکانو',
    enName: 'Americano',
    kind: 'coffee',
    serving: 'یک لیوان · ۲ شات',
    mg: 120,
    popular: false,
  },
  {
    id: 'pre_workout',
    name: 'پمپ / مکمل قبل تمرین (Pre-Workout)',
    enName: 'Pre-Workout Booster',
    kind: 'pre_workout',
    serving: 'یک اسکوپ استاندارد',
    mg: 200,
    popular: true,
  },
  {
    id: 'tea_black',
    name: 'چای سیاه',
    enName: 'Black Tea',
    kind: 'tea',
    serving: 'یک فنجان · ۲۴۰ میلی‌لیتر',
    mg: 47,
    popular: true,
  },
  {
    id: 'tea_green',
    name: 'چای سبز',
    enName: 'Green Tea',
    kind: 'tea',
    serving: 'یک فنجان · ۲۴۰ میلی‌لیتر',
    mg: 25,
    popular: false,
  },
  {
    id: 'energy',
    name: 'نوشیدنی انرژی‌زا',
    enName: 'Energy Drink',
    kind: 'energy',
    serving: 'یک قوطی · ۲۵۰ میلی‌لیتر',
    mg: 80,
    kcal: 112,
    carbs: 27,
    sugar: 27,
    popular: true,
  },
  {
    id: 'cola',
    name: 'نوشابه کولا',
    enName: 'Cola',
    kind: 'soda',
    serving: 'یک قوطی · ۳۳۰ میلی‌لیتر',
    mg: 35,
    kcal: 139,
    carbs: 35,
    sugar: 35,
    popular: false,
  },
  {
    id: 'dark_chocolate',
    name: 'شکلات تلخ',
    enName: 'Dark Chocolate',
    kind: 'other',
    serving: 'یک سهم · ۳۰ گرم',
    kcal: 170,
    protein: 2.2,
    carbs: 13,
    fat: 12,
    sugar: 7,
    fiber: 3.1,
    mg: 20,
    popular: false,
  },
  {
    id: 'decaf',
    name: 'قهوه بدون کافئین (Decaf)',
    enName: 'Decaf Coffee',
    kind: 'coffee',
    serving: 'یک فنجان · ۲۴۰ میلی‌لیتر',
    mg: 5,
    popular: false,
  },
  {
    id: 'custom',
    name: 'مورد سفارشی / دلخواه',
    enName: 'Custom Drink / Pill',
    kind: 'other',
    serving: 'یک وعده',
    mg: 100,
    popular: false,
  },
]
