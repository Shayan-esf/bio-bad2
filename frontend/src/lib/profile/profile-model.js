// BioPad User Profile Model & Physiological Data Alignment
// Modeled after Delband Profile Architecture (lib/features/profile/profile_store.dart)

import { toPersianDigits } from '../i18n/persian-date.js'

export const DEFAULT_PROFILE = {
  fullName: '',
  phone: '',
  email: '',
  birthDate: '',
  gender: '', // '' | 'male' | 'female' | 'other'
  heightCm: null,
  weightKg: null,
  bloodType: '',
  goal: '', // first of `goals` — kept as a single value for the plan/energy consumers
  goals: [], // several goals may be picked, never all of them
  avatarId: 'gym_titan',
  photoUrl: '', // Base64 data-URL or custom image URL

  // Onboarding intake questionnaire («پرسش‌نامه شناخت و تخصص کاربر»):
  onboardingDone: false,
  onboardingSkipped: false,
  onboardingCompletedAt: null,
  occupation: '', // first of `occupations`
  occupations: [],
  specialty: '', // first of `specialties`
  specialties: [],
  specialtyOther: '',
  sports: [], // array of selected sports strings
  experienceYears: null, // number of years
  country: 'ایران',
  city: '',
  firstName: '',
  lastName: '',

  // Deeper understanding questionnaire («بهتر بشناسیمت»):
  deepProfileDone: false,
  workoutDaysPerWeek: null, // 2, 3, 4, 5, 6
  trainingLevel: '', // '' | 'beginner' | 'intermediate' | 'advanced'
  wakeTime: '', // HH:mm for caffeine window & circadian rhythm
  sleepTime: '', // HH:mm for sleep architecture & hydration cutoff
  caffeineSensitivity: '', // '' | 'sensitive' | 'normal' | 'tolerant'
  wellnessGoals: [],
  injuries: [], // 'none' | 'knee' | 'lower_back' | 'shoulder' | 'wrist' | 'heart'
  supplements: [],
  pregnancyStatus: '',
  cycleRegularity: '',
  medicationNote: '',

  // Comprehensive 18-step Analysis («آنالیز جامع فیزیولوژی و تمرین»):
  biggestChallenge: '', // first of `biggestChallenges`
  biggestChallenges: [],
  trainingExperienceRange: '', // 'under_1y' | '1_to_2y' | '2_to_4y' | 'over_4y'
  dailyActivityIntensity: '', // 'sedentary' | 'light' | 'moderate' | 'heavy' | 'extreme'
  targetWeightKg: null,
  bodyMeasurements: {}, // { neck, chest, waist, hips, armLeft, armRight, thighLeft, thighRight, calf }
  workoutLocation: '', // 'commercial_gym' | 'home_gym' | 'private_gym' | 'home' | 'outdoor'
  accessibleEquipment: [], // ['barbell', 'dumbbell', 'machines', 'cable', 'kettlebell', 'pullup_bar', 'resistance_bands', 'bodyweight']
  preferredMachines: [],
  mascotName: 'فندق',
  mascotColor: 'blue',
  sessionDurationMinutes: 60, // 30, 45, 60, 90
  focusMuscles: [], // ['shoulders', 'chest', 'biceps', 'abs', 'quads', 'back', 'triceps', 'glutes', 'hamstrings', 'calves']
  hasInjuries: false,
  injuryZones: [], // ['neck', 'ankle', 'wrist', 'hip', 'spine', 'shoulder', 'elbow', 'knee', 'other']
  fullAnalysisDone: false,

  // Modular questionnaire answers:
  workoutEnvironment: '', // '' | 'gym' | 'home' | 'calisthenics' | 'outdoor'
  cardioPreference: '', // '' | 'hiit' | 'liss' | 'sports' | 'none'
  sleepQuality: '', // '' | 'great' | 'trouble_falling' | 'frequent_waking' | 'low_energy'
  dailyActivityLevel: '', // '' | 'sedentary' | 'moderate' | 'active'
  waterIntakeGoal: '', // '' | 'low' | 'moderate' | 'high' | 'very_high'
  dietaryStyle: '', // '' | 'standard' | 'high_protein' | 'keto' | 'vegetarian' | 'fasting'
  mealFrequency: '', // '' | '2' | '3' | '4_plus'
  medicalConditions: [], // 'none' | 'bp' | 'asthma' | 'diabetes' | 'cardiac'
  cycleAdaptation: '', // '' | 'yes' | 'no'
  completedSections: [], // ['goals', 'training', 'circadian', 'nutrition', 'injuries', 'female']
  _ts: 0,
}

export const FITNESS_GOALS = [
  { id: 'hypertrophy', labelFa: 'هایپرتروفی و عضله‌سازی', labelEn: 'Muscle Hypertrophy', desc: 'افزایش توده خالص عضلانی با تمرکز بر حجم و شدت بهینه', icon: 'figureStrength', badgeFa: 'حجم خالص', color: '#0284C7' },
  { id: 'fat_loss', labelFa: 'چربی‌سوزی و کات بدنی', labelEn: 'Fat Loss & Definition', desc: 'کاهش درصد چربی و حفظ بافت عضلانی با کسری کالری هوشمند', icon: 'flame', badgeFa: 'کات عضلانی', color: '#F59E0B' },
  { id: 'strength', labelFa: 'افزایش قدرت و رکورد', labelEn: 'Strength & Power', desc: 'ارتقای توان سیستم عصبی و رکوردهای پایه‌ای ۱RM', icon: 'bolt', badgeFa: 'توان انفجاری', color: '#8B5CF6' },
  { id: 'fitness', labelFa: 'تناسب اندام و سلامت عمومی', labelEn: 'General Fitness', desc: 'بهبود توان قلبی-عروقی، استقامت و سلامت متابولیک', icon: 'heart', badgeFa: 'تندرستی پایدار', color: '#10B981' },
  { id: 'recovery', labelFa: 'بهبود خواب و ریکاوری', labelEn: 'Sleep & CNS Recovery', desc: 'بهینه‌سازی امواج خواب، کاهش کورتیزول و ریکاوری عصبی', icon: 'moon', badgeFa: 'ریکاوری CNS', color: '#6366F1' },
]

