export const BODY_PARTS_LIST = [
  { id: 'chest', label: 'سینه', defaultTg: 'pectorals' },
  { id: 'back', label: 'پشت و زیربغل', defaultTg: 'lats' },
  { id: 'shoulders', label: 'سرشانه و دلتوئید', defaultTg: 'delts' },
  { id: 'arms', label: 'بازو (جلو و پشت)', defaultTg: 'biceps' },
  { id: 'legs', label: 'پا و باسن', defaultTg: 'quads' },
  { id: 'core', label: 'شکم و فیله', defaultTg: 'abs' },
  { id: 'cardio', label: 'کاردیو و تمرینات تنفسی', defaultTg: 'cardiovascular system' },
]

export const TARGET_MUSCLE_OPTIONS = {
  chest: [
    { id: 'pectorals', label: 'سینه کامل (Pectorals)' },
    { id: 'upper chest', label: 'بالا سینه (Clavicular)' },
    { id: 'lower chest', label: 'زیر سینه (Sternal/Costal)' },
  ],
  back: [
    { id: 'lats', label: 'زیربغل / لاتیسیموس (Lats)' },
    { id: 'upper back', label: 'بخش بالایی پشت / رومبوئید' },
    { id: 'traps', label: 'کول / ذوزنقه‌ای (Traps)' },
    { id: 'spine', label: 'فیله و راست‌کننده ستون فقرات' },
  ],
  shoulders: [
    { id: 'delts', label: 'سرشانه عمومی (Deltoids)' },
    { id: 'anterior deltoid', label: 'دلتوئید قدامی / جلوی سرشانه' },
    { id: 'lateral deltoid', label: 'دلتوئید جانبی / سرشانه بغل' },
    { id: 'posterior deltoid', label: 'دلتوئید خلفی / پشت سرشانه' },
  ],
  arms: [
    { id: 'biceps', label: 'جلو بازو (Biceps)' },
    { id: 'triceps', label: 'پشت بازو (Triceps)' },
    { id: 'brachialis', label: 'براکیالیس (Brachialis)' },
    { id: 'forearms', label: 'ساعد (Forearms)' },
  ],
  legs: [
    { id: 'quads', label: 'چهارسر ران (Quads)' },
    { id: 'hamstrings', label: 'پشت پا / همسترینگ (Hamstrings)' },
    { id: 'glutes', label: 'باسن / سرینی (Glutes)' },
    { id: 'calves', label: 'ساق پا (Calves)' },
    { id: 'adductors', label: 'داخل ران (Adductors)' },
    { id: 'abductors', label: 'خارج ران (Abductors)' },
  ],
  core: [
    { id: 'abs', label: 'راست شکمی / سیکس‌پک (Abs)' },
    { id: 'obliques', label: 'مورب شکمی / پهلوها (Obliques)' },
    { id: 'core', label: 'عضلات مرکزی عمقی (Core)' },
    { id: 'lower back', label: 'گودی کمر / فیله' },
  ],
  cardio: [
    { id: 'cardiovascular system', label: 'سیستم قلبی‌عروقی و تنفسی' },
  ],
}

export const EQUIPMENT_OPTIONS = [
  { id: 'dumbbell', label: 'دمبل' },
  { id: 'barbell', label: 'هالتر' },
  { id: 'cable', label: 'سیم‌کش' },
  { id: 'leverage machine', label: 'دستگاه اهرمی / ماشینی' },
  { id: 'smith machine', label: 'دستگاه اسمیت' },
  { id: 'body weight', label: 'وزن بدن' },
  { id: 'kettlebell', label: 'کتل‌بل' },
  { id: 'band', label: 'کش مقاومتی' },
  { id: 'ez barbell', label: 'هالتر EZ' },
]

export const createCustomExerciseDraft = () => ({
  name: '',
  nameEn: '',
  bp: 'chest',
  tg: 'pectorals',
  primaries: ['pectorals'],
  secondaries: [],
  eq: 'dumbbell',
  mediaType: 'url',
  gifUrl: '',
  cues: [''],
  mistakes: [''],
  tempo: '3-0-1-0',
  rest: 90,
  desc: '',
})
