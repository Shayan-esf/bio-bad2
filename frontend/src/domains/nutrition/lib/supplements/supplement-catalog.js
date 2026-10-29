/**
 * Comprehensive Supplement Catalog, Presets & Prescriptions Engine
 * Includes all 69 standard athletic supplements, categories, default dosages,
 * timings, usage instructions, and 1-click stack presets.
 */

export const SUPPLEMENT_CATEGORIES = [
  { id: 'all', label: 'همه مکمل‌ها', icon: 'sparkles' },
  { id: 'protein_carbs', label: 'پروتئین و کربوهیدرات', icon: 'dumbbell' },
  { id: 'amino_acids', label: 'آمینواسیدها و ریکاوری', icon: 'activity' },
  { id: 'performance', label: 'انرژی و قبل تمرین', icon: 'bolt' },
  { id: 'vitamins_minerals', label: 'ویتامین و مینرال', icon: 'sun' },
  { id: 'fat_burners', label: 'چربی‌سوز و کات', icon: 'flame' },
  { id: 'health_joints', label: 'مفاصل و سلامت عمومی', icon: 'shield' },
]

export const QUICK_TIMING_PRESETS = [
  'ناشتا صبح با آب',
  'همراه با وعده صبحانه',
  '۳۰ دقیقه قبل از تمرین',
  'حین تمرین ورزشی',
  'بلافاصله بعد از تمرین',
  'همراه با ناهار',
  'همراه با شام',
  '۳۰ دقیقه قبل از خواب',
  'بین وعده‌های غذایی',
  'روزهای غیرتمرینی: صبح',
]

export const QUICK_DOSAGE_PRESETS = [
  '۱ پیمانه (۳۰ گرم)',
  '۲ پیمانه (۶۰ گرم)',
  '۵ گرم (۱ قاشق چای‌خوری)',
  '۱۰ گرم',
  '۱ عدد قرص',
  '۲ عدد کپسول',
  '۱ کپسول ژله‌ای',
  '۱ ویال خوراکی',
  '۳ گرم',
  '۵۰۰ میلی‌گرم',
  '۱۰۰۰ میلی‌گرم',
]

export const QUICK_METHOD_PRESETS = [
  'حل در ۳۰۰ میلی‌لیتر آب خنک',
  'همراه با یک لیوان آب فراوان بعد از غذا',
  'همراه با آبمیوه شیرین یا کربوهیدرات ساده',
  'همراه با یک لیوان شیر کم‌چرب',
  'با معده خالی با حداقل ۲۵۰ میلی‌لیتر آب',
  'همراه با وعده غذایی حاوی چربی‌های سالم',
  'زیرزبانی یا جویدنی',
]

