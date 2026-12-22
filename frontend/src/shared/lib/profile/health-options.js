// Medical condition and medication catalogues for health profiling & onboarding

export const MEDICAL_CONDITION_OPTIONS = [
  { id: 'none', labelFa: 'هیچکدام', descFa: 'بدون بیماری زمینه‌ای خاص', isNone: true },
  { id: 'diabetes', labelFa: 'دیابت / قند خون بالا', descFa: 'دیابت نوع ۱ یا ۲، مقاومت به انسولین' },
  { id: 'hypertension', labelFa: 'پرفشاری خون', descFa: 'فشار خون بالا و نوسانات قلبی‌عروقی' },
  { id: 'heart', labelFa: 'بیماری قلبی', descFa: 'آریتمی، سابقه حمله، نارسایی یا تپش قلب' },
  { id: 'kidney', labelFa: 'مشکل کلیوی', descFa: 'سنگ کلیه، کاهش فیلتراسیون، نارسایی' },
  { id: 'liver', labelFa: 'مشکل کبدی', descFa: 'کبد چرب گرید ۱ تا ۳، اختلالات آنزیمی' },
  { id: 'gallbladder', labelFa: 'مشکل کیسه صفرا', descFa: 'سنگ کیسه صفرا، سابقه جراحی یا التهاب' },
  { id: 'digestive', labelFa: 'مشکل گوارشی', descFa: 'سندروم روده تحریک‌پذیر (IBS)، ریفلاکس، زخم معده' },
  { id: 'hypothyroidism', labelFa: 'کم‌کاری تیروئید', descFa: 'کندی سوخت‌وساز و هورمون‌های تیروئیدی' },
  { id: 'bariatric_surgery', labelFa: 'سابقه جراحی چاقی', descFa: 'اسلیو، بای‌پس، مینی‌بای‌پس یا بالون معده' },
  { id: 'food_allergy', labelFa: 'آلرژی غذایی', descFa: 'حساسیت به گلوتن، لاکتوز، آجیل و غیره' },
  { id: 'sleep_issue', labelFa: 'مشکل خواب', descFa: 'بی‌خوابی، آپنه خواب، ریتم شبانه‌روزی نامنظم' },
  { id: 'other', labelFa: 'مورد دیگر', descFa: 'سایر بیماری‌ها یا شرایط خاص پزشکی', isOther: true },
]