export const TRAINING_LEVELS = [
  { id: 'beginner', labelFa: 'مبتدی (کمتر از ۶ ماه)', labelEn: 'Beginner (<6m)', desc: 'آشنایی با فرم صحیح حرکات و پایه‌ریزی روتین تمرینی' },
  { id: 'intermediate', labelFa: 'متوسط (۱ تا ۳ سال)', labelEn: 'Intermediate (1-3y)', desc: 'تسلط بر الگوهای حرکتی و نیاز به بارافزایی تدریجی ساختارمند' },
  { id: 'advanced', labelFa: 'پیشرفته (بیش از ۳ سال)', labelEn: 'Advanced (3y+)', desc: 'برنامه‌ریزی دوره‌ای پیشرفته، تکنیک‌های شدت و تفکیک عضلانی' },
]

export const BLOOD_TYPES = ['O+', 'O−', 'A+', 'A−', 'B+', 'B−', 'AB+', 'AB−', 'نمی‌دانم']

export const CAFFEINE_SENSITIVITIES = [
  { id: 'normal', labelFa: 'عادی', labelEn: 'Normal', desc: 'تاثیر مثبت بر تمرکز بدون عوارض جانبی شدید' },
  { id: 'sensitive', labelFa: 'حساس', labelEn: 'Sensitive', desc: 'تپش قلب، اضطراب یا اختلال خواب در دوزهای متوسط' },
  { id: 'tolerant', labelFa: 'مقاوم (تحمل بالا)', labelEn: 'Tolerant', desc: 'نیاز به دوزهای بالاتر برای دریافت پاسخ ارگوژنیک' },
]

export const INJURY_OPTIONS = [
  { id: 'none', labelFa: 'مشکلی ندارم (سالم)', labelEn: 'No limitations', exclusive: true },
  { id: 'knee', labelFa: 'مفصل زانو (رباط یا مینیسک)', labelEn: 'Knee joint' },
  { id: 'lower_back', labelFa: 'کمر و ستون فقرات (دیسک/اسپاسم)', labelEn: 'Lower back / Spine' },
  { id: 'shoulder', labelFa: 'شانه و روتاتور کاف', labelEn: 'Shoulder / Rotator cuff' },
  { id: 'wrist', labelFa: 'مچ دست یا آرنج', labelEn: 'Wrist / Elbow' },
  { id: 'heart', labelFa: 'فشار خون یا بیماری قلبی', labelEn: 'Cardiovascular / Blood pressure' },
]

export const SUPPLEMENT_OPTIONS = [
  { id: 'whey', labelFa: 'پروتئین وی (Whey)', labelEn: 'Whey Protein', icon: 'flame', badgeFa: 'عضله‌سازی', descFa: 'سنتز پروتئین و تسریع ریکاوری عضلانی' },
  { id: 'creatine', labelFa: 'کراتین منوهیدرات', labelEn: 'Creatine Monohydrate', icon: 'bolt', badgeFa: 'قدرت و توان', descFa: 'افزایش ذخایر فسفاژن و توان انفجاری' },
  { id: 'multivitamin', labelFa: 'مولتی‌ویتامین ورزشی', labelEn: 'Sport Multivitamin', icon: 'sparkles', badgeFa: 'تامین ریزمغذی‌ها', descFa: 'پشتیبانی از متابولیسم و سیستم ایمنی' },
  { id: 'magnesium', labelFa: 'منیزیم / بیزگلیسینات', labelEn: 'Magnesium Bisglycinate', icon: 'moon', badgeFa: 'ریکاوری و خواب', descFa: 'ریلکسیشن عضلات و بهبود کیفیت خواب' },
  { id: 'omega3', labelFa: 'امگا ۳ روغن ماهی', labelEn: 'Omega-3', icon: 'heart', badgeFa: 'مفاصل و قلب', descFa: 'کاهش التهاب و سلامت سیستم قلبی-عروقی' },
  { id: 'electrolytes', labelFa: 'الکترولیت ورزشی', labelEn: 'Hydration Electrolytes', icon: 'drop', badgeFa: 'هیدراتاسیون', descFa: 'تعادل سدیم و پتاسیم حین تمرین سنگین' },
  { id: 'vitamin_c', labelFa: 'ویتامین C جوشان', labelEn: 'Effervescent Vitamin C', icon: 'sun', badgeFa: 'آنتی‌اکسیدان', descFa: 'کاهش استرس اکسیداتیو و تقویت ایمنی' },
  { id: 'none', labelFa: 'هیچ دارویی یا مکملی مصرف نمی‌کنم', labelEn: 'None', icon: 'check', badgeFa: 'طبیعی', descFa: 'تغذیه ۱۰۰٪ طبیعی از سفره روزانه', exclusive: true },
]

export const OCCUPATION_OPTIONS = [
  { id: 'student', labelFa: 'دانش‌آموز یا دانشجو', icon: 'sparkles', descFa: 'ساعات کلاس، امتحان و برنامه منعطف' },
  { id: 'desk_job', labelFa: 'کارمند پشت میز', icon: 'person', descFa: 'نشستن طولانی و نیاز به تحرک اصلاحی' },
  { id: 'physical_job', labelFa: 'کار ایستاده یا فیزیکی', icon: 'figureStrength', descFa: 'فعالیت بدنی مداوم و نیاز به ریکاوری' },
  { id: 'business_owner', labelFa: 'صاحب کسب‌وکار', icon: 'bolt', descFa: 'مشغله بالا و تمرین بهینه با زمان محدود' },
  { id: 'homemaker', labelFa: 'خانه‌دار', icon: 'heart', descFa: 'مدیریت امور منزل و روتین منعطف روزانه' },
  { id: 'shift_worker', labelFa: 'شیفتی', icon: 'refresh', descFa: 'ساعات کاری متغیر و گردش شیفت' },
  { id: 'retired', labelFa: 'بازنشسته', icon: 'sun', descFa: 'حفظ شادابی، سلامت مفاصل و تندرستی' },
  { id: 'job_seeker', labelFa: 'دنبال فرصت تازه‌ام', icon: 'figureRun', descFa: 'برنامه‌ریزی آزاد و ساخت عادات سلامت' },
  { id: 'life_transition', labelFa: 'مرحلهٔ تازه‌ای از زندگی', icon: 'star', descFa: 'تغییر سبک زندگی و شروع مسیر جدید فیتنس' },
  { id: 'other', labelFa: 'یه چیز دیگه', icon: 'sparkles', descFa: 'سایر سبک‌ها و شرایط کاری' },
]

