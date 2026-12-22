/* Pure food classification, CSV line parsing, and micronutrient sidecar helpers (zero fs). */

export function normalizeDishKey(str) {
  if (!str) return '';
  return String(str)
    .toLowerCase()
    .replace(/[\u200c\u200b\u200e\u200f\s]+/g, '')
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[آأإ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/[\u064b-\u065f]/g, '')
    .replace(/خورشت/g, 'خورش')
    .replace(/[()[\]،,._/\\-]+/g, '');
}

export function mapRecipeToCalorieCategory(raw, isHighP) {
  if (raw.category === 'fitness' || isHighP) {
    return { id: 'fitness_protein', labelFa: 'پروتئین فیتنس', icon: raw.icon || '🥩' };
  }
  if (raw.category === 'salad') {
    return { id: 'fruits_salads', labelFa: 'میوه و سالاد', icon: raw.icon || '🥗' };
  }
  if (raw.category === 'breakfast') {
    return { id: 'dairy_breakfast', labelFa: 'لبنیات و صبحانه', icon: raw.icon || '🍳' };
  }
  if (raw.category === 'stew' || raw.category === 'rice') {
    return { id: 'stews_rice', labelFa: 'خورش و پلو', icon: raw.icon || '🍚' };
  }
  return classifyFood(raw.titleFa);
}

export const MICRONUTRIENT_KEYS = [
  'calcium',
  'zinc',
  'iron',
  'magnesium',
  'vitamin_k',
  'vitamin_c',
  'vitamin_a',
  'vitamin_b6',
  'potassium',
  'vitamin_d',
  'vitamin_b12',
  'folate'
];

export function buildEmptyMicronutrients() {
  const m = { gi: null, gl: null, gi_level: null };
  for (const key of MICRONUTRIENT_KEYS) m[key] = null;
  return m;
}

export function applySidecarToCuratedItem(item, sidecar) {
  const base = { ...buildEmptyMicronutrients(), ...(item.micronutrients || {}) };
  if (sidecar) {
    const sn = sidecar.nutrients || {};
    for (const key of MICRONUTRIENT_KEYS) {
      if (base[key] == null) {
        const entry = sn[key];
        if (entry && typeof entry.value === 'number' && Number.isFinite(entry.value)) {
          base[key] = entry.value;
        }
      }
    }
    if (base.gi == null && sidecar.gi && typeof sidecar.gi.value === 'number' && Number.isFinite(sidecar.gi.value)) {
      base.gi = sidecar.gi.value;
      base.gi_level = sidecar.gi.level || null;
    }
    if (item.cholesterolPer100g == null && sidecar.cholesterol && typeof sidecar.cholesterol.value === 'number' && Number.isFinite(sidecar.cholesterol.value)) {
      item.cholesterolPer100g = sidecar.cholesterol.value;
    }
    item.micronutrientMeta = {
      foodState: sidecar.foodState || null,
      nutrients: sidecar.nutrients || {},
      cholesterol: sidecar.cholesterol || null,
      gi: sidecar.gi || null
    };
  } else if (!('micronutrientMeta' in item)) {
    item.micronutrientMeta = null;
  }
  item.micronutrients = base;
}