export const MEDICATION_OPTIONS = [
  { id: 'none', labelFa: 'دارویی مصرف نمی‌کنم', descFa: 'عدم مصرف داروهای شیمیایی یا هورمونی مداوم', isNone: true },
  { id: 'tirzepatide', labelFa: 'تیرزپاتاید / Tirzepatide', descFa: 'مانجارو، مونجارو' },
  { id: 'semaglutide', labelFa: 'سماگلوتاید / Semaglutide', descFa: 'اوزمپیک، ویگووی، ریبلسوس' },
  { id: 'metformin', labelFa: 'متفورمین / Metformin', descFa: 'کنترل قند و حساسیت به انسولین' },
  { id: 'insulin', labelFa: 'انسولین / Insulin', descFa: 'انسولین رگولار، ان‌پی‌اچ، لانتوس یا نوورپید' },
  { id: 'levothyroxine', labelFa: 'لووتیروکسین / Levothyroxine', descFa: 'تنظیم هورمون تیروئید' },
  { id: 'atorvastatin', labelFa: 'آتورواستاتین / Atorvastatin', descFa: 'کاهش کلسترول و چربی خون' },
  { id: 'rosuvastatin', labelFa: 'رزواستاتین / Rosuvastatin', descFa: 'کاهش کلسترول قوی' },
  { id: 'losartan', labelFa: 'لوزارتان / Losartan', descFa: 'تنظیم فشار خون' },
  { id: 'amlodipine', labelFa: 'آملودیپین / Amlodipine', descFa: 'تنظیم فشار خون و گشادکننده عروق' },
  { id: 'aspirin', labelFa: 'آسپرین / Aspirin', descFa: 'ضدانعقاد و رقیق‌کننده خون' },
  { id: 'omeprazole', labelFa: 'امپرازول / Omeprazole', descFa: 'کاهش اسید معده و ضد ریفلاکس' },
  { id: 'pantoprazole', labelFa: 'پنتوپرازول / Pantoprazole', descFa: 'مهارکننده اسید معده' },
  { id: 'sertraline', labelFa: 'سرترالین / Sertraline', descFa: 'ضدافسردگی و اضطراب (SSRI)' },
  { id: 'fluoxetine', labelFa: 'فلوکستین / Fluoxetine', descFa: 'ضدافسردگی، اشتها و خلق‌وخو' },
  { id: 'contraceptive', labelFa: 'قرص ضدبارداری / Oral contraceptive', descFa: 'ال‌دی، اچ‌دی، یاسمین، دزوسپتیو' },
  { id: 'iron', labelFa: 'مکمل آهن / Iron supplement', descFa: 'فرفولیک، فروس سولفات، سیدرال' },
  { id: 'vitamin_d', labelFa: 'ویتامین D / Vitamin D', descFa: 'ویتامین D3 دوز روزانه یا ماهانه ۵۰,۰۰۰' },
  { id: 'nsaid', labelFa: 'مسکن و ضدالتهاب / NSAID', descFa: 'ژلوفن، بروفن، ناپروکسن، سلکوکسیب' },
  { id: 'beta_blocker', labelFa: 'بتا بلاکر / Beta-blocker', descFa: 'پروپرانولول، متوپرولول، آتنولول' },
  { id: 'sedative', labelFa: 'داروی آرامبخش یا خواب / Sedative', descFa: 'ملاتونین، زولپیدم، کلونازپام، آلپرازولام' },
  { id: 'corticosteroid', labelFa: 'کورتون / Corticosteroid', descFa: 'پردنیزولون، دگزامتازون، هیدروکورتیزون' },
  { id: 'antihistamine', labelFa: 'آنتی‌هیستامین / Antihistamine', descFa: 'سیتریزین، لوراتادین، فکسوفنادین' },
  { id: 'other', labelFa: 'داروی دیگر', descFa: 'سایر داروهای نسخه‌ای یا بدون نسخه', isOther: true },
]

export const FOOD_ALLERGY_OPTIONS = [
  { id: 'none', labelFa: 'حساسیت غذایی ندارم', descFa: 'بدون آلرژی یا عدم تحمل غذایی شناخته‌شده', isNone: true },
  { id: 'gluten', labelFa: 'گلوتن و گندم (سلیاک)', descFa: 'گندم، جو، چاودار، نان و پاستای معمولی' },
  { id: 'lactose', labelFa: 'لاکتوز و لبنیات', descFa: 'شیر، خامه، پنیر، پودر وی، کازئین' },
  { id: 'peanuts', labelFa: 'بادام‌زمینی', descFa: 'بادام‌زمینی، کره بادام‌زمینی و روغن آن' },
  { id: 'tree_nuts', labelFa: 'آجیل و مغزها', descFa: 'گردو، بادام، پسته، فندق، بادام هندی' },
  { id: 'egg', labelFa: 'تخم‌مرغ', descFa: 'سفیده و زرده تخم‌مرغ، سس مایونز و کیک‌ها' },
  { id: 'soy', labelFa: 'سویا', descFa: 'شیر سویا، توفو، لسیتین سویا (E322)' },
  { id: 'sesame', labelFa: 'کنجد و ارده', descFa: 'کنجد، ارده، حلوا ارده، روغن کنجد' },
  { id: 'seafood', labelFa: 'ماهی و غذاهای دریایی', descFa: 'ماهی، میگو، تن ماهی، صدف' },
  { id: 'sulfites', labelFa: 'سولفیت و نگهدارنده‌ها', descFa: 'میوه‌های خشک، سرکه، سس‌های صنعتی (E220-E228)' },
  { id: 'other', labelFa: 'حساسیت غذایی دیگر', descFa: 'مثلاً کیوی، توت‌فرنگی، بادمجان یا ادویه خاص', isOther: true },
]