export const SPECIALTY_OPTIONS = [
  { id: 'gym_coach', labelFa: 'مربی باشگاه', icon: 'dumbbell', descFa: 'مدیریت و مربیگری سالن، تجهیزات و اعضا' },
  { id: 'personal_trainer', labelFa: 'مربی خصوصی', icon: 'person', descFa: 'برنامه‌ریزی، آنالیز و هدایت اختصاصی شاگردان' },
  { id: 'nutritionist', labelFa: 'متخصص تغذیه', icon: 'apple', descFa: 'رژیم‌های بالینی، کالری، درشت‌مغذی‌ها و مکمل‌ها' },
  { id: 'physiotherapist', labelFa: 'فیزیوتراپیست', icon: 'heart', descFa: 'توانبخشی، مدیریت آسیب‌های ورزشی و بازتوانی' },
  { id: 'physician', labelFa: 'پزشک', icon: 'cross', descFa: 'پایش سلامت بالینی و شاخص‌های پزشکی' },
  { id: 'chiropractor', labelFa: 'کایروپراکتور', icon: 'figureStrength', descFa: 'تعدیل ستون فقرات و سلامت اسکلتی-عضلانی' },
  { id: 'corrective_exercise', labelFa: 'متخصص حرکات اصلاحی', icon: 'refresh', descFa: 'اصلاح پاسچر، ارزیابی گودی کمر و کینزیولوژی' },
  { id: 'athlete', labelFa: 'ورزشکار / علاقه‌مند به ورزش', icon: 'figureRun', descFa: 'تمرین مداوم، ارتقای رکورد و تناسب اندام' },
  { id: 'other', labelFa: 'سایر', icon: 'sparkles', descFa: 'سایر تخصص‌ها و علاقه‌مندی‌های ورزشی' },
]

export const CHALLENGE_OPTIONS = [
  { id: 'motivation', labelFa: 'عدم انگیزه و هدف مشخص', icon: 'bolt', descFa: 'نیاز به ردیابی پیشرفت و ایجاد انگیزه پایدار' },
  { id: 'cost', labelFa: 'هزینه‌های بالای مربی و باشگاه', icon: 'sparkles', descFa: 'به‌دنبال راهکاری باکیفیت و اقتصادی' },
  { id: 'time', labelFa: 'عدم وجود زمان کافی و مشغله زیاد', icon: 'clock', descFa: 'نیازمند تمرینات بهینه و متناسب با وقت روزانه' },
  { id: 'equipment', labelFa: 'عدم دسترسی به تجهیزات کافی', icon: 'dumbbell', descFa: 'نیاز به حرکات سازگار با ابزارهای در دسترس' },
  { id: 'coach', labelFa: 'عدم وجود مربی آگاه و راهنما', icon: 'user', descFa: 'نیاز به برنامه‌ریزی علمی و هوشمند' },
  { id: 'consistency', labelFa: 'عدم ثبات و استمرار در تمرین', icon: 'refresh', descFa: 'سختی در نگه‌داشتن ریتم منظم تمرین' },
  { id: 'other', labelFa: 'دلایل دیگر...', icon: 'sparkles', descFa: 'سایر چالش‌های شخصی مسیر سلامت' },
]

export const EXPERIENCE_YEARS_OPTIONS = [
  {
    id: 'under_1y',
    labelFa: 'کمتر از ۱ سال',
    levelFa: 'تازه‌کار',
    descFa: 'شروع تازه یا وقفه طولانی — فرم و مبانی پایه',
    icon: 'seedling',
  },
  {
    id: '1_to_2y',
    labelFa: '۱ تا ۲ سال',
    levelFa: 'متوسط',
    descFa: 'آشنا با حرکات و اجرای منظم برنامه',
    icon: 'dumbbell',
  },
  {
    id: '2_to_4y',
    labelFa: '۲ تا ۴ سال',
    levelFa: 'پیشرفته',
    descFa: 'تسلط بر تکنیک‌ها و رکوردگیری مستمر',
    icon: 'bolt',
  },
  {
    id: 'over_4y',
    labelFa: 'بیشتر از ۴ سال',
    levelFa: 'حرفه‌ای',
    descFa: 'سابقه بالا و تسلط تخصصی بر تمرینات',
    icon: 'trophy',
  },
]

export const DAILY_ACTIVITY_INTENSITY_OPTIONS = [
  { id: 'sedentary', labelFa: 'فعالیت بسیار کم، فقط کارهای روزمره سبک', mult: 1.2 },
  { id: 'light', labelFa: 'ورزش سبک ۱-۳ روز در هفته', mult: 1.375 },
  { id: 'moderate', labelFa: 'ورزش متوسط ۳-۵ روز در هفته', mult: 1.55 },
  { id: 'heavy', labelFa: 'ورزش سنگین ۶-۷ روز در هفته', mult: 1.725 },
  { id: 'extreme', labelFa: 'ورزش شدید + کار فیزیکی سنگین روزانه', mult: 1.9 },
]

export const DIETARY_STYLE_OPTIONS = [
  { id: 'keto', labelFa: 'کتوژنیک', icon: 'flame', descFa: 'چربی بالا، کربوهیدرات بسیار کم', badgeFa: 'کتوزیس' },
  { id: 'fasting', labelFa: 'فستینگ (ناشتایی)', icon: 'clock', descFa: 'پنجره غذا خوردن و ناشتایی ۱۶/۸', badgeFa: 'ناشتایی' },
  { id: 'vegetarian', labelFa: 'گیاه‌خواری (وجترین)', icon: 'leaf', descFa: 'پروتئین گیاهی، لبنیات و تخم‌مرغ', badgeFa: 'وجترین' },
  { id: 'vegan', labelFa: 'وگان (کاملاً گیاهی)', icon: 'sparkles', descFa: '۱۰۰٪ گیاهی بدون فرآورده‌های حیوانی', badgeFa: 'گیاهی' },
  { id: 'none', labelFa: 'بدون رژیم خاص', icon: 'utensils', descFa: 'تغذیه آزاد، متوازن و روزمره', badgeFa: 'آزاد' },
  { id: 'other', labelFa: 'سایر الگوها', icon: 'bolt', descFa: 'رژیم‌های متناوب، تفکیکی یا ویژه', badgeFa: 'تلفیقی' },
]