export const SUPPLEMENT_CATALOG = [
  // 1. مولتی ویتامین
  {
    id: 'multivitamin',
    name: 'مولتی ویتامین',
    category: 'vitamins_minerals',
    defaultDosage: '۱ عدد قرص',
    defaultTiming: 'همراه با وعده صبحانه',
    defaultMethod: 'همراه با یک لیوان آب بعد از غذا',
    tag: 'پایه سلامت',
    icon: 'sparkles',
  },
  // 2. ویتامین B
  {
    id: 'vitamin_b',
    name: 'ویتامین B',
    category: 'vitamins_minerals',
    defaultDosage: '۱ عدد قرص',
    defaultTiming: 'همراه با صبحانه یا ناهار',
    defaultMethod: 'همراه با یک لیوان آب',
    tag: 'انرژی و متابولیسم',
    icon: 'sun',
  },
  // 3. ویتامین K
  {
    id: 'vitamin_k',
    name: 'ویتامین K',
    category: 'vitamins_minerals',
    defaultDosage: '۱۰۰ میکروگرم',
    defaultTiming: 'همراه با وعده غذایی چرب',
    defaultMethod: 'همراه با غذا جهت جذب بهتر',
    tag: 'سلامت استخوان و عروق',
    icon: 'shield',
  },
  // 4. ویتامین E
  {
    id: 'vitamin_e',
    name: 'ویتامین E',
    category: 'vitamins_minerals',
    defaultDosage: '۴۰۰ واحد بین‌المللی (IU)',
    defaultTiming: 'همراه با ناهار',
    defaultMethod: 'همراه با وعده غذایی چرب',
    tag: 'آنتی‌اکسیدان قوی',
    icon: 'shield',
  },
  // 5. ویتامین D
  {
    id: 'vitamin_d',
    name: 'ویتامین D',
    category: 'vitamins_minerals',
    defaultDosage: '۱۰۰۰ تا ۲۰۰۰ واحد',
    defaultTiming: 'همراه با وعده ناهار',
    defaultMethod: 'همراه با غذای چرب',
    tag: 'ایمنی و استخوان',
    icon: 'sun',
  },
  // 6. ویتامین C
  {
    id: 'vitamin_c',
    name: 'ویتامین C',
    category: 'vitamins_minerals',
    defaultDosage: '۱۰۰۰ میلی‌گرم',
    defaultTiming: 'صبح ناشتا یا بعد تمرین',
    defaultMethod: 'حل در یک لیوان آب خنک',
    tag: 'تقویت ایمنی',
    icon: 'sparkles',
  },
  // 7. ویتامین A
  {
    id: 'vitamin_a',
    name: 'ویتامین A',
    category: 'vitamins_minerals',
    defaultDosage: '۵۰۰۰ واحد',
    defaultTiming: 'همراه با ناهار',
    defaultMethod: 'همراه با وعده غذایی چرب',
    tag: 'بینایی و پوست',
    icon: 'sun',
  },
  // 8. کمپلکس
  {
    id: 'complex_general',
    name: 'کمپلکس',
    category: 'vitamins_minerals',
    defaultDosage: '۱ عدد قرص',
    defaultTiming: 'صبح‌ها بعد از صبحانه',
    defaultMethod: 'همراه با آب فراوان',
    tag: 'املاح کامل',
    icon: 'sparkles',
  },
  // 9. قرص منیزیم
  {
    id: 'magnesium_tablet',
    name: 'قرص منیزیم',
    category: 'vitamins_minerals',
    defaultDosage: '۲۵۰ تا ۴۰۰ میلی‌گرم',
    defaultTiming: '۳۰ دقیقه قبل از خواب',
    defaultMethod: 'همراه با یک لیوان آب ولرم',
    tag: 'کاهش گرفتگی عضلانی',
    icon: 'moon',
  },
  // 10. روی (Zinc)
  {
    id: 'zinc_mineral',
    name: 'روی (Zinc)',
    category: 'vitamins_minerals',
    defaultDosage: '۳۰ میلی‌گرم',
    defaultTiming: 'بعد از ناهار یا شب',
    defaultMethod: 'با معده پر همراه با آب',
    tag: 'تستوسترون و ایمنی',
    icon: 'shield',
  },
  // 11. قرص سلنیوم
  {
    id: 'selenium_tablet',
    name: 'قرص سلنیوم',
    category: 'vitamins_minerals',
    defaultDosage: '۲۰۰ میکروگرم',
    defaultTiming: 'همراه با صبحانه',
    defaultMethod: 'همراه با آب',
    tag: 'تیروئید و آنتی‌اکسیدان',
    icon: 'shield',
  },
  // 12. ویتامین D3
  {
    id: 'vitamin_d3',
    name: 'ویتامین D3',
    category: 'vitamins_minerals',
    defaultDosage: '۵۰۰۰ واحد (یا ماهیانه ۵۰ هزار)',
    defaultTiming: 'همراه با وعده ناهار',
    defaultMethod: 'همراه با غذای چرب',
    tag: 'جذب کلسیم و تستوسترون',
    icon: 'sun',
  },
  // 13. ویتامین B1
  {
    id: 'vitamin_b1',
    name: 'ویتامین B1',
    category: 'vitamins_minerals',
    defaultDosage: '۱۰۰ تا ۳۰۰ میلی‌گرم',
    defaultTiming: 'همراه با صبحانه',
    defaultMethod: 'همراه با آب',
    tag: 'تیامین / انرژی اعصاب',
    icon: 'bolt',
  },
  // 14. ویتامین B2
  {
    id: 'vitamin_b2',
    name: 'ویتامین B2',
    category: 'vitamins_minerals',
    defaultDosage: '۵۰ میلی‌گرم',
    defaultTiming: 'همراه با ناهار',
    defaultMethod: 'همراه با آب',
    tag: 'ریبوفلاوین',
    icon: 'sun',
  },
  // 15. ویتامین B3
  {
    id: 'vitamin_b3',
    name: 'ویتامین B3',
    category: 'vitamins_minerals',
    defaultDosage: '۱۰۰ میلی‌گرم',
    defaultTiming: 'همراه با غذا',
    defaultMethod: 'همراه با آب',
    tag: 'نیاسین / پمپاژ خون',
    icon: 'activity',
  },
  // 16. ویتامین B4
  {
    id: 'vitamin_b4',
    name: 'ویتامین B4',
    category: 'vitamins_minerals',
    defaultDosage: '۲۵۰ میلی‌گرم',
    defaultTiming: 'همراه با وعده غذا',
    defaultMethod: 'همراه با آب',
    tag: 'کولین و تمرکز',
    icon: 'sparkles',
  },
  // 17. ویتامین B5
  {
    id: 'vitamin_b5',
    name: 'ویتامین B5',
    category: 'vitamins_minerals',
    defaultDosage: '۵۰۰ میلی‌گرم',
    defaultTiming: 'همراه با غذا',
    defaultMethod: 'همراه با آب',
    tag: 'پانتوتنیک اسید',
    icon: 'sun',
  },
  // 18. ویتامین B6
  {
    id: 'vitamin_b6',
    name: 'ویتامین B6',
    category: 'vitamins_minerals',
    defaultDosage: '۴۰ تا ۱۰۰ میلی‌گرم',
    defaultTiming: 'همراه با وعده پرپروتئین',
    defaultMethod: 'همراه با آب',
    tag: 'سنتز پروتئین',
    icon: 'bolt',
  },
  // 19. ویتامین B7
  {
    id: 'vitamin_b7',
    name: 'ویتامین B7',
    category: 'vitamins_minerals',
    defaultDosage: '۵۰۰۰ میکروگرم',
    defaultTiming: 'صبح ناشتا یا با صبحانه',
    defaultMethod: 'همراه با یک لیوان آب',
    tag: 'بیوتین / پوست و مو',
    icon: 'sparkles',
  },
  // 20. ویتامین B8
  {
    id: 'vitamin_b8',
    name: 'ویتامین B8',
    category: 'vitamins_minerals',
    defaultDosage: '۱۰۰۰ میلی‌گرم',
    defaultTiming: 'همراه با غذا',
    defaultMethod: 'همراه با آب',
    tag: 'اینوزیتول / آرامش اعصاب',
    icon: 'moon',
  },
  // 21. ویتامین B9
  {
    id: 'vitamin_b9',
    name: 'ویتامین B9',
    category: 'vitamins_minerals',
    defaultDosage: '۱ میلی‌گرم',
    defaultTiming: 'همراه با صبحانه',
    defaultMethod: 'همراه با آب',
    tag: 'اسید فولیک / خون‌سازی',
    icon: 'activity',
  },
  // 22. ویتامین B10
  {
    id: 'vitamin_b10',
    name: 'ویتامین B10',
    category: 'vitamins_minerals',
    defaultDosage: '۱۰۰ میلی‌گرم',
    defaultTiming: 'همراه با ناهار',
    defaultMethod: 'همراه با آب',
    tag: 'پابا (PABA)',
    icon: 'sun',
  },
  // 23. ویتامین B11
  {
    id: 'vitamin_b11',
    name: 'ویتامین B11',
    category: 'vitamins_minerals',
    defaultDosage: '۴۰۰ میکروگرم',
    defaultTiming: 'همراه با صبحانه',
    defaultMethod: 'همراه با آب',
    tag: 'فولات سلولی',
    icon: 'sparkles',
  },
  // 24. ویتامین B12
  {
    id: 'vitamin_b12',
    name: 'ویتامین B12',
    category: 'vitamins_minerals',
    defaultDosage: '۱۰۰۰ میکروگرم',
    defaultTiming: 'صبح‌ها زیرزبانی یا همراه غذا',
    defaultMethod: 'حل زیر زبان یا بلع با آب',
    tag: 'اکسیژن‌رسانی و CNS',
    icon: 'bolt',
  },
  // 25. کوآنزیم Q10
  {
    id: 'coenzyme_q10',
    name: 'کوآنزیم Q10',
    category: 'health_joints',
    defaultDosage: '۱۰۰ میلی‌گرم',
    defaultTiming: 'همراه با صبحانه یا ناهار',
    defaultMethod: 'همراه با وعده غذایی چرب',
    tag: 'میتوکندری و سلامت قلب',
    icon: 'heart',
  },
  // 26. آهن
  {
    id: 'iron_mineral',
    name: 'آهن',
    category: 'vitamins_minerals',
    defaultDosage: '۱ عدد قرص (با نظر پزشک)',
    defaultTiming: 'شب‌ها قبل خواب با شکم خالی',
    defaultMethod: 'همراه با آب پرتقال یا ویتامین C',
    tag: 'هموگلوبین و رفع خستگی',
    icon: 'shield',
  },
  // 27. آلفا لیپوئیک اسید (ALA)
  {
    id: 'ala_antioxidant',
    name: 'آلفا لیپوئیک اسید (ALA)',
    category: 'health_joints',
    defaultDosage: '۳۰۰ تا ۶۰۰ میلی‌گرم',
    defaultTiming: '۳۰ دقیقه قبل از وعده پرکربوهیدرات',
    defaultMethod: 'همراه با یک لیوان آب',
    tag: 'حساسیت انسولینی',
    icon: 'flame',
  },
  // 28. رزوراترول
  {
    id: 'resveratrol',
    name: 'رزوراترول',
    category: 'health_joints',
    defaultDosage: '۲۵۰ میلی‌گرم',
    defaultTiming: 'همراه با صبحانه',
    defaultMethod: 'همراه با چربی سالم',
    tag: 'طول عمر و آنتی‌اکسیدان',
    icon: 'sparkles',
  },
  // 29. بتا کاروتن
  {
    id: 'beta_carotene',
    name: 'بتا کاروتن',
    category: 'vitamins_minerals',
    defaultDosage: '۱۵ میلی‌گرم',
    defaultTiming: 'همراه با ناهار',
    defaultMethod: 'همراه با وعده غذایی',
    tag: 'پیش‌ساز ویتامین A',
    icon: 'sun',
  },
  // 30. بیوتین (B7)
  {
    id: 'biotin_b7',
    name: 'بیوتین (B7)',
    category: 'vitamins_minerals',
    defaultDosage: '۵۰۰۰ میکروگرم',
    defaultTiming: 'همراه با صبحانه',
    defaultMethod: 'همراه با آب',
    tag: 'تقویت ریشه مو و ناخن',
    icon: 'sparkles',
  },
  // 31. پروتئین وی
  {
    id: 'whey_protein',
    name: 'پروتئین وی',
    category: 'protein_carbs',
    defaultDosage: '۱ پیمانه (۳۰ گرم)',
    defaultTiming: 'بلافاصله بعد از تمرین',
    defaultMethod: 'حل در ۳۰۰ میلی‌لیتر آب خنک یا شیر کم‌چرب',
    tag: 'هایپرتروفی و سنتز پروتئین',
    icon: 'dumbbell',
  },
  // 32. پروتئین کازئین
  {
    id: 'casein_protein',
    name: 'پروتئین کازئین',
    category: 'protein_carbs',
    defaultDosage: '۱ پیمانه (۳۰ گرم)',
    defaultTiming: '۳۰ دقیقه قبل از خواب',
    defaultMethod: 'مخلوط با آب یا شیر کم‌چرب به صورت غلیظ',
    tag: 'آنتی‌کاتابولیک شبانه',
    icon: 'moon',
  },
  // 33. کراتین
  {
    id: 'creatine_monohydrate',
    name: 'کراتین',
    category: 'performance',
    defaultDosage: '۵ گرم',
    defaultTiming: 'بلافاصله بعد از تمرین (یا صبح در استراحت)',
    defaultMethod: 'همراه با یک لیوان آبمیوه یا آب ولرم',
    tag: 'افزایش قدرت و حجم عضلانی',
    icon: 'bolt',
  },
  // 34. مکمل BCAA
  {
    id: 'bcaa_supplement',
    name: 'مکمل BCAA',
    category: 'amino_acids',
    defaultDosage: '۵ تا ۱۰ گرم',
    defaultTiming: 'حین تمرین ورزشی',
    defaultMethod: 'حل در شیکر آب سرد و نوشیدن تدریجی',
    tag: 'جلوگیری از ریزش عضله',
    icon: 'activity',
  },
  // 35. مکمل لوسین
  {
    id: 'leucine_supplement',
    name: 'مکمل لوسین',
    category: 'amino_acids',
    defaultDosage: '۳ تا ۵ گرم',
    defaultTiming: 'همراه با شیک بعد تمرین',
    defaultMethod: 'حل در شیکر پروتئین',
    tag: 'محرک مسیر mTOR',
    icon: 'bolt',
  },
  // 36. مکمل ایزولوسین
  {
    id: 'isoleucine_supplement',
    name: 'مکمل ایزولوسین',
    category: 'amino_acids',
    defaultDosage: '۲ تا ۳ گرم',
    defaultTiming: 'حین یا بعد از تمرین',
    defaultMethod: 'همراه با آب',
    tag: 'جذب گلوکز عضلانی',
    icon: 'activity',
  },
  // 37. مکمل والین
  {
    id: 'valine_supplement',
    name: 'مکمل والین',
    category: 'amino_acids',
    defaultDosage: '۲ تا ۳ گرم',
    defaultTiming: 'حین تمرین',
    defaultMethod: 'همراه با آب',
    tag: 'ریکاوری و انرژی بافت‌ها',
    icon: 'activity',
  },
  // 38. مکمل EAA
  {
    id: 'eaa_supplement',
    name: 'مکمل EAA',
    category: 'amino_acids',
    defaultDosage: '۱۰ گرم',
    defaultTiming: 'حین تمرین یا ناشتا',
    defaultMethod: 'حل در ۵۰۰ میلی‌لیتر آب سرد',
    tag: 'آمینواسیدهای ضروری کامل',
    icon: 'sparkles',
  },
  // 39. گینر
  {
    id: 'gainer_mass',
    name: 'گینر',
    category: 'protein_carbs',
    defaultDosage: '۲ پیمانه (۱۰۰ تا ۱۵۰ گرم)',
    defaultTiming: 'بین صبحانه و ناهار و بعد از تمرین',
    defaultMethod: 'مخلوط با ۴۰۰ میلی‌لیتر آب یا شیر پرچرب',
    tag: 'افزایش وزن و حجم سریع',
    icon: 'dumbbell',
  },
  // 40. پری‌ورکات
  {
    id: 'preworkout_blend',
    name: 'پری‌ورکات',
    category: 'performance',
    defaultDosage: '۱ اسکوپ',
    defaultTiming: '۲۰ تا ۳۰ دقیقه قبل از تمرین',
    defaultMethod: 'حل در ۲۵۰ میلی‌لیتر آب خنک با معده سبک',
    tag: 'انرژی انفجاری و تمرکز',
    icon: 'flame',
  },
  // 41. بتا آلانین
  {
    id: 'beta_alanine',
    name: 'بتا آلانین',
    category: 'performance',
    defaultDosage: '۳ تا ۵ گرم',
    defaultTiming: '۲۰ دقیقه قبل تمرین (یا تقسیم در طول روز)',
    defaultMethod: 'حل در آب',
    tag: 'بافر اسید لاکتیک و استقامت',
    icon: 'bolt',
  },
  // 42. سیترولین مالات
  {
    id: 'citrulline_malate',
    name: 'سیترولین مالات',
    category: 'performance',
    defaultDosage: '۶ تا ۸ گرم',
    defaultTiming: '۳۰ تا ۴۵ دقیقه قبل از تمرین',
    defaultMethod: 'حل در آب سرد',
    tag: 'پمپاژ نیتریک اکسید و عروق',
    icon: 'activity',
  },
  // 43. کافئین
  {
    id: 'caffeine_pill',
    name: 'کافئین',
    category: 'performance',
    defaultDosage: '۲۰۰ میلی‌گرم',
    defaultTiming: '۳۰ دقیقه قبل از تمرین',
    defaultMethod: 'همراه با یک لیوان آب',
    tag: 'افزایش توان و چربی‌سوزی',
    icon: 'bolt',
  },
  // 44. ترموژنیک‌ها
  {
    id: 'thermogenics',
    name: 'ترموژنیک‌ها',
    category: 'fat_burners',
    defaultDosage: '۱ کپسول',
    defaultTiming: 'صبح ناشتا یا قبل از هوازی',
    defaultMethod: 'همراه با دو لیوان آب فراوان',
    tag: 'افزایش دمای بدن و کالری‌سوزی',
    icon: 'flame',
  },
  // 45. ال-کارنیتین
  {
    id: 'l_carnitine',
    name: 'ال-کارنیتین',
    category: 'fat_burners',
    defaultDosage: '۱۰۰۰ تا ۲۰۰۰ میلی‌گرم (۱ ویال)',
    defaultTiming: '۳۰ دقیقه قبل از تمرین هوازی',
    defaultMethod: 'نوشیدن ویال خالص یا رقیق در آب',
    tag: 'انتقال اسید چرب به میتوکندری',
    icon: 'flame',
  },
  // 46. چربی سوز CLA
  {
    id: 'cla_fatburner',
    name: 'چربی سوز CLA',
    category: 'fat_burners',
    defaultDosage: '۱ تا ۲ عدد سافت‌ژل (۱۰۰۰ میلی‌گرم)',
    defaultTiming: 'همراه با ناهار و شام',
    defaultMethod: 'همراه با وعده غذایی',
    tag: 'حفظ توده عضلانی در کات',
    icon: 'shield',
  },
  // 47. گلوتامین
  {
    id: 'glutamine_powder',
    name: 'گلوتامین',
    category: 'amino_acids',
    defaultDosage: '۵ گرم',
    defaultTiming: 'بلافاصله بعد تمرین یا قبل خواب',
    defaultMethod: 'حل در آب یا شیکر بعد از تمرین',
    tag: 'ریکاوری روده و ایمنی عضلات',
    icon: 'shield',
  },
  // 48. زینک + منیزیم (ZMA)
  {
    id: 'zma_complex',
    name: 'زینک + منیزیم (ZMA)',
    category: 'health_joints',
    defaultDosage: '۲ تا ۳ کپسول',
    defaultTiming: '۳۰ تا ۶۰ دقیقه قبل از خواب',
    defaultMethod: 'با معده خالی بدون لبنیات',
    tag: 'بهبود خواب عمیق و هورمون‌ها',
    icon: 'moon',
  },
  // 49. جوینت ساپورت
  {
    id: 'joint_support',
    name: 'جوینت ساپورت',
    category: 'health_joints',
    defaultDosage: '۱ تا ۲ عدد قرص',
    defaultTiming: 'همراه با وعده ناهار',
    defaultMethod: 'همراه با آب بعد از غذا',
    tag: 'محافظت از غضروف و مفاصل',
    icon: 'shield',
  },
  // 50. مکمل HMB
  {
    id: 'hmb_supplement',
    name: 'مکمل HMB',
    category: 'amino_acids',
    defaultDosage: '۳ گرم',
    defaultTiming: 'یک ساعت قبل از تمرین سنگین',
    defaultMethod: 'همراه با آب',
    tag: 'قوی‌ترین آنتی‌کاتابولیک عضلانی',
    icon: 'shield',
  },
  // 51. آرژنین
  {
    id: 'arginine_supplement',
    name: 'آرژنین',
    category: 'performance',
    defaultDosage: '۳ تا ۵ گرم',
    defaultTiming: '۳۰ دقیقه قبل تمرین یا قبل خواب',
    defaultMethod: 'با معده خالی همراه با آب',
    tag: 'ترشح هورمون رشد و عروق',
    icon: 'activity',
  },
  // 52. پروتئین ایزوله
  {
    id: 'whey_isolate',
    name: 'پروتئین ایزوله',
    category: 'protein_carbs',
    defaultDosage: '۱ پیمانه (۳۰ گرم)',
    defaultTiming: 'بلافاصله بعد از تمرین یا صبح',
    defaultMethod: 'حل در ۲۵۰ میلی‌لیتر آب خنک',
    tag: 'پروتئین خالص با صفر چربی و قند',
    icon: 'dumbbell',
  },
  // 53. قرص کلسیم
  {
    id: 'calcium_tablet',
    name: 'قرص کلسیم',
    category: 'vitamins_minerals',
    defaultDosage: '۵۰۰ تا ۱۰۰۰ میلی‌گرم',
    defaultTiming: 'همراه با شام یا قبل از خواب',
    defaultMethod: 'همراه با یک لیوان آب',
    tag: 'تراکم استخوان و انقباض عضلانی',
    icon: 'shield',
  },
  // 54. قرص کرومیوم
  {
    id: 'chromium_picolinate',
    name: 'قرص کرومیوم',
    category: 'vitamins_minerals',
    defaultDosage: '۲۰۰ میکروگرم',
    defaultTiming: 'قبل از وعده پرکربوهیدرات',
    defaultMethod: 'همراه با آب',
    tag: 'تنظیم قند خون و مهار اشتهای قند',
    icon: 'flame',
  },
  // 55. مکمل MSM
  {
    id: 'msm_supplement',
    name: 'مکمل MSM',
    category: 'health_joints',
    defaultDosage: '۱۰۰۰ تا ۱۵۰۰ میلی‌گرم',
    defaultTiming: 'همراه با ناهار',
    defaultMethod: 'همراه با غذا',
    tag: 'کاهش التهاب تاندون و مفاصل',
    icon: 'shield',
  },
  // 56. قرص سلن پلاس
  {
    id: 'selen_plus',
    name: 'قرص سلن پلاس',
    category: 'vitamins_minerals',
    defaultDosage: '۱ عدد قرص',
    defaultTiming: 'همراه با ناهار',
    defaultMethod: 'همراه با یک لیوان آب',
    tag: 'سلنیوم + ویتامین‌های A, C, E',
    icon: 'sparkles',
  },
  // 57. زینک پلاس
  {
    id: 'zinc_plus',
    name: 'زینک پلاس',
    category: 'vitamins_minerals',
    defaultDosage: '۱ کپسول',
    defaultTiming: 'بعد از ناهار',
    defaultMethod: 'همراه با آب فراوان با معده پر',
    tag: 'روی + ب‌کمپلکس',
    icon: 'shield',
  },
  // 58. سدیم
  {
    id: 'sodium_electrolyte',
    name: 'سدیم',
    category: 'vitamins_minerals',
    defaultDosage: '۵۰۰ تا ۱۰۰۰ میلی‌گرم',
    defaultTiming: 'حین یا قبل تمرینات پرتعریق',
    defaultMethod: 'محلول در آب تمرین (ایزوتونیک)',
    tag: 'الکترولیت و جلوگیری از افت فشار',
    icon: 'droplet',
  },
  // 59. امگا 3
  {
    id: 'omega_3',
    name: 'امگا 3',
    category: 'health_joints',
    defaultDosage: '۱ تا ۲ عدد سافت‌ژل (۱۰۰۰mg)',
    defaultTiming: 'همراه با وعده ناهار یا شام',
    defaultMethod: 'همراه با غذای چرب بدون جویدن',
    tag: 'سلامت قلب، مغز و مفاصل',
    icon: 'heart',
  },
  // 60. آمینو
  {
    id: 'amino_tablet',
    name: 'آمینو',
    category: 'amino_acids',
    defaultDosage: '۳ تا ۵ عدد قرص',
    defaultTiming: 'قبل و بعد از جلسه تمرین',
    defaultMethod: 'همراه با آب فراوان',
    tag: 'تغذیه پیوسته عضلانی',
    icon: 'dumbbell',
  },
  // 61. امگا
  {
    id: 'omega_blend',
    name: 'امگا',
    category: 'health_joints',
    defaultDosage: '۱ کپسول',
    defaultTiming: 'همراه با وعده غذایی',
    defaultMethod: 'همراه با آب',
    tag: 'امگا ۳، ۶ و ۹ ترکیبی',
    icon: 'heart',
  },
  // 62. لیپوسیکس
  {
    id: 'lipo_6',
    name: 'لیپوسیکس',
    category: 'fat_burners',
    defaultDosage: '۱ تا ۲ کپسول مایع',
    defaultTiming: 'صبح ناشتا و بعدازظهر',
    defaultMethod: 'با حداقل یک لیوان پر آب (حداقل ۶ ساعت قبل خواب)',
    tag: 'چربی‌سوز ترموژنیک قوی',
    icon: 'flame',
  },
  // 63. کلاژن ویتامین c
  {
    id: 'collagen_vit_c',
    name: 'کلاژن ویتامین c',
    category: 'health_joints',
    defaultDosage: '۱ ساشه یا ۱۰ گرم',
    defaultTiming: 'صبح ناشتا یا قبل از خواب',
    defaultMethod: 'حل در آب ولرم یا آبمیوه',
    tag: 'ترمیم تاندون، رباط و پوست',
    icon: 'sparkles',
  },
  // 64. نوربیون خوراکی
  {
    id: 'oral_neurobion',
    name: 'نوربیون خوراکی',
    category: 'vitamins_minerals',
    defaultDosage: '۱ ویال یا قرص',
    defaultTiming: 'صبح‌ها بعد از صبحانه',
    defaultMethod: 'نوشیدن ویال با یک لیوان آب',
    tag: 'ویتامین‌های B1, B6, B12 با دوز بالا',
    icon: 'bolt',
  },
  // 65. قرص بکمپلکس
  {
    id: 'b_complex_pill',
    name: 'قرص بکمپلکس',
    category: 'vitamins_minerals',
    defaultDosage: '۱ عدد قرص',
    defaultTiming: 'همراه با وعده صبحانه',
    defaultMethod: 'همراه با یک لیوان آب',
    tag: 'مجموعه کامل ویتامین‌های B',
    icon: 'sun',
  },
  // 66. کرب دکستور یا مالتودکسترین
  {
    id: 'carb_dextrose_maltodextrin',
    name: 'کرب دکستور یا مالتودکسترین',
    category: 'protein_carbs',
    defaultDosage: '۳۰ تا ۵۰ گرم',
    defaultTiming: 'بلافاصله بعد از تمرین یا حین تمرین',
    defaultMethod: 'مخلوط با پروتئین وی در آب خنک',
    tag: 'پر کردن سریع ذخایر گلیکوژن',
    icon: 'bolt',
  },
  // 67. منیزیم سیترات
  {
    id: 'magnesium_citrate',
    name: 'منیزیم سیترات',
    category: 'vitamins_minerals',
    defaultDosage: '۳۰۰ میلی‌گرم',
    defaultTiming: 'یک ساعت قبل از خواب',
    defaultMethod: 'حل در آب یا بلع قرص با آب ولرم',
    tag: 'جذب فوق‌العاده بالا و آرامش اعصاب',
    icon: 'moon',
  },
  // 68. پودر سفیده تخم مرغ
  {
    id: 'egg_white_powder',
    name: 'پودر سفیده تخم مرغ',
    category: 'protein_carbs',
    defaultDosage: '۳۰ گرم (معادل ۸ سفیده)',
    defaultTiming: 'میان‌وعده صبح یا قبل خواب',
    defaultMethod: 'مخلوط با آب یا پخت در پنکیک رژیمی',
    tag: 'آلبومین خالص طبیعی با ارزش بیولوژیک بالا',
    icon: 'dumbbell',
  },
  // 69. قرص آلگومد
  {
    id: 'algomed_tablet',
    name: 'قرص آلگومد',
    category: 'health_joints',
    defaultDosage: '۲ تا ۳ عدد قرص',
    defaultTiming: 'نیم ساعت قبل از غذا',
    defaultMethod: 'همراه با آب فراوان',
    tag: 'کلرلا ولگاریس خالص / سم‌زدایی و املاح',
    icon: 'shield',
  },
]

