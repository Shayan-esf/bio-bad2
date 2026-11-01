import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const FOODS_CSV = path.join(__dirname, 'data', 'foods.csv');
const UNITS_CSV = path.join(__dirname, 'data', 'food_units.csv');
const FOODS_JSON = path.join(__dirname, 'data', 'foods.json');
const HIGH_PROTEIN_JSON = path.join(__dirname, 'data', 'high_protein_foods.json');

const CATEGORY_RULES = [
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

function classifyFood(name) {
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

function parseCsvLine(line) {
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

export function loadFoodUnitsMap() {
  const unitsByFoodId = new Map();
  if (!fs.existsSync(UNITS_CSV)) return unitsByFoodId;

  try {
    const content = fs.readFileSync(UNITS_CSV, 'utf8');
    const lines = content.split('\n');
    // Header: food_id,unit_id,name,multiplier
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      const comma1 = line.indexOf(',');
      if (comma1 === -1) continue;
      const comma2 = line.indexOf(',', comma1 + 1);
      if (comma2 === -1) continue;
      const comma3 = line.indexOf(',', comma2 + 1);
      if (comma3 === -1) continue;

      const foodId = line.slice(0, comma1).trim();
      const unitId = line.slice(comma1 + 1, comma2).trim();
      const unitName = line.slice(comma2 + 1, comma3).trim();
      const multiplierStr = line.slice(comma3 + 1).trim();
      const mult = parseFloat(multiplierStr) || 1;

      if (!unitsByFoodId.has(foodId)) {
        unitsByFoodId.set(foodId, []);
      }
      unitsByFoodId.get(foodId).push({
        id: unitId,
        labelFa: unitName,
        multiplier: mult,
        gramEquivalent: Math.max(1, Math.round(mult * 100))
      });
    }
  } catch (err) {
    console.error('[csv-loader] Error reading food_units.csv:', err);
  }
  return unitsByFoodId;
}

function detectProteinSource(name, category) {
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

export function loadCompleteFoodDatabase() {
  if (cachedFoodsList && cachedFoodsMap) {
    return { list: cachedFoodsList, map: cachedFoodsMap };
  }

  const list = [];
  const map = new Map();

  // 0. Load athletic high-protein foods from high_protein_foods.json (top priority)
  if (fs.existsSync(HIGH_PROTEIN_JSON)) {
    try {
      const hpFoods = JSON.parse(fs.readFileSync(HIGH_PROTEIN_JSON, 'utf8'));
      for (const item of hpFoods) {
        item.isHighProtein = true;
        if (item.percentEnergy == null) {
          item.percentEnergy = Number((((item.proteinPer100g || 0) * 4) / Math.max(1, item.kcalPer100g || 1)).toFixed(2));
        }
        list.push(item);
        map.set(item.id, item);
      }
    } catch (err) {
      console.error('[csv-loader] Error reading high_protein_foods.json:', err);
    }
  }

  // 1. Load curated foods from foods.json first (high-priority, photos, micronutrients)
  if (fs.existsSync(FOODS_JSON)) {
    try {
      const jsonFoods = JSON.parse(fs.readFileSync(FOODS_JSON, 'utf8'));
      for (const item of jsonFoods) {
        if (!item.proteinSource) {
          item.proteinSource = detectProteinSource(item.nameFa, item.category);
        }
        item.percentEnergy = Number((((item.proteinPer100g || 0) * 4) / Math.max(1, item.kcalPer100g || 1)).toFixed(2));
        item.isHighProtein = item.proteinPer100g >= 12 || item.percentEnergy >= 0.25;
        list.push(item);
        map.set(item.id, item);
      }
    } catch (err) {
      console.error('[csv-loader] Error reading foods.json:', err);
    }
  }

  // 2. Load units map from food_units.csv
  const unitsMap = loadFoodUnitsMap();

  // 3. Load 15,000+ foods from foods.csv
  if (fs.existsSync(FOODS_CSV)) {
    try {
      const csvContent = fs.readFileSync(FOODS_CSV, 'utf8');
      const lines = csvContent.split('\n');
      // Header: id,name,calories,fat,carbs,protein,sodium,sugar,fiber,source
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const row = parseCsvLine(line);
        if (row.length < 6) continue;

        const rawId = row[0];
        const id = `f_${rawId}`;

        // Don't overwrite curated items if raw ID matches
        if (map.has(id) || map.has(rawId)) continue;

        const name = row[1];
        const calories = parseFloat(row[2]) || 0;
        const fat = parseFloat(row[3]) || 0;
        const carbs = parseFloat(row[4]) || 0;
        const protein = parseFloat(row[5]) || 0;
        const sodium = parseFloat(row[6]) || 0;
        const sugar = parseFloat(row[7]) || 0;
        const fiber = parseFloat(row[8]) || 0;
        const source = row[9] || 'کرفس';

        const cat = classifyFood(name);
        const foodUnits = unitsMap.get(rawId) || [
          { id: 'grams', labelFa: 'گرم', multiplier: 0.01, gramEquivalent: 1 },
          { id: 'piece', labelFa: 'عدد', multiplier: 1, gramEquivalent: 100 }
        ];

        // Pick default unit: preferred non-gram unit, or grams
        const nonGram = foodUnits.find(u => u.labelFa !== 'گرم' && u.id !== 'grams');
        const defaultUnit = nonGram ? (nonGram.id || nonGram.labelFa) : 'grams';
        const defaultAmount = nonGram ? 1 : 100;

        const pEnergy = calories > 0 ? Number(((protein * 4) / calories).toFixed(2)) : 0;
        const pSource = detectProteinSource(name, cat.id);
        const isHighP = protein >= 12 || pEnergy >= 0.25;

        const foodItem = {
          id,
          rawId,
          nameFa: name,
          nameEn: null,
          category: cat.id,
          categoryFa: cat.labelFa,
          proteinSource: pSource,
          percentEnergy: pEnergy,
          isHighProtein: isHighP,
          icon: cat.icon,
          image: null,
          defaultUnit,
          defaultAmount,
          kcalPer100g: Math.round(calories),
          proteinPer100g: Number(protein.toFixed(1)),
          carbsPer100g: Number(carbs.toFixed(1)),
          fatPer100g: Number(fat.toFixed(1)),
          fiberPer100g: Number(fiber.toFixed(1)),
          sugarPer100g: Number(sugar.toFixed(1)),
          sodiumPer100g: Math.round(sodium),
          cholesterolPer100g: 0,
          source,
          units: foodUnits,
          micronutrients: {
            gi: null,
            gl: null,
            gi_level: null,
            calcium: null,
            zinc: null,
            iron: null,
            magnesium: null,
            vitamin_k: null,
            vitamin_c: null,
            vitamin_a: null,
            vitamin_b6: null,
            potassium: null
          }
        };

        list.push(foodItem);
        map.set(id, foodItem);
        map.set(rawId, foodItem);
      }
    } catch (err) {
      console.error('[csv-loader] Error reading foods.csv:', err);
    }
  }

  cachedFoodsList = list;
  cachedFoodsMap = map;
  return { list, map };
}

export function normalizePersian(str) {
  if (!str) return '';
  return String(str)
    .toLowerCase()
    .replace(/[‌​‎‏]/g, ' ')
    .replace(/[ي]/g, 'ی')
    .replace(/[ك]/g, 'ک')
    .replace(/[آأإ]/g, 'ا')
    .replace(/[ة]/g, 'ه')
    .replace(/[ً-ٟ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export const CATEGORIES = [
  { id: 'all', labelFa: 'همه غذاها', icon: 'utensils' },
  { id: 'stews_rice', labelFa: 'خورش و پلو', icon: 'bowl-rice' },
  { id: 'traditional', labelFa: 'سنتی و آش', icon: 'pot-food' },
  { id: 'bread_grains', labelFa: 'نان و غلات', icon: 'wheat-awn' },
  { id: 'dairy_breakfast', labelFa: 'لبنیات و صبحانه', icon: 'cheese' },
  { id: 'fruits_salads', labelFa: 'میوه و سالاد', icon: 'leaf' },
  { id: 'fitness_protein', labelFa: 'پروتئین فیتنس', icon: 'dumbbell' },
  { id: 'fast_food', labelFa: 'فست‌فود', icon: 'burger' }
];

export function searchFoods({
  q = '',
  category = 'all',
  onlyHighProtein = false,
  minProtein = 0,
  maxFat = null,
  maxCarbs = null,
  minProteinRatio = 0,
  proteinSource = 'all',
  sortBy = '',
  limit = 100,
  offset = 0
} = {}) {
  const { list } = loadCompleteFoodDatabase();
  const rawQ = (q || '').trim();
  const cat = (category || 'all').trim();

  let filtered = list;

  if (cat && cat !== 'all') {
    if (cat === 'fitness_protein') {
      filtered = filtered.filter(f => f.category === 'fitness_protein' || (f.proteinPer100g || 0) >= 12 || f.isHighProtein);
    } else {
      filtered = filtered.filter(f => f.category === cat);
    }
  }

  // Athletic High-Protein Filter
  if (onlyHighProtein) {
    filtered = filtered.filter(f => (f.proteinPer100g || 0) >= 12 || (f.percentEnergy || 0) >= 0.25 || f.isHighProtein);
  }

  // Minimum Protein threshold (e.g. 15g, 20g, 25g per 100g)
  if (minProtein > 0) {
    filtered = filtered.filter(f => (f.proteinPer100g || 0) >= minProtein);
  }

  // Fat restriction (e.g. lean foods during cutting)
  if (maxFat !== null && !isNaN(maxFat)) {
    filtered = filtered.filter(f => (f.fatPer100g || 0) <= maxFat);
  }

  // Carbohydrate restriction (e.g. low-carb or keto)
  if (maxCarbs !== null && !isNaN(maxCarbs)) {
    filtered = filtered.filter(f => (f.carbsPer100g || 0) <= maxCarbs);
  }

  // Minimum percentage of calories from protein (e.g. >= 0.5 for pure protein)
  if (minProteinRatio > 0) {
    filtered = filtered.filter(f => (f.percentEnergy || 0) >= minProteinRatio);
  }

  // Protein Source Filter ('animal', 'seafood', 'plant_vegan', 'dairy')
  if (proteinSource && proteinSource !== 'all') {
    filtered = filtered.filter(f => f.proteinSource === proteinSource);
  }

  if (rawQ) {
    const normQ = normalizePersian(rawQ);
    const tokens = normQ.split(' ').filter(Boolean);

    filtered = filtered.filter(f => {
      const normFa = f._normFa || (f._normFa = normalizePersian(f.nameFa));
      const normEn = f._normEn || (f._normEn = (f.nameEn || '').toLowerCase());

      const faMatch = tokens.every(t => normFa.includes(t));
      if (faMatch) return true;
      if (normEn && tokens.every(t => normEn.includes(t))) return true;
      return false;
    });
  }

  // Sorting
  if (sortBy === 'protein_desc') {
    filtered.sort((a, b) => (b.proteinPer100g || 0) - (a.proteinPer100g || 0));
  } else if (sortBy === 'protein_ratio_desc') {
    filtered.sort((a, b) => (b.percentEnergy || 0) - (a.percentEnergy || 0));
  } else if (sortBy === 'kcal_asc') {
    filtered.sort((a, b) => (a.kcalPer100g || 0) - (b.kcalPer100g || 0));
  } else if (rawQ) {
    const normQ = normalizePersian(rawQ);
    filtered.sort((a, b) => {
      const aStarts = (a._normFa && a._normFa.startsWith(normQ)) ? 1 : 0;
      const bStarts = (b._normFa && b._normFa.startsWith(normQ)) ? 1 : 0;
      if (aStarts !== bStarts) return bStarts - aStarts;

      const aImg = a.image ? 1 : 0;
      const bImg = b.image ? 1 : 0;
      return bImg - aImg;
    });
  } else if (onlyHighProtein || minProtein > 0) {
    // When athlete mode is on, rank highest protein first by default
    filtered.sort((a, b) => (b.proteinPer100g || 0) - (a.proteinPer100g || 0));
  }

  const total = filtered.length;
  const paginated = filtered.slice(offset, offset + limit);

  return {
    total,
    count: paginated.length,
    foods: paginated
  };
}

export function getFoodById(id) {
  if (!id) return null;
  const { map } = loadCompleteFoodDatabase();
  return map.get(id) || null;
}

export function handleCalorieRequest(req, res) {
  try {
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
      res.statusCode = 204;
      res.end();
      return true;
    }

    const url = new URL(req.url, 'http://127.0.0.1');
    const pathname = url.pathname;

    res.setHeader('Access-Control-Allow-Origin', '*');

    if (pathname === '/api/calorie/categories') {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ ok: true, categories: CATEGORIES }));
      return true;
    }

    if (pathname === '/api/calorie/foods') {
      const q = (url.searchParams.get('q') || '').trim();
      const category = (url.searchParams.get('category') || 'all').trim();
      const onlyHighProtein = url.searchParams.get('onlyHighProtein') === 'true';
      const minProtein = parseFloat(url.searchParams.get('minProtein')) || 0;
      const maxFat = url.searchParams.has('maxFat') ? parseFloat(url.searchParams.get('maxFat')) : null;
      const maxCarbs = url.searchParams.has('maxCarbs') ? parseFloat(url.searchParams.get('maxCarbs')) : null;
      const minProteinRatio = parseFloat(url.searchParams.get('minProteinRatio')) || 0;
      const proteinSource = url.searchParams.get('proteinSource') || 'all';
      const sortBy = url.searchParams.get('sortBy') || '';
      const limit = Math.min(250, Math.max(1, parseInt(url.searchParams.get('limit') || '100', 10)));
      const offset = Math.max(0, parseInt(url.searchParams.get('offset') || '0', 10));

      const result = searchFoods({
        q,
        category,
        onlyHighProtein,
        minProtein,
        maxFat,
        maxCarbs,
        minProteinRatio,
        proteinSource,
        sortBy,
        limit,
        offset
      });
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({
        ok: true,
        total: result.total,
        count: result.count,
        foods: result.foods
      }));
      return true;
    }

    const fmm = /^\/api\/calorie\/foods\/([a-zA-Z0-9_.-]+)$/.exec(pathname);
    if (fmm) {
      const foodId = fmm[1];
      const food = getFoodById(foodId);
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      if (!food) {
        res.statusCode = 404;
        res.end(JSON.stringify({ ok: false, error: 'غذای مورد نظر یافت نشد' }));
      } else {
        res.end(JSON.stringify({ ok: true, food }));
      }
      return true;
    }
  } catch (err) {
    console.error('[csv-loader] handleCalorieRequest error:', err);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ ok: false, error: err.message }));
    return true;
  }

  return false;
}