export const WORKOUT_LOCATION_OPTIONS = [
  { id: 'commercial_gym', labelFa: 'باشگاه بزرگ و مجهز', icon: 'dumbbell', badgeFa: 'کامل‌ترین تجهیزات', descFa: 'دستگاه‌های سیم‌کش، اسمیت، رک و وزنه‌های آزاد' },
  { id: 'home_gym', labelFa: 'باشگاه خانگی (Home Gym)', icon: 'home', badgeFa: 'نیمه مجهز', descFa: 'میز پرس، هالتر، دمبل‌های متغیر یا کتل‌بل' },
  { id: 'home', labelFa: 'منزل با تجهیزات سبک', icon: 'figureStrength', badgeFa: 'وزن بدن و کش', descFa: 'کالیستنیکس، کش‌های مقاومتی و مت ورزشی' },
  { id: 'outdoor', labelFa: 'فضای باز و پارک', icon: 'sun', badgeFa: 'هوازی و کالیستنیکس', descFa: 'دویدن، پارالل، میله‌های بارفیکس و استقامتی' },
  { id: 'private_gym', labelFa: 'باشگاه خصوصی / شخصی', icon: 'sparkles', badgeFa: 'اختصاصی', descFa: 'استودیوهای شخصی با مربی و تجهیزات منتخب' },
]

export const ACCESSIBLE_EQUIPMENT_OPTIONS = [
  { id: 'barbell', labelFa: 'هالتر و صفحه‌های وزنه' },
  { id: 'dumbbell', labelFa: 'دمبل‌های متغیر یا ثابت' },
  { id: 'cable', labelFa: 'دستگاه‌های سیم‌کش و کراس‌اور' },
  { id: 'machine', labelFa: 'دستگاه‌های بدنسازی و وزنه ثابت' },
  { id: 'leverage machine', labelFa: 'دستگاه‌های اهرمی و وزنه‌آزاد' },
  { id: 'smith machine', labelFa: 'دستگاه اسمیت' },
  { id: 'bench', labelFa: 'نیمکت مدرج یا تخت' },
  { id: 'pull-up bar', labelFa: 'میله بارفیکس یا پارالل' },
  { id: 'kettlebell', labelFa: 'کتل‌بل' },
  { id: 'band', labelFa: 'کش‌های مقاومتی و لوپ' },
  { id: 'body weight', labelFa: 'تمرینات وزن بدن (کالیستنیکس)' },
]

export const GYM_MACHINES_OPTIONS = [
  { id: 'cables', labelFa: 'دستگاه‌های سیم‌کش و کراس‌اور', icon: 'refresh', equipment: ['cable', 'machine'] },
  { id: 'smith', labelFa: 'دستگاه اسمیت (Smith Machine)', icon: 'figureStrength', equipment: ['smith machine', 'machine', 'barbell', 'bench'] },
  { id: 'barbell_racks', labelFa: 'هالتر آزاد، نیمکت و رک اسکوات', icon: 'dumbbell', equipment: ['barbell', 'bench'] },
  { id: 'dumbbells', labelFa: 'دمبل‌های متغیر و ثابت', icon: 'dumbbell', equipment: ['dumbbell', 'bench'] },
  { id: 'leg_machines', labelFa: 'دستگاه‌های پا (پرس پا، هاگ، جلو/پشت‌ران)', icon: 'figureRun', equipment: ['machine', 'leverage machine'] },
  { id: 'plate_loaded', labelFa: 'دستگاه‌های اهرمی و وزنه‌آزاد (Plate-Loaded)', icon: 'bolt', equipment: ['leverage machine', 'machine'] },
  { id: 'pullup_dips', labelFa: 'میله بارفیکس و پارالل (دیپ)', icon: 'figureStrength', equipment: ['pull-up bar', 'body weight'] },
  { id: 'bands_kettlebell', labelFa: 'کش‌های لوپ/پیلاتس و کتل‌بل', icon: 'sparkles', equipment: ['band', 'kettlebell'] },
  { id: 'bodyweight', labelFa: 'تمرین با وزن بدن (کالیستنیکس)', icon: 'heart', equipment: ['body weight'] },
]

export const MUSCLE_ZONES_FRONT = [
  { id: 'shoulders', labelFa: 'سرشانه', x: 26, y: 38 },
  { id: 'chest', labelFa: 'سینه', x: 42, y: 44 },
  { id: 'biceps', labelFa: 'جلو بازو', x: 23, y: 48 },
  { id: 'abs', labelFa: 'شکم و پهلو', x: 50, y: 53 },
  { id: 'quads', labelFa: 'چهار سر ران', x: 42, y: 68 },
  { id: 'calves', labelFa: 'ساق پا', x: 42, y: 84 },
]

export const MUSCLE_ZONES_BACK = [
  { id: 'traps', labelFa: 'کول و بالای پشت', x: 50, y: 36 },
  { id: 'lats', labelFa: 'زیربغل و لاتیسموس', x: 50, y: 46 },
  { id: 'triceps', labelFa: 'پشت بازو', x: 22, y: 48 },
  { id: 'lower_back', labelFa: 'فیله کمر', x: 50, y: 54 },
  { id: 'glutes', labelFa: 'باسن (گلوت)', x: 50, y: 62 },
  { id: 'hamstrings', labelFa: 'پشت پا (همسترینگ)', x: 42, y: 72 },
  { id: 'calves_back', labelFa: 'پشت ساق', x: 42, y: 84 },
]

export const INJURY_BODY_CARDS = [
  { id: 'neck', labelFa: 'گردن', icon: 'figureStrength' },
  { id: 'ankle', labelFa: 'مچ پا', icon: 'figureRun' },
  { id: 'wrist', labelFa: 'مچ دست', icon: 'bolt' },
  { id: 'hip', labelFa: 'لگن', icon: 'figureStrength' },
  { id: 'spine', labelFa: 'ستون فقرات', icon: 'heart' },
  { id: 'shoulder', labelFa: 'شانه', icon: 'figureStrength' },
  { id: 'elbow', labelFa: 'آرنج', icon: 'bolt' },
  { id: 'knee', labelFa: 'زانو', icon: 'figureRun' },
  { id: 'other', labelFa: 'سایر', icon: 'sparkles' },
]

export const SPECIALTY_SPORTS = [
  'تمرینات فانکشنال',
  'فیتنس',
  'تی‌آر‌ایکس',
  'بدنسازی',
  'تمرینات قدرتی',
  'کراس‌فیت',
  'کالیستنیکس',
  'بادی پامپ',
  'فیتنس گروهی',
  'زومبا',
  'اسپینینگ',
  'پیلاتس',
  'یوگا',
  'بوکس',
  'کیک‌بوکسینگ',
  'موای‌تای',
  'ام‌ام‌ای',
  'تکواندو',
  'کاراته',
  'جودو',
  'کشتی',
  'پاورلیفتینگ',
  'وزنه‌برداری',
  'دویدن',
  'دوچرخه‌سواری',
  'شنا',
  'فوتبال',
  'بسکتبال',
  'والیبال',
]

