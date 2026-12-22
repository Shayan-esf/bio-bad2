/* Client-side Pure Health Compatibility Engine (mirrors api/modules/calories/compatibility.js)
 * Runs instantly offline for barcode scans, plate scans, and multi-scan cart items.
 */

const normalizeText = value => String(value || '')
  .normalize('NFKC')
  .toLowerCase()
  .replace(/[يى]/g, 'ی')
  .replace(/ك/g, 'ک')
  .replace(/[\u200c\u200dـ]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()

const FOOD_ALLERGY_RULES = [
  {
    id: 'gluten',
    labelFa: 'گلوتن و گندم',
    re: /(?:گندم|آرد\s*گندم|آرد\s*سفید|آرد\s*سبوس|گلوتن|\bجو\b|آرد\s*جو|چاودار|مالت|بلغور|پاستا|ماکارونی|نان\s*سنگک|نان\s*لواش|نان\s*بربری|نان\s*تست|بیسکویت|wheat|gluten|barley|rye|malt|semolina|spelt|couscous)/i,
    offTags: ['en:gluten', 'en:wheat'],
  },
  {
    id: 'lactose',
    labelFa: 'لاکتوز و لبنیات',
    re: /(?:شیر\b|پودر\s*شیر|شیرخشک|لاکتوز|پنیر|خامه|کره\b|ماست|دوغ|کشک|بستنی|پروتئین\s*وی|کازئین|آب\s*پنیر|milk|dairy|lactose|whey|casein|butter|cream|cheese|yogurt)/i,
    offTags: ['en:milk'],
  },
  {
    id: 'peanuts',
    labelFa: 'بادام‌زمینی',
    re: /(?:بادام\s*زمینی|کره\s*بادام\s*زمینی|روغن\s*بادام\s*زمینی|peanut|groundnut|arachis)/i,
    offTags: ['en:peanuts'],
  },
  {
    id: 'tree_nuts',
    labelFa: 'آجیل و مغزها',
    re: /(?:گردو|پسته|فندق|بادام\s*درختی|بادام\s*هندی|مغز\s*بادام|\bبادام\b|ماکادمیا|پکان|چلغوز|آجیل|walnut|almond|pistachio|hazelnut|cashew|pecan|macadamia|tree\s*nut|nuts)/i,
    offTags: ['en:nuts'],
  },
  {
    id: 'egg',
    labelFa: 'تخم‌مرغ',
    re: /(?:تخم\s*مرغ|سفیده\s*تخم|زرده\s*تخم|پودر\s*تخم\s*مرغ|آلبومین|مایونز|\begg\b|eggs|albumin|ovalbumin|mayonnaise)/i,
    offTags: ['en:eggs'],
  },
  {
    id: 'soy',
    labelFa: 'سویا',
    re: /(?:سویا|لسیتین\s*سویا|توفو|ادامامه|سس\s*سویا|پروتئین\s*سویا|\bsoy\b|soya|soybean|tofu|edamame|e322)/i,
    offTags: ['en:soybeans'],
  },
  {
    id: 'sesame',
    labelFa: 'کنجد و ارده',
    re: /(?:کنجد|ارده|حلوا\s*ارده|روغن\s*کنجد|تاهینی|sesame|tahini)/i,
    offTags: ['en:sesame-seeds'],
  },
  {
    id: 'seafood',
    labelFa: 'ماهی و غذاهای دریایی',
    re: /(?:ماهی|تن\s*ماهی|سالمون|قزل\s*آلا|میگو|لابستر|خرچنگ|صدف|خاویار|روغن\s*ماهی|\bfish\b|tuna|salmon|shrimp|prawn|crab|lobster|shellfish|crustacean|mollusc)/i,
    offTags: ['en:fish', 'en:crustaceans', 'en:molluscs'],
  },
  {
    id: 'sulfites',
    labelFa: 'سولفیت و نگهدارنده‌ها',
    re: /(?:سولفیت|متابی\s*سولفیت|دی\s*اکسید\s*گوگرد|sulfite|sulphite|metabisulfite|sulfur\s*dioxide|e22[0-8])/i,
    offTags: ['en:sulphur-dioxide-and-sulphites'],
  },
]

const LEGACY_ALLERGY_MAP = {
  dairy: 'lactose',
  milk: 'lactose',
  nuts: 'tree_nuts',
  peanut: 'peanuts',
  eggs: 'egg',
  wheat: 'gluten',
  fish: 'seafood',
}

const DRUG_FOOD_RULES = [
  {
    id: 'statin_grapefruit',
    medRe: /(?:atorvastatin|آتورواستاتین|simvastatin|سیمواستاتین|lovastatin|amlodipine|آملودیپین)/i,
    foodRe: /(?:گریپ\s*فروت|آب\s*گریپ\s*فروت|نارنج\s*تلخ|پوملو|grapefruit|pomelo|seville\s*orange)/i,
    severity: 'high',
    titleFa: 'تداخل گریپ‌فروت با دارو',
    reasonFa: 'گریپ‌فروت می‌تواند سطح داروهایی مانند آتورواستاتین یا آملودیپین را در خون بالا ببرد و عوارض ایجاد کند.',
    actionFa: 'از مصرف هم‌زمان خودداری کرده و با پزشک یا داروساز مشورت کنید.',
  },
  {
    id: 'levothyroxine_absorption',
    medRe: /(?:levothyroxine|لووتیروکسین|تیرکسین)/i,
    foodRe: /(?:سویا|شیر\s*سویا|توفو|کلسیم|شیر\b|ماست|پنیر|قهوه|اسپرسو|نسکافه|گردو|soy|calcium|milk|coffee|espresso)/i,
    severity: 'medium',
    titleFa: 'تداخل جذب با لووتیروکسین',
    reasonFa: 'سویا، کلسیم (لبنیات) و قهوه جذب قرص تیروئید (لووتیروکسین) را کاهش می‌دهند.',
    actionFa: 'این خوراکی را با حداقل ۲ تا ۴ ساعت فاصله از مصرف لووتیروکسین میل کنید.',
  },
  {
    id: 'iron_absorption',
    medRe: /(?:^iron$|مکمل\s*آهن|آهن|فروس|فرفولیک|هماتینیک|ferrous|ferfolic)/i,
    foodRe: /(?:چای|قهوه|اسپرسو|نسکافه|کاکائو|شکلات\s*تلخ|شیر\b|ماست|پنیر|کلسیم|tea|coffee|cocoa|milk|dairy|calcium)/i,
    severity: 'medium',
    titleFa: 'کاهش جذب مکمل آهن',
    reasonFa: 'کافئین، تانن چای/قهوه و کلسیم لبنیات جذب آهن را به‌شدت کاهش می‌دهند.',
    actionFa: 'بین مصرف این خوراکی و مکمل آهن حداقل ۱ تا ۲ ساعت فاصله بگذارید.',
  },
  {
    id: 'losartan_potassium',
    medRe: /(?:losartan|لوزارتان|valsartan|والزارتان|enalapril|انالاپریل|captopril|کاپتوپریل|spironolactone)/i,
    foodRe: /(?:کلرید\s*پتاسیم|نمک\s*پتاسیم|نمک\s*رژیمی\s*پتاسیم|potassium\s*chloride|potassium\s*salt|e508)/i,
    severity: 'medium',
    titleFa: 'حاوی نمک پتاسیم (تداخل با داروی فشار)',
    reasonFa: 'مصرف نمک‌های حاوی پتاسیم همراه داروهایی مانند لوزارتان می‌تواند سطح پتاسیم خون را بالا ببرد.',
    actionFa: 'در مصرف منظم احتیاط کنید و با پزشک خود مشورت نمایید.',
  },
  {
    id: 'sedative_caffeine',
    medRe: /(?:sedative|آرامبخش|زولپیدم|ملاتونین|آلپرازولام|کلونازپام|zolpidem|melatonin|alprazolam|clonazepam)/i,
    foodRe: /(?:کافئین|قهوه|اسپرسو|نوشابه\s*انرژی|انرژی\s*زا|چای\s*سبز|چای\s*سیاه|caffeine|coffee|energy\s*drink|guarana|taurine)/i,
    severity: 'medium',
    titleFa: 'حاوی کافئین (تضاد با داروی خواب/آرامبخش)',
    reasonFa: 'کافئین اثر داروهای خواب و آرامبخش را تضعیف کرده و کیفیت خواب را کاهش می‌دهد.',
    actionFa: 'از مصرف در ساعات عصر و شب خودداری کنید.',
    alternativeFa: 'دمنوش بابونه، گل‌گاوزبان یا آب‌میوه طبیعی بدون کافئین',
  },
  {
    id: 'warfarin_vitamin_k',
    medRe: /(?:warfarin|وارفارین|کومادین|coumadin)/i,
    foodRe: /(?:اسفناج|کلم\s*پیچ|کلم\s*بروکلی|بروکلی|جعفری|کاهو|گشنیز|ریحان|مارچوبه|جگر|چای\s*سبز|spinach|kale|broccoli|parsley|lettuce|coriander|asparagus|green\s*tea|vitamin\s*k)/i,
    severity: 'high',
    titleFa: 'ویتامین K بالا (تداخل با وارفارین)',
    reasonFa: 'تغییر ناگهانی در مصرف خوراکی‌های غنی از ویتامین K می‌تواند اثر ضدانعقاد وارفارین (کومادین) را کاهش دهد.',
    actionFa: 'مقدار مصرف این خوراکی را ثابت نگه دارید و پیش از تغییر رژیم با پزشک خود مشورت کنید.',
    alternativeFa: 'خیار، کدو سبز، گوجه‌فرنگی، هویج یا فلفل دلمه‌ای',
  },
  {
    id: 'antibiotic_calcium_iron',
    medRe: /(?:ciprofloxacin|سیپروفلوکساسین|سیپروبی|levofloxacin|لووفلوکساسین|تاوانیکس|moxifloxacin|doxycycline|داکسی\s*سایکلین|tetracycline|تتراسایکلین)/i,
    foodRe: /(?:(?:^|[\s,،])شیر(?:$|[\s,،])|ماست|پنیر|دوغ|کشک|بستنی|خامه|کلسیم|آهن|منیزیم|روی|milk|dairy|yogurt|cheese|calcium|iron|magnesium|zinc)/i,
    severity: 'medium',
    titleFa: 'کاهش جذب آنتی‌بیوتیک با لبنیات/املاح',
    reasonFa: 'کلسیم لبنیات و املاحی مانند آهن و منیزیم به آنتی‌بیوتیک‌های فلوروکینولون و تتراسایکلین متصل شده و جذب دارو را کم می‌کنند.',
    actionFa: 'این خوراکی را حداقل ۲ ساعت قبل یا ۴ تا ۶ ساعت بعد از آنتی‌بیوتیک مصرف کنید.',
    alternativeFa: 'آب، چای کم‌رنگ بدون شیر یا میان‌وعده بدون لبنیات در زمان مصرف دارو',
  },
  {
    id: 'maoi_tyramine',
    medRe: /(?:phenelzine|tranylcypromine|selegiline|سلژیلین|فنلزین|ترانیل\s*سیپرومین|maoi)/i,
    foodRe: /(?:پنیر\s*کهنه|پنیر\s*پارمزان|پنیر\s*بلو|پنیر\s*چدار|سوسیس|کالباس|پپرونی|سس\s*سویا|کیمچی|ترشی|تخمیری|ماست\s*کهنه|aged\s*cheese|parmesan|blue\s*cheese|salami|pepperoni|soy\s*sauce|kimchi|fermented)/i,
    severity: 'high',
    titleFa: 'تیرامین بالا (تداخل خطرناک با MAOI)',
    reasonFa: 'غذاهای کهنه و تخمیری حاوی تیرامین بالا در کنار داروهای مهارکننده MAO می‌توانند باعث افزایش شدید و خطرناک فشار خون شوند.',
    actionFa: 'از مصرف این خوراکی خودداری کنید و با پزشک معالج مشورت نمایید.',
    alternativeFa: 'پنیر تازه پاستوریزه، مرغ یا گوشت تازه پخته‌شده',
  },
  {
    id: 'nsaid_alcohol_spicy',
    medRe: /(?:ibuprofen|ایبوپروفن|ژلوفن|بروفن|ادویل|naproxen|ناپروکسن|diclofenac|دیکلوفناک|ولتارن|aspirin|آسپرین|mefenamic|مفنامیک|nsaid)/i,
    foodRe: /(?:الکل|نوشیدنی\s*الکلی|آبجو|شراب|فلفل\s*تند|ادویه\s*تند|سس\s*تند|alcohol|wine|beer|hot\s*sauce|chili)/i,
    severity: 'medium',
    titleFa: 'تحریک معده در کنار مسکن‌های NSAID',
    reasonFa: 'الکل و غذاهای بسیار تند در کنار مسکن‌هایی مانند ژلوفن، ناپروکسن یا آسپرین احتمال التهاب و خونریزی گوارشی را افزایش می‌دهند.',
    actionFa: 'مسکن را با غذا یا آب کافی مصرف کنید و از الکل یا خوراکی‌های بسیار تند فاصله بگیرید.',
    alternativeFa: 'غذای ساده و ملایم، آب کافی یا دمنوش ملایم',
  },
  {
    id: 'blood_thinner_herbal',
    medRe: /(?:warfarin|وارفارین|کومادین|clopidogrel|کلوپیدوگرل|پلاویکس|پلویکس|aspirin|آسپرین|rivaroxaban|زارلتو|apixaban|الیکویس)/i,
    foodRe: /(?:روغن\s*ماهی|امگا\s*3|امگا\s*۳|جینکوبیلوبا|عصاره\s*سیر|زنجبیل\s*تغلیظ|fish\s*oil|omega[\s-]?3|ginkgo|garlic\s*extract|high[\s-]?dose\s*turmeric)/i,
    severity: 'medium',
    titleFa: 'احتمال تشدید رقیق‌کنندگی خون',
    reasonFa: 'مصرف مقادیر بالا یا مکمل‌های روغن ماهی، عصاره سیر یا جینکوبیلوبا در کنار رقیق‌کننده‌های خون می‌تواند خطر خونریزی را افزایش دهد.',
    actionFa: 'پیش از مصرف منظم این مکمل‌ها با پزشک یا داروساز خود مشورت کنید.',
    alternativeFa: 'مصرف متعادل ماهی و ادویه‌ها در قالب غذای معمولی به جای مکمل دوز بالا',
  },
]

function collectProductText(product = {}) {
  const nameParts = [
    product.productNameFa,
    product.nameFa,
    product.dishNameFa,
    product.name,
    product.brand,
  ].filter(Boolean)

  const itemNames = Array.isArray(product.items)
    ? product.items.map(i => i?.nameFa || i?.name).filter(Boolean)
    : []

  const ingredients = Array.isArray(product.ingredientsRaw)
    ? product.ingredientsRaw
    : (typeof product.ingredientsText === 'string' && product.ingredientsText.trim()
      ? product.ingredientsText.split(/[,،;\n]+/).map(s => s.trim()).filter(Boolean)
      : [])

  const traces = Array.isArray(product.tracesRaw)
    ? product.tracesRaw
    : (typeof product.tracesText === 'string' && product.tracesText.trim()
      ? product.tracesText.split(/[,،;\n]+/).map(s => s.trim()).filter(Boolean)
      : [])

  return {
    directText: normalizeText([...nameParts, ...itemNames, ...ingredients].join(' , ')),
    traceText: normalizeText(traces.join(' , ')),
    offAllergens: Array.isArray(product.allergensTags) ? product.allergensTags.map(t => String(t).toLowerCase()) : [],
    offTraces: Array.isArray(product.tracesTags) ? product.tracesTags.map(t => String(t).toLowerCase()) : [],
  }
}

function extractNutrients(product = {}) {
  const n = product.nutrientsPer100g || product.nutrients || product
  const num = (...vals) => {
    for (const v of vals) {
      if (v !== undefined && v !== null && v !== '' && Number.isFinite(Number(v))) {
        return Number(v)
      }
    }
    return null
  }
  return {
    kcal: num(n.kcal, n.kcalPer100g),
    fat: num(n.fat, n.fatPer100g),
    saturatedFat: num(n.saturatedFat, n.saturatedFatPer100g),
    transFat: num(n.transFat, n.transFatPer100g),
    carbs: num(n.carbs, n.carbsPer100g),
    sugars: num(n.sugars, n.sugarsPer100g),
    sodiumMg: num(n.sodiumMg, n.sodiumMgPer100g),
    fiber: num(n.fiber, n.fiberPer100g),
    trafficLight: product.iranTrafficLight || {},
  }
}

export function extractUserHealthProfile(S = {}, extraMedicationNames = []) {
  const p = S?.profile || {}
  return {
    medicalConditions: Array.isArray(p.medicalConditions) ? p.medicalConditions : [],
    medicalConditionsOther: p.medicalConditionsOther || '',
    foodAllergies: Array.isArray(p.foodAllergies) ? p.foodAllergies : [],
    foodAllergiesOther: p.foodAllergiesOther || '',
    foodAllergySeverity: p.foodAllergySeverity && typeof p.foodAllergySeverity === 'object' ? p.foodAllergySeverity : {},
    allergies: Array.isArray(p.allergies) ? p.allergies : [],
    drugAllergies: Array.isArray(p.drugAllergies) ? p.drugAllergies : [],
    drugAllergiesOther: p.drugAllergiesOther || '',
    medications: Array.isArray(p.medications) ? p.medications : [],
    medicationsOther: p.medicationsOther || '',
    activeMedicationNames: Array.isArray(extraMedicationNames) ? extraMedicationNames : [],
  }
}

export function evaluateFoodCompatibility(product = {}, healthProfile = {}) {
  const rawConditions = Array.isArray(healthProfile.medicalConditions)
    ? healthProfile.medicalConditions.filter(id => id && id !== 'none')
    : []

  const rawFoodAllergies = [
    ...(Array.isArray(healthProfile.foodAllergies) ? healthProfile.foodAllergies : []),
    ...(Array.isArray(healthProfile.allergies) ? healthProfile.allergies.map(a => LEGACY_ALLERGY_MAP[a] || a) : []),
  ].filter(id => id && id !== 'none')
  const foodAllergies = [...new Set(rawFoodAllergies)]
  const foodAllergiesOther = String(healthProfile.foodAllergiesOther || '').trim()
  const severityMap = healthProfile.foodAllergySeverity && typeof healthProfile.foodAllergySeverity === 'object'
    ? healthProfile.foodAllergySeverity
    : {}

  const rawMedications = [
    ...(Array.isArray(healthProfile.medications) ? healthProfile.medications : []),
    ...(Array.isArray(healthProfile.activeMedicationNames) ? healthProfile.activeMedicationNames : []),
    ...(healthProfile.medicationsOther ? String(healthProfile.medicationsOther).split(/[,،\n]+/) : []),
  ]
    .map(m => String(m || '').trim())
    .filter(m => m && m !== 'none' && m !== 'other')

  const hasProfileData = rawConditions.length > 0 || foodAllergies.length > 0 || foodAllergiesOther.length > 0 || rawMedications.length > 0
  const disclaimerFa = 'این بررسی برای آگاه‌تر شدن است و جایگزین نظر پزشک یا داروساز نیست.'

  if (!hasProfileData) {
    return {
      verdict: 'unknown',
      hasProfileData: false,
      score: null,
      flags: [],
      summaryFa: 'برای بررسی سازگاری خوراکی‌ها، ابتدا حساسیت‌ها، بیماری‌ها یا داروهای خود را در پروفایل ثبت کنید.',
      disclaimerFa,
    }
  }

  const { directText, traceText, offAllergens, offTraces } = collectProductText(product)
  const nut = extractNutrients(product)
  const tl = nut.trafficLight || {}
  const flags = []

  for (const allergyId of foodAllergies) {
    if (allergyId === 'other') continue
    const rule = FOOD_ALLERGY_RULES.find(r => r.id === allergyId)
    if (!rule) continue

    const tagHit = rule.offTags.some(t => offAllergens.includes(t))
    const textHit = directText.match(rule.re)
    if (tagHit || textHit) {
      flags.push({
        id: `allergy_${rule.id}`,
        category: 'allergy',
        severity: 'high',
        matchedTerm: textHit ? textHit[0] : rule.labelFa,
        titleFa: `حاوی ${rule.labelFa}`,
        reasonFa: `در پروفایل شما حساسیت به «${rule.labelFa}» ثبت شده است.`,
        actionFa: 'مصرف این محصول توصیه نمی‌شود؛ پیش از مصرف برچسب ترکیبات را با دقت بررسی کنید.',
      })
      continue
    }

    const traceTagHit = rule.offTags.some(t => offTraces.includes(t))
    const traceHit = traceText.match(rule.re)
    if (traceTagHit || traceHit) {
      const isSevere = severityMap[rule.id] === 'severe'
      flags.push({
        id: `allergy_trace_${rule.id}`,
        category: 'allergy',
        severity: isSevere ? 'high' : 'medium',
        matchedTerm: traceHit ? traceHit[0] : rule.labelFa,
        titleFa: isSevere ? `هشدار جدی رد ${rule.labelFa}` : `احتمال وجود رد ${rule.labelFa}`,
        reasonFa: isSevere
          ? `روی بسته‌بندی احتمال رد «${rule.labelFa}» ذکر شده و حساسیت شما به آن «شدید» ثبت شده است.`
          : `روی بسته‌بندی احتمال وجود ردی از «${rule.labelFa}» ذکر شده است.`,
        actionFa: isSevere
          ? 'به دلیل شدت حساسیت، مصرف این محصول توصیه نمی‌شود.'
          : 'اگر حساسیت شدید (آنافیلاکسی) دارید از مصرف آن خودداری کنید.',
      })
    }
  }

  if (foodAllergiesOther) {
    const customTerms = foodAllergiesOther
      .split(/[,،\n;]+/)
      .map(s => s.trim())
      .filter(s => s.length >= 2)
    for (const term of customTerms) {
      const normTerm = normalizeText(term)
      if (normTerm && directText.includes(normTerm)) {
        flags.push({
          id: `allergy_custom_${normTerm}`,
          category: 'allergy',
          severity: 'high',
          matchedTerm: term,
          titleFa: `حاوی «${term}»`,
          reasonFa: `ماده «${term}» در فهرست حساسیت‌های غذایی شخصی شما ثبت شده است.`,
          actionFa: 'از مصرف این محصول خودداری کنید.',
        })
      }
    }
  }

  const combinedMedText = normalizeText(rawMedications.join(' , '))
  if (combinedMedText) {
    for (const rule of DRUG_FOOD_RULES) {
      if (rule.medRe.test(combinedMedText) && rule.foodRe.test(directText)) {
        flags.push({
          id: `drug_${rule.id}`,
          category: 'drug_food',
          severity: rule.severity,
          titleFa: rule.titleFa,
          reasonFa: rule.reasonFa,
          actionFa: rule.actionFa,
          ...(rule.alternativeFa ? { alternativeFa: rule.alternativeFa } : {}),
        })
      }
    }

    if (/(?:tirzepatide|semaglutide|تیرزپاتاید|سماگلوتاید|مانجارو|اوزمپیک)/i.test(combinedMedText)) {
      if ((nut.fat !== null && nut.fat >= 20) || tl.fat === 'red' || (nut.sugars !== null && nut.sugars >= 22)) {
        flags.push({
          id: 'drug_glp1_rich_food',
          category: 'drug_food',
          severity: 'medium',
          titleFa: 'چربی یا قند بالا (مصرف‌کننده GLP-1)',
          reasonFa: 'غذاهای پرچرب یا بسیار شیرین هنگام مصرف داروهای GLP-1 احتمال تهوع، نفخ و ریفلاکس را افزایش می‌دهند.',
          actionFa: 'در صورت مصرف، سهم کوچک‌تری انتخاب کرده و آرام میل کنید.',
        })
      }
    }
  }

  if (rawConditions.includes('hypertension') || rawConditions.includes('heart')) {
    if ((nut.sodiumMg !== null && nut.sodiumMg >= 400) || tl.salt === 'red') {
      flags.push({
        id: 'cond_hypertension_sodium_high',
        category: 'condition',
        severity: 'high',
        titleFa: 'سدیم / نمک بالا',
        reasonFa: 'با توجه به پرفشاری خون یا سابقه قلبی، میزان نمک این محصول در محدوده پرخطر است.',
        actionFa: 'سهم مصرف را محدود کنید یا جایگزین کم‌نمک انتخاب نمایید.',
      })
    } else if ((nut.sodiumMg !== null && nut.sodiumMg >= 200) || tl.salt === 'orange') {
      flags.push({
        id: 'cond_hypertension_sodium_med',
        category: 'condition',
        severity: 'medium',
        titleFa: 'سدیم متوسط',
        reasonFa: 'میزان نمک محصول متوسط است؛ در کل روز سقف سدیم را در نظر بگیرید.',
        actionFa: 'با احتیاط و در سهم متعادل مصرف شود.',
      })
    }
  }

  if (rawConditions.includes('diabetes') || /(?:metformin|insulin|متفورمین|انسولین)/i.test(combinedMedText)) {
    if ((nut.sugars !== null && nut.sugars >= 15) || tl.sugar === 'red') {
      flags.push({
        id: 'cond_diabetes_sugar_high',
        category: 'condition',
        severity: 'high',
        titleFa: 'قند افزوده بالا',
        reasonFa: 'با توجه به دیابت یا داروهای کنترل قند خون، این محصول می‌تواند باعث جهش سریع قند خون شود.',
        actionFa: 'بهتر است جایگزین بدون قند یا کم‌قند انتخاب کنید.',
      })
    } else if ((nut.sugars !== null && nut.sugars >= 7) || tl.sugar === 'orange') {
      flags.push({
        id: 'cond_diabetes_sugar_med',
        category: 'condition',
        severity: 'medium',
        titleFa: 'قند متوسط',
        reasonFa: 'حاوی قند قابل توجه است؛ همراه فیبر یا پروتئین مصرف شود تا نوسان قند کمتر شود.',
        actionFa: 'سهم مصرف را کنترل کنید.',
      })
    }
  }

  if (rawConditions.includes('liver') || rawConditions.includes('gallbladder')) {
    if ((nut.transFat !== null && nut.transFat >= 0.5) || tl.transFat === 'red' || (nut.saturatedFat !== null && nut.saturatedFat >= 8)) {
      flags.push({
        id: 'cond_liver_fat_high',
        category: 'condition',
        severity: 'high',
        titleFa: 'چربی اشباع یا ترانس بالا',
        reasonFa: 'برای سلامت کبد چرب یا کیسه صفرا، چربی‌های ترانس و اشباع بالا نامناسب هستند.',
        actionFa: 'توصیه به عدم مصرف یا انتخاب گزینه کم‌چرب.',
      })
    } else if ((nut.fat !== null && nut.fat >= 18) || tl.fat === 'red') {
      flags.push({
        id: 'cond_liver_fat_med',
        category: 'condition',
        severity: 'medium',
        titleFa: 'چربی کل بالا',
        reasonFa: 'میزان چربی این محصول بالاست و ممکن است به کبد یا کیسه صفرا فشار بیاورد.',
        actionFa: 'در مقدار کم مصرف شود.',
      })
    }
  }

  if (rawConditions.includes('kidney')) {
    const hasPhosphate = /(?:فسفات|پلی\s*فسفات|اسید\s*فسفریک|phosphate|phosphoric|e33[89]|e34[01]|e45[0-2])/i.test(directText)
    if ((nut.sodiumMg !== null && nut.sodiumMg >= 400) || tl.salt === 'red' || hasPhosphate) {
      flags.push({
        id: 'cond_kidney_risk',
        category: 'condition',
        severity: 'medium',
        titleFa: hasPhosphate ? 'حاوی افزودنی فسفاته / سدیم بالا' : 'سدیم بالا (احتیاط کلیوی)',
        reasonFa: 'در شرایط کلیوی، سدیم بالا و افزودنی‌های فسفاته صنعتی باید محدود شوند.',
        actionFa: 'پیش از مصرف منظم با پزشک یا متخصص تغذیه مشورت کنید.',
      })
    }
  }

  if (rawConditions.includes('bariatric_surgery')) {
    if ((nut.sugars !== null && nut.sugars >= 12) || (nut.fat !== null && nut.fat >= 18)) {
      flags.push({
        id: 'cond_bariatric_dumping',
        category: 'condition',
        severity: 'medium',
        titleFa: 'ریسک سندرم دامپینگ (سابقه جراحی چاقی)',
        reasonFa: 'ترکیب قند یا چربی بالا پس از جراحی چاقی می‌تواند باعث افت قند، تپش قلب یا ناراحتی گوارشی شود.',
        actionFa: 'در سهم بسیار کوچک مصرف شود یا جایگزین کم‌قند و کم‌چرب انتخاب گردد.',
      })
    }
  }

  if (rawConditions.includes('sleep_issue')) {
    if (/(?:کافئین|قهوه|اسپرسو|نوشابه\s*انرژی|انرژی\s*زا|شکلات\s*تلخ|caffeine|coffee|energy\s*drink)/i.test(directText)) {
      flags.push({
        id: 'cond_sleep_caffeine',
        category: 'condition',
        severity: 'medium',
        titleFa: 'حاوی کافئین (حساسیت خواب)',
        reasonFa: 'با توجه به مشکل خواب ثبت‌شده، مصرف کافئین در ساعات بعدازظهر می‌تواند خواب عمیق را مختل کند.',
        actionFa: 'ترجیحاً فقط در نیمه اول روز مصرف شود.',
      })
    }
  }

  const hasHigh = flags.some(f => f.severity === 'high')
  const hasMedium = flags.some(f => f.severity === 'medium')
  const verdict = hasHigh ? 'avoid' : hasMedium ? 'caution' : 'safe'

  const penalty = flags.reduce((acc, f) => acc + (f.severity === 'high' ? 45 : 20), 0)
  const score = Math.max(5, 100 - penalty)

  const summaryFa = verdict === 'avoid'
    ? 'مغایرت احتمالی با شرایط سلامت یا حساسیت‌های ثبت‌شده شما شناسایی شد.'
    : verdict === 'caution'
      ? 'مواردی نیازمند احتیاط یا رعایت فاصله زمانی با دارو یافت شد.'
      : 'بر اساس اطلاعات ثبت‌شده در پروفایل شما، مغایرتی شناسایی نشد.'

  return {
    verdict,
    hasProfileData: true,
    score,
    flags,
    summaryFa,
    disclaimerFa,
  }
}