export const SUPPLEMENT_STACKS = [
  {
    id: 'hypertrophy_stack',
    name: '🚀 استک حجم خشک و هایپرتروفی',
    desc: 'پروتئین وی + کراتین + مولتی ویتامین + امگا ۳',
    target: 'افزایش حجم عضلانی خالص بدون افزایش چربی',
    supplements: [
      { name: 'پروتئین وی', dosage: '۱ پیمانه (۳۰ گرم)', timing: 'بلافاصله بعد از تمرین', method: 'حل در ۳۰۰ میلی‌لیتر آب خنک' },
      { name: 'کراتین', dosage: '۵ گرم', timing: 'بلافاصله بعد از تمرین', method: 'همراه با آبمیوه یا شیک پروتئین' },
      { name: 'مولتی ویتامین', dosage: '۱ عدد قرص', timing: 'همراه با وعده صبحانه', method: 'همراه با آب بعد از غذا' },
      { name: 'امگا 3', dosage: '۱ عدد کپسول', timing: 'همراه با ناهار', method: 'همراه با وعده غذایی' },
    ],
  },
  {
    id: 'cutting_stack',
    name: '🔥 استک کات و چربی‌سوزی حرفه‌ای',
    desc: 'پروتئین ایزوله + کافئین + ال-کارنیتین + چربی سوز CLA',
    target: 'حفظ توده عضلانی با حداکثر اکسیداسیون چربی',
    supplements: [
      { name: 'پروتئین ایزوله', dosage: '۱ پیمانه (۳۰ گرم)', timing: 'بلافاصله بعد از تمرین', method: 'حل در ۲۵۰ میلی‌لیتر آب خنک' },
      { name: 'ال-کارنیتین', dosage: '۱۰۰۰ میلی‌گرم', timing: '۳۰ دقیقه قبل از تمرین', method: 'ویال خوراکی قبل از هوازی' },
      { name: 'کافئین', dosage: '۲۰۰ میلی‌گرم', timing: '۳۰ دقیقه قبل از تمرین', method: 'همراه با یک لیوان آب' },
      { name: 'چربی سوز CLA', dosage: '۱۰۰۰ میلی‌گرم', timing: 'همراه با ناهار و شام', method: 'همراه با وعده غذایی' },
    ],
  },
  {
    id: 'recovery_joints_stack',
    name: '🛡️ استک ریکاوری و مفاصل سنگین',
    desc: 'گلوتامین + مکمل BCAA + جوینت ساپورت + منیزیم سیترات',
    target: 'ترمیم بافت مفصلی، رفع کوفتگی DOMS و آرامش سیستم عصبی',
    supplements: [
      { name: 'گلوتامین', dosage: '۵ گرم', timing: 'بلافاصله بعد تمرین', method: 'حل در آب یا شیکر بعد از تمرین' },
      { name: 'مکمل BCAA', dosage: '۷ گرم', timing: 'حین تمرین ورزشی', method: 'حل در شیکر آب سرد و نوشیدن تدریجی' },
      { name: 'جوینت ساپورت', dosage: '۱ عدد قرص', timing: 'همراه با وعده ناهار', method: 'همراه با آب بعد از غذا' },
      { name: 'منیزیم سیترات', dosage: '۳۰۰ میلی‌گرم', timing: 'یک ساعت قبل از خواب', method: 'همراه با آب ولرم' },
    ],
  },
  {
    id: 'pump_power_stack',
    name: '⚡ استک پمپ و عملکرد پیش از تمرین',
    desc: 'پری‌ورکات + سیترولین مالات + بتا آلانین',
    target: 'اتساع عروقی حداکثری، بافر اسید لاکتیک و تمرکز بالا',
    supplements: [
      { name: 'پری‌ورکات', dosage: '۱ اسکوپ', timing: '۲۰ دقیقه قبل از تمرین', method: 'حل در ۲۵۰ میلی‌لیتر آب با شکم سبک' },
      { name: 'سیترولین مالات', dosage: '۶ گرم', timing: '۳۰ دقیقه قبل از تمرین', method: 'حل در آب سرد' },
      { name: 'بتا آلانین', dosage: '۳ گرم', timing: '۲۰ دقیقه قبل تمرین', method: 'همراه با آب' },
    ],
  },
  {
    id: 'wellness_immunity_stack',
    name: '🌿 استک سلامت پایه و سیستم ایمنی',
    desc: 'قرص بکمپلکس + ویتامین D3 + زینک پلاس + ویتامین C',
    target: 'تقویت سیستم ایمنی و بازدهی متابولیک ورزشکار',
    supplements: [
      { name: 'قرص بکمپلکس', dosage: '۱ عدد قرص', timing: 'همراه با وعده صبحانه', method: 'همراه با یک لیوان آب' },
      { name: 'ویتامین D3', dosage: '۲۰۰۰ واحد', timing: 'همراه با وعده ناهار', method: 'همراه با وعده غذایی چرب' },
      { name: 'زینک پلاس', dosage: '۱ کپسول', timing: 'بعد از ناهار', method: 'با معده پر همراه با آب' },
      { name: 'ویتامین C', dosage: '۱۰۰۰ میلی‌گرم', timing: 'صبح ناشتا یا بعد تمرین', method: 'حل در یک لیوان آب خنک' },
    ],
  },
]