/**
 * Toggles an answer on a question where several may be picked but never all of them: once every
 * option except one is picked, the last one left is locked. Clearing every answer stays allowed.
 */
export function toggleCappedChoice(selected, id, optionCount) {
  const list = Array.isArray(selected) ? selected : []
  if (list.includes(id)) return list.filter(x => x !== id)
  if (list.length >= optionCount - 1) return list
  return [...list, id]
}

export function isChoiceLocked(selected, id, optionCount) {
  const list = Array.isArray(selected) ? selected : []
  return !list.includes(id) && list.length >= optionCount - 1
}

/** An answer is present whether it was stored as a list or as the old single value. */
export function hasChoice(profile, pluralKey, singularKey) {
  const p = profile || {}
  if (Array.isArray(p[pluralKey]) && p[pluralKey].length > 0) return true
  return Boolean(p[singularKey] && String(p[singularKey]).trim())
}

function choiceList(list, fallback) {
  if (Array.isArray(list)) return list.filter(Boolean)
  return fallback ? [fallback] : []
}

/**
 * Calculate BMI with medical classification
 */
export function calculateBMI(heightCm, weightKg) {
  if (!heightCm || !weightKg || heightCm <= 0 || weightKg <= 0) {
    return { bmi: 0, labelFa: '–', labelEn: '–', category: 'unknown', color: 'var(--label-3)' }
  }
  const heightM = heightCm / 100
  const rawBmi = weightKg / (heightM * heightM)
  const bmi = Math.round(rawBmi * 10) / 10

  if (bmi < 18.5) {
    return { bmi, labelFa: 'کمتر از محدوده‌ی معمول (کم‌وزن)', labelEn: 'Underweight', category: 'underweight', color: '#0EA5E9' }
  }
  if (bmi < 25) {
    return { bmi, labelFa: 'در محدوده‌ی متناسب و سالم', labelEn: 'Normal weight', category: 'normal', color: '#10B981' }
  }
  if (bmi < 30) {
    return { bmi, labelFa: 'کمی بالاتر از معمول (اضافه وزن)', labelEn: 'Overweight', category: 'overweight', color: '#F59E0B' }
  }
  return { bmi, labelFa: 'بالاتر از محدوده‌ی معمول', labelEn: 'Obese', category: 'obese', color: '#EF4444' }
}

/**
 * Calculate Basal Metabolic Rate (BMR) using Mifflin-St Jeor equation
 * kcal burned at complete physiological rest
 */
export function calculateBMR(heightCm, weightKg, gender = 'male', birthDateOrAge = null) {
  if (!heightCm || !weightKg || heightCm <= 0 || weightKg <= 0) return 0

  let age = 28
  if (typeof birthDateOrAge === 'number' && birthDateOrAge > 0 && birthDateOrAge < 120) {
    age = birthDateOrAge
  } else if (typeof birthDateOrAge === 'string' && birthDateOrAge.length >= 4) {
    const yearMatch = birthDateOrAge.match(/\d{4}/)
    if (yearMatch) {
      const year = parseInt(yearMatch[0], 10)
      if (year > 1300 && year < 1450) {
        // Solar Hijri year (e.g. 1375) -> current approx 1403
        age = Math.max(12, Math.min(90, 1403 - year))
      } else if (year > 1920 && year < 2025) {
        // Gregorian year
        age = Math.max(12, Math.min(90, 2025 - year))
      }
    }
  }

  // Mifflin-St Jeor formula
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age
  const bmr = gender === 'female' ? base - 161 : base + 5
  return Math.round(Math.max(800, bmr))
}

/**
 * Ideal weight range based on gender and anthropometric formulas (Devine & Lorentz)
 */
export function calculateIdealWeightRange(heightCm, gender = 'male') {
  if (!heightCm || heightCm <= 0) return { min: 60, max: 75, mid: 68, labelFa: '–' }
  const baseH = Math.max(120, Math.min(230, Number(heightCm)))
  const inchesOver5ft = (baseH - 152.4) / 2.54
  const devineBase = gender === 'female' ? 45.5 + 2.3 * inchesOver5ft : 50.0 + 2.3 * inchesOver5ft
  const mid = Math.round(Math.max(40, Math.min(130, devineBase)))
  const min = Math.round(mid * 0.93)
  const max = Math.round(mid * 1.07)
  return { min, max, mid, labelFa: `${min} تا ${max} کیلوگرم` }
}

/**
 * Circadian Sleep & Metabolic Timing Metrics
 */
export function calculateCircadianMetrics(wakeTime = '07:00', sleepTime = '23:00') {
  const [wH, wM] = String(wakeTime || '07:00').split(':').map(n => parseInt(n, 10) || 0)
  const [sH, sM] = String(sleepTime || '23:00').split(':').map(n => parseInt(n, 10) || 0)

  const wakeMinutes = wH * 60 + wM
  const sleepMinutes = sH * 60 + sM

  let diffMin = wakeMinutes - sleepMinutes
  if (diffMin <= 0) diffMin += 24 * 60

  const sleepHours = Math.floor(diffMin / 60)
  const sleepRemainingMin = diffMin % 60
  const sleepDecimal = Math.round((diffMin / 60) * 10) / 10

  let status = 'optimal'
  let labelFa = 'پنجره طلایی ریکاوری و هورمون رشد'
  let color = '#10B981'

  if (sleepDecimal < 6.5) {
    status = 'insufficient'
    labelFa = 'خواب ناکافی - ریسک افت انرژی و استپ وزنی'
    color = '#EF4444'
  } else if (sleepDecimal > 9.2) {
    status = 'long'
    labelFa = 'خواب طولانی - ریکاوری کامل'
    color = '#0284C7'
  }

  const caffeineH = (wH + 9) % 24
  const caffeineCutoff = `${String(caffeineH).padStart(2, '0')}:${String(wM).padStart(2, '0')}`
  const peakWorkoutStartH = (wH + 9) % 24
  const peakWorkout = `${String(peakWorkoutStartH).padStart(2, '0')}:00`

  return {
    sleepHours,
    sleepMinutes: sleepRemainingMin,
    sleepDecimal,
    durationTextFa: sleepRemainingMin > 0 ? `${sleepHours} ساعت و ${sleepRemainingMin} دقیقه` : `${sleepHours} ساعت`,
    status,
    labelFa,
    color,
    caffeineCutoff,
    peakWorkout,
  }
}

/**
 * Progressive Profiling Tiers Configuration
 */