export const DRUG_ALLERGY_OPTIONS = [
  { id: 'none', labelFa: 'حساسیت دارویی ندارم', descFa: 'بدون سابقه واکنش حساسیتی به داروها', isNone: true },
  { id: 'penicillin', labelFa: 'پنی‌سیلین‌ها', descFa: 'پنی‌سیلین، آموکسی‌سیلین، کوآموکسی‌کلاو، آمپی‌سیلین' },
  { id: 'cephalosporin', labelFa: 'سفالوسپورین‌ها', descFa: 'سفکسیم، سفالکسین، سفتریاکسون، سفازولین' },
  { id: 'sulfonamide', labelFa: 'سولفونامیدها (سولفا)', descFa: 'کوتریموکسازول، سولفاسالازین، سولفادیازین' },
  { id: 'nsaid_aspirin', labelFa: 'مسکن‌های NSAID و آسپرین', descFa: 'آسپرین، بروفن، ژلوفن، ناپروکسن، دیکلوفناک، مفنامیک' },
  { id: 'opioid', labelFa: 'مخدرها و کدئین', descFa: 'استامینوفن کدئین، ترامادول، مرفین، اکسی‌کدون' },
  { id: 'macrolide', labelFa: 'ماکرولیدها', descFa: 'آزیترومایسین، کلاریترومایسین، اریترومایسین' },
  { id: 'fluoroquinolone', labelFa: 'فلوروکینولون‌ها', descFa: 'سیپروفلوکساسین، لووفلوکساسین، افلوکساسین' },
  { id: 'contrast_iodine', labelFa: 'ماده حاجب و ید', descFa: 'ماده حاجب تصویربرداری (CT/آنژیو) یا بتادین' },
  { id: 'other', labelFa: 'حساسیت دارویی دیگر', descFa: 'نام دارو یا گروه دارویی حساسیت‌زا را بنویسید', isOther: true },
]

/**
 * Format human-readable summary for medical conditions list
 */
export function formatConditionsSummary(conditions = [], otherText = '') {
  const list = Array.isArray(conditions) ? conditions : []
  if (list.length === 0) return 'ثبت نشده'
  if (list.includes('none')) return 'بدون بیماری (هیچکدام)'

  const labels = list.map(id => {
    if (id === 'other') return String(otherText || '').trim() || 'سایر'
    const found = MEDICAL_CONDITION_OPTIONS.find(o => o.id === id)
    return found ? found.labelFa : id
  }).filter(Boolean)

  if (labels.length === 0) return 'ثبت نشده'
  return labels.join('، ')
}

/**
 * Format human-readable summary for medications list
 */
export function formatMedicationsSummary(medications = [], otherText = '') {
  const list = Array.isArray(medications) ? medications : []
  if (list.length === 0) return 'ثبت نشده'
  if (list.includes('none')) return 'بدون دارو'

  const labels = list.map(id => {
    if (id === 'other') return String(otherText || '').trim() || 'سایر داروها'
    const found = MEDICATION_OPTIONS.find(o => o.id === id)
    return found ? found.labelFa : id
  }).filter(Boolean)

  if (labels.length === 0) return 'ثبت نشده'
  return labels.join('، ')
}

/**
 * Format human-readable summary for food allergies list
 */
export function formatFoodAllergiesSummary(allergies = [], otherText = '') {
  const list = Array.isArray(allergies) ? allergies : []
  if (list.length === 0) return 'ثبت نشده'
  if (list.includes('none')) return 'بدون حساسیت غذایی'

  const labels = list.map(id => {
    if (id === 'other') return String(otherText || '').trim() || 'سایر حساسیت‌ها'
    const found = FOOD_ALLERGY_OPTIONS.find(o => o.id === id)
    return found ? found.labelFa : id
  }).filter(Boolean)

  if (labels.length === 0) return 'ثبت نشده'
  return labels.join('، ')
}

/**
 * Format human-readable summary for drug allergies list
 */
export function formatDrugAllergiesSummary(allergies = [], otherText = '') {
  const list = Array.isArray(allergies) ? allergies : []
  if (list.length === 0) return 'ثبت نشده'
  if (list.includes('none')) return 'بدون حساسیت دارویی'

  const labels = list.map(id => {
    if (id === 'other') return String(otherText || '').trim() || 'سایر داروها'
    const found = DRUG_ALLERGY_OPTIONS.find(o => o.id === id)
    return found ? found.labelFa : id
  }).filter(Boolean)

  if (labels.length === 0) return 'ثبت نشده'
  return labels.join('، ')
}