/**
 * Filter supplement catalog by search keyword and category
 */
export function filterSupplements(catalog = SUPPLEMENT_CATALOG, query = '', category = 'all') {
  const q = String(query || '').trim().toLowerCase()
  return catalog.filter(item => {
    const matchesCategory = category === 'all' || item.category === category
    if (!matchesCategory) return false
    if (!q) return true
    return (
      item.name.toLowerCase().includes(q) ||
      (item.tag && item.tag.toLowerCase().includes(q)) ||
      (item.defaultTiming && item.defaultTiming.toLowerCase().includes(q))
    )
  })
}

/**
 * Formats a list of prescribed supplements into a clean, ready-to-share WhatsApp text message
 */
export function formatSupplementsForWhatsApp(supplements = [], traineeName = '') {
  if (!supplements || supplements.length === 0) return ''

  const lines = [
    `📋 *نسخه و برنامه مکمل‌های ورزشی اختصاصی*`,
    traineeName ? `👤 ورزشکار: ${traineeName}` : '',
    `📅 تاریخ تنظیم: ${new Date().toLocaleDateString('fa-IR')}`,
    `----------------------------------------`,
  ].filter(Boolean)

  supplements.forEach((sup, idx) => {
    lines.push(`🔹 *${idx + 1}. ${sup.name}*`)
    lines.push(`   ⚖️ مقدار مصرف: ${sup.dosage || 'طبق تجویز'}`)
    lines.push(`   ⏰ زمان مصرف: ${sup.timing || 'مشخص نشده'}`)
    if (sup.method) {
      lines.push(`   💡 نحوه مصرف: ${sup.method}`)
    }
    lines.push('')
  })

  lines.push(`----------------------------------------`)
  lines.push(`⚠️ *نکته مهم:* نوشیدن حداقل ۳ تا ۴ لیتر آب روزانه و مصرف منظم با معده تعیین‌شده الزامی است.`)
  lines.push(`💪 آرزوی موفقیت و بهترین نتایج در دوره!`)

  return lines.join('\n')
}