export const PROGRESSIVE_TIERS = {
  quick: {
    id: 'quick',
    totalSteps: 7,
    labelFa: 'پرونده سریع روز اول',
    stepKeys: ['occupation', 'identity', 'challenge', 'goal', 'height', 'weight', 'machines'],
  },
  circadian: {
    id: 'circadian',
    totalSteps: 3,
    labelFa: 'پایش ریتم بیولوژیک و خواب (روز ۳)',
    stepKeys: ['circadian', 'workoutDays', 'duration'],
  },
  measurements: {
    id: 'measurements',
    totalSteps: 1,
    labelFa: 'آنالیز ابعاد و سایز بدنی (هفته ۱)',
    stepKeys: ['measurements'],
  },
  advanced: {
    id: 'advanced',
    totalSteps: 7,
    labelFa: 'تنظیمات پیشرفته بیومتریک (هفته ۳)',
    stepKeys: ['muscles', 'injuries', 'supplements', 'diet', 'activity', 'experience', 'location'],
  },
}

export const TOTAL_QUESTIONNAIRE_QUESTIONS = 17

/**
 * 17-step Comprehensive Body & Fitness Analysis Step Definitions
 */
export const QUESTIONNAIRE_STEPS = [
  { index: 0, key: 'occupation', titleFa: 'شغل و سبک زندگی', check: p => Boolean((p.occupation || p.specialty) && String(p.occupation || p.specialty).trim()) || hasChoice(p, 'occupations', 'occupation') },
  { index: 1, key: 'identity', titleFa: 'مشخصات هویتی و کاراکتر سه‌بعدی', check: p => Boolean(p.fullName && String(p.fullName).trim()) },
  { index: 2, key: 'challenge', titleFa: 'بزرگ‌ترین چالش', check: p => hasChoice(p, 'biggestChallenges', 'biggestChallenge') },
  { index: 3, key: 'experience', titleFa: 'سابقه تمرین', check: p => Boolean(p.trainingExperienceRange || p.trainingExperience || p.experienceYears != null) },
  { index: 4, key: 'goal', titleFa: 'هدف اصلی فیتنس', check: p => hasChoice(p, 'goals', 'goal') },
  { index: 5, key: 'height', titleFa: 'قد و استایل بدنی', check: p => Boolean(p.heightCm && Number(p.heightCm) > 0) },
  { index: 6, key: 'weight', titleFa: 'وزن، هدف وزنی و BMI', check: p => Boolean(p.weightKg && Number(p.weightKg) > 0) },
  { index: 7, key: 'measurements', titleFa: 'اندازه‌گیری ابعاد بدن', check: p => Boolean(p.bodyMeasurements && Object.keys(p.bodyMeasurements).length > 0) },
  { index: 8, key: 'circadian', titleFa: 'ریتم خواب و بیداری', check: p => Boolean(p.wakeTime && p.sleepTime) },
  { index: 9, key: 'diet', titleFa: 'سبک و الگوی تغذیه', check: p => Boolean(p.dietaryStyle && String(p.dietaryStyle).trim()) },
  { index: 10, key: 'location', titleFa: 'محل تمرین', check: p => Boolean(p.workoutLocation || p.workoutEnvironment) },
  { index: 11, key: 'machines', titleFa: 'دستگاه‌ها و تجهیزات تمرینی', check: p => Boolean((Array.isArray(p.preferredMachines) && p.preferredMachines.length > 0) || (Array.isArray(p.accessibleEquipment) && p.accessibleEquipment.length > 0)) },
  { index: 12, key: 'workoutDays', titleFa: 'روزهای تمرین در هفته', check: p => Boolean(p.workoutDaysPerWeek != null && Number(p.workoutDaysPerWeek) > 0) },
  { index: 13, key: 'duration', titleFa: 'مدت هر جلسه تمرینی', check: p => Boolean(p.sessionDurationMinutes || p.sessionDuration) },
  { index: 14, key: 'muscles', titleFa: 'عضلات هدف و تمرکز', check: p => Boolean(Array.isArray(p.focusMuscles) && p.focusMuscles.length > 0) },
  { index: 15, key: 'injuries', titleFa: 'سابقه آسیب‌دیدگی', check: p => Boolean(p.hasInjuries !== undefined && p.hasInjuries !== null) },
  { index: 16, key: 'supplements', titleFa: 'مکمل‌های مصرفی', check: p => Boolean(Array.isArray(p.supplements) && p.supplements.length > 0) },
]

/**
 * Returns the 0-indexed step number of the first incomplete profile field.
 */
export function getFirstIncompleteStep(profile = {}) {
  const p = profile || {}
  if (!p.occupation && (!p.specialty || !String(p.specialty).trim()) && !hasChoice(p, 'occupations', 'occupation')) return 0
  if (!p.fullName || !String(p.fullName).trim()) return 1
  if (!hasChoice(p, 'biggestChallenges', 'biggestChallenge')) return 2
  if (!p.trainingExperienceRange && !p.trainingExperience && p.experienceYears == null) return 3
  if (!hasChoice(p, 'goals', 'goal')) return 4
  if (!p.heightCm || Number(p.heightCm) <= 0) return 5
  if (!p.weightKg || Number(p.weightKg) <= 0) return 6
  if (!p.wakeTime || !p.sleepTime) return 8
  if (!p.dietaryStyle || !String(p.dietaryStyle).trim()) return 9
  if (!p.workoutLocation && !p.workoutEnvironment) return 10
  if ((!Array.isArray(p.preferredMachines) || p.preferredMachines.length === 0) &&
      (!Array.isArray(p.accessibleEquipment) || p.accessibleEquipment.length === 0)) return 11
  if (p.workoutDaysPerWeek == null || Number(p.workoutDaysPerWeek) <= 0) return 12
  if (!p.sessionDurationMinutes && !p.sessionDuration) return 13
  if (!Array.isArray(p.focusMuscles) || p.focusMuscles.length === 0) return 14
  if (p.hasInjuries === undefined || p.hasInjuries === null) return 15
  if (!Array.isArray(p.supplements) || p.supplements.length === 0) return 16
  if (!p.bodyMeasurements || Object.keys(p.bodyMeasurements).length === 0) return 7
  return 0
}

/**
 * Returns detailed progress statistics for the 18-step questionnaire
 */
