// The answer catalogues of the BioPad profile questionnaire.
//
// Persian-labelled option lists, the muscle/injury maps built from them and the three small
// helpers that decide how a multi-choice answer is stored. Pure data: nothing here reads the
// store, so the questionnaire steps and the profile views can both take from it.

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

export const FOCUS_MUSCLE_OPTIONS = [
  { id: 'all', label: 'کل بدن (Full Body)' },
  { id: 'chest', label: 'سینه' },
  { id: 'shoulders_back', label: 'سرشانه و پشت' },
  { id: 'shoulders', label: 'سرشانه' },
  { id: 'back', label: 'زیربغل و پشت' },
  { id: 'arms', label: 'بازو' },
  { id: 'biceps', label: 'جلو بازو' },
  { id: 'triceps', label: 'پشت بازو' },
  { id: 'abs', label: 'شکم و پهلو' },
  { id: 'legs', label: 'پا' },
  { id: 'quads', label: 'چهار سر ران' },
  { id: 'hamstrings', label: 'پشت ران' },
  { id: 'glutes', label: 'باسن (گلوت)' },
  { id: 'calves', label: 'ساق پا' },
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

export function choiceList(list, fallback) {
  if (Array.isArray(list)) return list.filter(Boolean)
  return fallback ? [fallback] : []
}