export const CATEGORY_RULES = [
  {
    id: 'fitness_protein',
    labelFa: 'پروتئین فیتنس',
    icon: '🥩',
    keywords: [
      'پروتئین', 'پروتئینی', 'مکمل', 'فیله', 'سینه مرغ', 'تن ماهی', 'میگو', 'بوقلمون',
      'سفیده تخم مرغ', 'ایزوله', 'کراتین', 'شیک پروتئین', 'راسته گوساله'
    ]
  },
  {
    id: 'stews_rice',
    labelFa: 'خورش و پلو',
    icon: '🍚',
    keywords: [
      'خورش', 'خورشت', 'پلو', 'چلو', 'ته دیگ', 'ته چین', 'کته', 'باقالی پلو', 'زرشک پلو',
      'عدس پلو', 'لوبیا پلو', 'دمپختک', 'شوید پلو', 'مرصع پلو', 'کلم پلو', 'قیمه', 'قورمه',
      'فسنجان', 'بامیه', 'قلیه'
    ]
  },
  {
    id: 'traditional',
    labelFa: 'سنتی و آش',
    icon: '🍲',
    keywords: [
      'کباب', 'جوجه', 'کوفته', 'دلمه', 'آش', 'آبگوشت', 'دیزی', 'حلیم', 'شله', 'کتلت',
      'شامی', 'کوکو', 'کشک بادمجان', 'میرزاقاسمی', 'سمنو', 'تاس کباب', 'بورانی', 'کله پاچه',
      'شله زرد', 'کاسه کباب'
    ]
  },
  {
    id: 'fast_food',
    labelFa: 'فست‌فود',
    icon: '🍔',
    keywords: [
      'پیتزا', 'برگر', 'همبرگر', 'چیزبرگر', 'ساندویچ', 'سوسیس', 'کالباس', 'هات داگ',
      'فلافل', 'سیب زمینی سرخ', 'ناگت', 'اسنک', 'سوخاری', 'پپرونی', 'سمبوسه', 'پیراشکی',
      'چیپس', 'پفک'
    ]
  },
  {
    id: 'dairy_breakfast',
    labelFa: 'لبنیات و صبحانه',
    icon: '🧀',
    keywords: [
      'شیر', 'ماست', 'پنیر', 'کره', 'خامه', 'دوغ', 'کشک', 'تخم مرغ', 'املت', 'عسل',
      'مربا', 'ارده', 'حلوا شکری', 'کره بادام زمینی', 'سرشیر', 'پنکیک'
    ]
  },
  {
    id: 'bread_grains',
    labelFa: 'نان و غلات',
    icon: '🍞',
    keywords: [
      'نان', 'بربری', 'سنگک', 'لواش', 'تافتون', 'باگت', 'تست', 'جو دو سر', 'جو',
      'ماکارونی', 'پاستا', 'اسپاگتی', 'لازانیا', 'نودل', 'رشته', 'آرد', 'گندم', 'غلات',
      'بیسکویت', 'کیک', 'کلوچه', 'شیرینی', 'کراکر'
    ]
  },
  {
    id: 'fruits_salads',
    labelFa: 'میوه و سالاد',
    icon: '🥗',
    keywords: [
      'سالاد', 'سیب', 'موز', 'پرتقال', 'خیار', 'گوجه', 'کاهو', 'سبزی', 'هویج', 'توت',
      'انبه', 'هندوانه', 'خربزه', 'طالبی', 'انگور', 'کیوی', 'نارنگی', 'لیمو', 'انار',
      'میوه', 'گیلاس', 'آلبالو', 'هلو', 'شلیل', 'زردآلو', 'گلابی', 'انجیر', 'پسته',
      'بادام', 'گردو', 'فندق', 'تخمه', 'آجیل', 'زیتون'
    ]
  }
];

export function classifyFood(name) {
  if (!name) return { id: 'traditional', labelFa: 'سنتی و آش', icon: '🍲' };
  const lower = name.toLowerCase();
  for (const cat of CATEGORY_RULES) {
    for (const kw of cat.keywords) {
      if (lower.includes(kw)) {
        return cat;
      }
    }
  }
  return { id: 'traditional', labelFa: 'سنتی و آش', icon: '🍲' };
}

export function parseCsvLine(line) {
  const result = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  result.push(cur.trim());
  return result;
}

let cachedFoodsList = null;
let cachedFoodsMap = null;

export function detectProteinSource(name, category) {
  if (!name) return 'other';
  const lower = name.toLowerCase();
  if (/ماهی|تن|میگو|سالمون|کاد|کیلکا|قزل|خاویار|کفال|کوسه|ساردین|صدف|اسکوئید|تیلاپیا|کپور|شاه‌میگو|خرچنگ/.test(lower)) {
    return 'seafood';
  }
  if (/شیر|پنیر|ماست|کره|دوغ|کشک|وی|تخم‌مرغ|تخم مرغ|سفیده|زرده|خامه|ریکوتا|پارمسان|موزارلا|کاتیج/.test(lower)) {
    return 'dairy';
  }
  if (/مرغ|گوشت|گوساله|بوقلمون|بلدرچین|کباب|فیله|استیک|راسته|شیشلیک|کوفته|کتلت|شامی|جگر|دل|قلوه|پاچه|شنیسل/.test(lower)) {
    return 'animal';
  }
  if (/سویا|توفو|عدس|لوبیا|نخود|چیا|کینوا|اسپیرولینا|بادام|پسته|گردو|جو دوسر|فندق|دانه|سیتان|تمپه|ماش|ادامامه/.test(lower)) {
    return 'plant_vegan';
  }
  return category === 'fitness_protein' ? 'animal' : 'other';
}