export function getQuestionnaireStats(profile = {}) {
  const p = profile || {}
  const total = TOTAL_QUESTIONNAIRE_QUESTIONS
  if (p.fullAnalysisDone || p.deepProfileDone) {
    return {
      total,
      completedCount: total,
      remainingCount: 0,
      percent: 100,
      isComplete: true,
      firstIncompleteStep: 0,
    }
  }

  let completedCount = 0
  for (const step of QUESTIONNAIRE_STEPS) {
    if (step.check(p)) {
      completedCount++
    }
  }

  const isComplete = completedCount === total
  const remainingCount = Math.max(0, total - completedCount)
  const percent = Math.round((completedCount / total) * 100)
  const firstIncompleteStep = isComplete ? 0 : getFirstIncompleteStep(p)

  return {
    total,
    completedCount,
    remainingCount,
    percent,
    isComplete,
    firstIncompleteStep,
  }
}

/**
 * Calculates Profile Completion Percentage (0 to 100)
 * Modeled after Delband two-tier scoring:
 * - 8 base identity fields give up to 70 points
 * - Deep questionnaire («بهتر بشناسیمت» و آنالیز ۱۸ مرحله‌ای) completes the remaining 30 points
 */
export function calculateProfileCompletion(profile) {
  if (!profile) return 0
  const p = profile

  // Full analysis or completed 18-step questionnaire guarantees 100% completion
  if (p.fullAnalysisDone) return 100
  const qStats = getQuestionnaireStats(p)
  if (qStats.isComplete) return 100

  const baseFields = [
    Boolean(p.fullName && String(p.fullName).trim().length > 0),
    Boolean(p.phone && String(p.phone).trim().length > 0),
    Boolean(p.email && String(p.email).trim().length > 0),
    Boolean(p.birthDate && String(p.birthDate).trim().length > 0),
    Boolean(p.gender),
    Boolean(p.bloodType),
    Boolean(p.goal || (Array.isArray(p.goals) && p.goals.length > 0)),
    Boolean(p.heightCm && p.weightKg && Number(p.heightCm) > 0 && Number(p.weightKg) > 0),
  ]
  const completedBaseCount = baseFields.filter(Boolean).length
  const baseScore = Math.round((completedBaseCount / 8) * 70)

  let deepScore = 0
  if (p.deepProfileDone) {
    deepScore = completedBaseCount >= 4 ? (100 - baseScore) : 30
  } else {
    // 15 deep questionnaire fields beyond base fields
    const deepFields = [
      Boolean((p.occupation || p.specialty) && String(p.occupation || p.specialty).trim()) || hasChoice(p, 'occupations', 'occupation'),
      Boolean(Array.isArray(p.sports) && p.sports.length > 0),
      hasChoice(p, 'biggestChallenges', 'biggestChallenge'),
      Boolean(p.trainingExperienceRange || p.trainingExperience || p.experienceYears != null),
      Boolean(p.dailyActivityIntensity || p.dailyActivityLevel || p.dailyActivity),
      Boolean(p.wakeTime && p.sleepTime),
      Boolean(p.dietaryStyle && String(p.dietaryStyle).trim()),
      Boolean(p.workoutLocation || p.workoutEnvironment),
      Boolean(Array.isArray(p.accessibleEquipment) && p.accessibleEquipment.length > 0),
      Boolean(p.workoutDaysPerWeek != null && Number(p.workoutDaysPerWeek) > 0),
      Boolean(p.sessionDurationMinutes || p.sessionDuration),
      Boolean(Array.isArray(p.focusMuscles) && p.focusMuscles.length > 0),
      Boolean(p.hasInjuries !== undefined && p.hasInjuries !== null),
      Boolean(Array.isArray(p.supplements) && p.supplements.length > 0),
      Boolean(p.bodyMeasurements && Object.keys(p.bodyMeasurements).length > 0),
    ]
    const completedDeepCount = deepFields.filter(Boolean).length
    if (completedDeepCount > 0) {
      deepScore = Math.round((completedDeepCount / deepFields.length) * 30)
    } else if (Array.isArray(p.completedSections) && p.completedSections.length > 0) {
      const totalSections = p.gender === 'female' ? 6 : 5
      deepScore = Math.round((Math.min(totalSections, p.completedSections.length) / totalSections) * 30)
    }
  }

  // Questionnaire progression lifts score dynamically
  const qBonus = Math.round((qStats.completedCount / qStats.total) * 100)
  return Math.min(100, Math.max(0, baseScore + deepScore, qBonus))
}

/**
 * Normalizes and extracts profile from state
 */
export function profileOf(S, user = null) {
  const raw = S?.profile || {}
  // Sanitize legacy mock profile artifact if it was set from older hardcoded defaults
  const isMock = raw.email === 'admin@biopod.local' && raw.phone === '۰۹۱۲۳۴۵۶۷۸۹' && (!user || !user.admin)
  const p = isMock ? {
    ...raw,
    fullName: user?.name && user.name !== 'Guest' ? user.name : '',
    phone: '',
    email: '',
    birthDate: '',
    heightCm: null,
    weightKg: null,
    bloodType: '',
    goal: '',
    deepProfileDone: false,
    wellnessGoals: [],
    supplements: [],
  } : raw

  const fallbackName = p.fullName || (user?.name && user.name !== 'Guest' ? user.name : '')
  const lastBwVal = S?.bodyweight?.length ? S.bodyweight[S.bodyweight.length - 1]?.w : null
  const effectiveWeight = (p.weightKg && Number(p.weightKg) > 0) ? Number(p.weightKg) : (lastBwVal || null)

  return {
    ...DEFAULT_PROFILE,
    ...p,
    fullName: fallbackName,
    weightKg: effectiveWeight,
    sports: Array.isArray(p.sports) ? p.sports : (p.sports ? [p.sports] : []),
    occupations: choiceList(p.occupations, p.occupation),
    biggestChallenges: choiceList(p.biggestChallenges, p.biggestChallenge),
    goals: choiceList(p.goals, p.goal),
    specialties: Array.isArray(p.specialties) ? p.specialties.filter(Boolean) : [],
  }
}

/**
 * Returns state updated with profile changes and synchronized physiology
 */