/**
 * Chronobiological Timing Windows for Athlete Supplementation
 */
export const TIMING_WINDOWS = [
  { id: 'morning_fasted', label: 'صبح و ناشتا', icon: 'sun', color: 'text-amber-500', bg: 'bg-amber-500/10' },
  { id: 'pre_workout', label: 'قبل از تمرین', icon: 'bolt', color: 'text-orange-500', bg: 'bg-orange-500/10' },
  { id: 'intra_workout', label: 'حین تمرین', icon: 'activity', color: 'text-purple-500', bg: 'bg-purple-500/10' },
  { id: 'post_workout', label: 'بعد از تمرین', icon: 'dumbbell', color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
  { id: 'with_meals', label: 'همراه با وعده‌های غذایی', icon: 'apple', color: 'text-blue-500', bg: 'bg-blue-500/10' },
  { id: 'bedtime', label: 'قبل از خواب', icon: 'moon', color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
  { id: 'general', label: 'سایر زمان‌ها', icon: 'sparkles', color: 'text-neutral-500', bg: 'bg-neutral-500/10' },
]

/**
 * Detects appropriate timing window based on timing text
 */
export function getTimingWindowForSupplement(timingStr = '') {
  const t = String(timingStr || '').toLowerCase()
  if (t.includes('ناشتا') || t.includes('صبح') || t.includes('صبحانه') || t.includes('بیدار')) {
    return 'morning_fasted'
  }
  if (t.includes('قبل از تمرین') || t.includes('قبل تمرین') || t.includes('پیش از تمرین') || t.includes('قبل ورزش')) {
    return 'pre_workout'
  }
  if (t.includes('حین تمرین') || t.includes('در طول تمرین') || t.includes('هنگام تمرین') || t.includes('طول تمرین')) {
    return 'intra_workout'
  }
  if (t.includes('بعد از تمرین') || t.includes('بعد تمرین') || t.includes('پس از تمرین') || t.includes('بلافاصله بعد')) {
    return 'post_workout'
  }
  if (t.includes('خواب') || t.includes('شب') || t.includes('آخر شب')) {
    return 'bedtime'
  }
  if (t.includes('ناهار') || t.includes('شام') || t.includes('غذا') || t.includes('وعده')) {
    return 'with_meals'
  }
  return 'general'
}

/**
 * Groups a list of supplements by timing window
 */
export function groupSupplementsByTimingWindow(supplements = []) {
  const map = {}
  TIMING_WINDOWS.forEach(w => {
    map[w.id] = []
  })

  supplements.forEach(sup => {
    const timing = sup.timing || sup.defaultTiming || ''
    const windowId = getTimingWindowForSupplement(timing)
    if (!map[windowId]) map[windowId] = []
    map[windowId].push(sup)
  })

  return TIMING_WINDOWS.map(w => ({
    ...w,
    items: map[w.id] || [],
  })).filter(g => g.items.length > 0)
}

/**
 * Scientific Conflict & Interaction Analysis
 */
export function detectSupplementInteractions(supplements = []) {
  const warnings = []
  if (!Array.isArray(supplements) || supplements.length === 0) return warnings

  const hasItem = query => {
    const q = query.toLowerCase()
    return supplements.some(s => (s.name || '').toLowerCase().includes(q))
  }

  // 1. Caffeine or Pre-workout close to sleep
  const stimCloseToSleep = supplements.some(s => {
    const name = (s.name || '').toLowerCase()
    const timing = (s.timing || '').toLowerCase()
    const isStim = name.includes('کافئین') || name.includes('پری‌ورکات') || name.includes('ترموژنیک') || name.includes('لیپوسیکس')
    const isNight = timing.includes('خواب') || timing.includes('شب') || timing.includes('عصر')
    return isStim && isNight
  })
  if (stimCloseToSleep) {
    warnings.push({
      id: 'stim_sleep_conflict',
      type: 'warning',
      title: 'تداخل محرک با کیفیت خواب عمیق',
      message: 'نیمه‌عمر کافئین و محرک‌ها ۵ الی ۷ ساعت است. مصرف کافئین یا پری‌ورکات نزدیک به خواب باعث سرکوب ترشح هورمون رشد و اختلال در خواب عمیق می‌شود.',
    })
  }

  // 2. Iron and Calcium conflict
  const hasIron = hasItem('آهن')
  const hasCalcium = hasItem('کلسیم')
  if (hasIron && hasCalcium) {
    warnings.push({
      id: 'calcium_iron_conflict',
      type: 'warning',
      title: 'تداخل رقابتی جذب کلسیم و آهن',
      message: 'کلسیم مانع جذب آهن در پرزهای روده می‌شود. لطفاً بین مصرف مکمل کلسیم و آهن حداقل ۲ تا ۳ ساعت فاصله زمانی قرار دهید.',
    })
  }

  // 3. Creatine Hydration Note
  const hasCreatine = hasItem('کراتین')
  if (hasCreatine) {
    warnings.push({
      id: 'creatine_hydration',
      type: 'tip',
      title: 'راهنمای هیدراتاسیون کراتین',
      message: 'کراتین آب را به درون سلول‌های عضلانی هدایت می‌کند. نوشیدن حداقل ۳ تا ۴ لیتر آب روزانه برای جلوگیری از گرفتگی عضلانی و سلامت کلیه ضروری است.',
    })
  }

  // 4. Fat soluble vitamins without fat
  const fatSolubleItems = supplements.filter(s => {
    const name = (s.name || '').toLowerCase()
    const timing = (s.timing || '').toLowerCase()
    const isFatSoluble = name.includes('ویتامین d') || name.includes('ویتامین d3') || name.includes('ویتامین e') || name.includes('ویتامین k') || name.includes('ویتامین a')
    const isFasting = timing.includes('ناشتا') || timing.includes('شکم خالی')
    return isFatSoluble && isFasting
  })
  if (fatSolubleItems.length > 0) {
    warnings.push({
      id: 'fat_soluble_fasting',
      type: 'warning',
      title: 'کاهش جذب ویتامین‌های محلول در چربی با معده خالی',
      message: 'ویتامین‌های D، E، K و A برای جذب نیازمند چربی رژیمی هستند. توصیه می‌شود به جای ناشتا، همراه با وعده ناهار یا غذای چرب مصرف شوند.',
    })
  }

  return warnings
}

/**
 * Directly synchronizes supplements into profile object
 */
export function syncSupplementsToProfile(profile = {}, supplements = []) {
  const supplementNamesOrIds = (supplements || []).map(s => s.id || s.name)
  return {
    ...profile,
    supplements: supplementNamesOrIds,
    prescribedSupplements: supplements || [],
    _ts: Date.now(),
  }
}