export function withProfileUpdated(S, updates) {
  const cur = profileOf(S)
  const nextProfile = {
    ...cur,
    ...updates,
    _ts: Date.now(),
  }

  // A question answered with several picks keeps the first one mirrored in the old single-value
  // field, and a single value handed in alone becomes a one-item list.
  const pairs = [
    ['occupations', 'occupation'],
    ['biggestChallenges', 'biggestChallenge'],
    ['goals', 'goal'],
    ['specialties', 'specialty'],
  ]
  for (const [plural, singular] of pairs) {
    if (updates[plural] !== undefined) {
      const list = Array.isArray(updates[plural]) ? updates[plural].filter(Boolean) : []
      nextProfile[plural] = list
      nextProfile[singular] = list[0] || ''
    } else if (updates[singular] !== undefined) {
      const value = updates[singular] ? String(updates[singular]) : ''
      nextProfile[singular] = value
      nextProfile[plural] = value ? [value] : []
    }
  }

  const nextState = {
    ...S,
    profile: nextProfile,
  }

  // Synchronize Caffeine window if wake/sleep changed
  if (updates.wakeTime || updates.sleepTime) {
    const parseTime = str => {
      if (!str || !str.includes(':')) return null
      const [h, m] = str.split(':').map(Number)
      return (h || 0) * 60 + (m || 0)
    }
    const wakeMinutes = parseTime(nextProfile.wakeTime)
    const bedMinutes = parseTime(nextProfile.sleepTime)

    if (nextState.caffeine?.settings) {
      nextState.caffeine = {
        ...nextState.caffeine,
        settings: {
          ...nextState.caffeine.settings,
          ...(wakeMinutes != null ? { wakeTime: wakeMinutes } : {}),
          ...(bedMinutes != null ? { bedtime: bedMinutes } : {}),
        },
      }
    }
  }

  // Synchronize target weight or nutrition if weight changed
  if (updates.weightKg && Number(updates.weightKg) > 0) {
    const today = new Date().toISOString().slice(0, 10)
    const wNum = Math.round(Number(updates.weightKg) * 10) / 10
    const existing = Array.isArray(nextState.bodyweight) ? [...nextState.bodyweight] : []
    const idx = existing.findIndex(b => b.d === today)
    if (idx >= 0) {
      existing[idx] = { ...existing[idx], w: wNum }
    } else {
      existing.push({ d: today, w: wNum })
    }
    nextState.bodyweight = existing

    if (nextState.nutrition?.targets?.mode === 'smart') {
      const gPerKg = nextState.nutrition.targets.proteinPerKg || 2.0
      nextState.nutrition = {
        ...nextState.nutrition,
        targets: {
          ...nextState.nutrition.targets,
          manualProtein: Math.round(nextProfile.weightKg * gPerKg),
        },
      }
    }
  }

  if (updates.targetWeightKg && Number(updates.targetWeightKg) > 0) {
    nextState.targetWeight = Number(updates.targetWeightKg)
  }

  return nextState
}

/**
 * Ensures imported backup or profile payload has a fully hydrated, completed profile
 * so that the user is not prompted with onboarding or intake questionnaires again.
 */
export function ensureHydratedProfileOnImport(state, user = null) {
  if (!state || typeof state !== 'object') return state
  const rawProfile = state.profile || (state.fullName || state.heightCm || state.weightKg ? state : {})
  const baseProfile = profileOf({ ...state, profile: rawProfile }, user)

  const hasWorkouts = Array.isArray(state.workouts) && state.workouts.length > 0
  const hasRoutines = Array.isArray(state.routines) && state.routines.length > 0
  const hasWeightLogs = Array.isArray(state.bodyweight) && state.bodyweight.length > 0
  const lastWeight = hasWeightLogs ? state.bodyweight[state.bodyweight.length - 1]?.w : null

  const resolvedWeight = (baseProfile.weightKg && Number(baseProfile.weightKg) > 0)
    ? Number(baseProfile.weightKg)
    : (lastWeight && Number(lastWeight) > 0 ? Number(lastWeight) : null)

  const resolvedFullName = baseProfile.fullName || (user?.name && user.name !== 'Guest' ? user.name : '')
  const nameParts = resolvedFullName ? resolvedFullName.trim().split(/\s+/) : []
  const resolvedFirstName = baseProfile.firstName || (nameParts[0] || '')
  const resolvedLastName = baseProfile.lastName || (nameParts.slice(1).join(' ') || '')

  const resolvedSports = Array.isArray(baseProfile.sports) && baseProfile.sports.length > 0
    ? baseProfile.sports
    : ['بدنسازی']

  const resolvedDays = baseProfile.workoutDaysPerWeek || (hasRoutines ? Math.min(6, Math.max(2, state.routines.length)) : 3)
  const resolvedExpYears = baseProfile.experienceYears != null
    ? baseProfile.experienceYears
    : (hasWorkouts ? 2 : 1)

  const resolvedSpecialties = baseProfile.specialties.length ? baseProfile.specialties : ['athlete']
  const resolvedGoals = baseProfile.goals.length ? baseProfile.goals : ['fitness']
  const resolvedChallenges = baseProfile.biggestChallenges.length ? baseProfile.biggestChallenges : ['consistency']

  const hydratedProfile = {
    ...DEFAULT_PROFILE,
    ...baseProfile,
    onboardingDone: true,
    onboardingSkipped: false,
    onboardingCompletedAt: baseProfile.onboardingCompletedAt || Date.now(),
    specialty: resolvedSpecialties[0],
    specialties: resolvedSpecialties,
    sports: resolvedSports,
    fullName: resolvedFullName,
    firstName: resolvedFirstName,
    lastName: resolvedLastName,
    avatarId: baseProfile.avatarId || 'gym_titan',
    weightKg: resolvedWeight,
    workoutDaysPerWeek: resolvedDays,
    experienceYears: resolvedExpYears,
    trainingExperienceRange: baseProfile.trainingExperienceRange || (resolvedExpYears >= 2 ? '2_to_4y' : '1_to_2y'),
    goal: resolvedGoals[0],
    goals: resolvedGoals,
    dailyActivityIntensity: baseProfile.dailyActivityIntensity || baseProfile.dailyActivityLevel || 'moderate',
    sessionDurationMinutes: baseProfile.sessionDurationMinutes || 60,
    dietaryStyle: baseProfile.dietaryStyle || 'standard',
    biggestChallenge: resolvedChallenges[0],
    biggestChallenges: resolvedChallenges,
    _ts: Date.now(),
  }

  // If already deep profile or all 18 steps check out, ensure deepProfileDone is true
  const stats = getQuestionnaireStats(hydratedProfile)
  if (baseProfile.deepProfileDone || baseProfile.fullAnalysisDone || stats.isComplete) {
    hydratedProfile.deepProfileDone = true
    hydratedProfile.fullAnalysisDone = true
  }

  state.profile = hydratedProfile
  state.trialPlanAdopted = true
  state.trialPlanDismissed = true

  return state
}
