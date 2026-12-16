/* Reading the food tables that ship in this folder.
 *
 * The CSVs and the two curated JSON files are packaged beside the code that parses them, so this
 * is the one place in the module that knows a path. What comes back is a list and an id map, both
 * cached for the life of the process because fifteen thousand rows are read once and searched
 * often. csv-loader.js answers the routes; the search itself is food-index.js.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { log } from '../../kernel/log.js';
import { computeRecipeNutrition } from '../recipes/engine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const FOODS_CSV = path.join(__dirname, 'data', 'foods.csv');
const UNITS_CSV = path.join(__dirname, 'data', 'food_units.csv');
const FOODS_JSON = path.join(__dirname, 'data', 'foods.json');
const HIGH_PROTEIN_JSON = path.join(__dirname, 'data', 'high_protein_foods.json');
const MICRONUTRIENTS_JSON = path.join(__dirname, 'data', 'food_micronutrients.json');
const RECIPES_CATALOG_JSON = path.join(__dirname, '..', 'recipes', 'recipes-catalog.json');

function normalizeDishKey(str) {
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

function mapRecipeToCalorieCategory(raw, isHighP) {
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

const MICRONUTRIENT_KEYS = [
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

function loadMicronutrientsMap(filePath = MICRONUTRIENTS_JSON) {
  const microMap = new Map();
  if (!fs.existsSync(filePath)) return microMap;
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const items = parsed && typeof parsed === 'object' ? parsed.items : null;
    if (items && typeof items === 'object') {
      for (const [rawId, record] of Object.entries(items)) {
        if (record && typeof record === 'object') {
          microMap.set(String(rawId), record);
        }
      }
    }
  } catch (err) {
    log.error('[csv-loader] Error reading food_micronutrients.json:', err);
  }
  return microMap;
}

function buildEmptyMicronutrients() {
  const m = { gi: null, gl: null, gi_level: null };
  for (const key of MICRONUTRIENT_KEYS) m[key] = null;
  return m;
}

function applySidecarToCuratedItem(item, sidecar) {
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
    log.error('[csv-loader] Error reading food_units.csv:', err);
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
  const seenDishKeys = new Set();
  const microMap = loadMicronutrientsMap();

  // 0. Load athletic high-protein foods from high_protein_foods.json (top priority)
  if (fs.existsSync(HIGH_PROTEIN_JSON)) {
    try {
      const hpFoods = JSON.parse(fs.readFileSync(HIGH_PROTEIN_JSON, 'utf8'));
      for (const item of hpFoods) {
        item.isHighProtein = true;
        if (item.percentEnergy == null) {
          item.percentEnergy = Number((((item.proteinPer100g || 0) * 4) / Math.max(1, item.kcalPer100g || 1)).toFixed(2));
        }
        applySidecarToCuratedItem(item, microMap.get(String(item.id)) || null);
        list.push(item);
        map.set(item.id, item);
        seenDishKeys.add(normalizeDishKey(item.nameFa));
      }
    } catch (err) {
      log.error('[csv-loader] Error reading high_protein_foods.json:', err);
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
        applySidecarToCuratedItem(item, microMap.get(String(item.id)) || null);
        list.push(item);
        map.set(item.id, item);
        seenDishKeys.add(normalizeDishKey(item.nameFa));
      }
    } catch (err) {
      log.error('[csv-loader] Error reading foods.json:', err);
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

        const sidecar = microMap.get(rawId) || null;
        const sidecarNutrients = sidecar && sidecar.nutrients ? sidecar.nutrients : null;
        const sidecarGi = sidecar && sidecar.gi && typeof sidecar.gi.value === 'number' && Number.isFinite(sidecar.gi.value)
          ? sidecar.gi
          : null;
        const micronutrients = {
          gi: sidecarGi ? sidecarGi.value : null,
          gl: null, // Computed dynamically per real serving in calorie-model.js
          gi_level: sidecarGi ? (sidecarGi.level || null) : null
        };
        for (const key of MICRONUTRIENT_KEYS) {
          const entry = sidecarNutrients ? sidecarNutrients[key] : null;
          micronutrients[key] = entry && typeof entry.value === 'number' && Number.isFinite(entry.value)
            ? entry.value
            : null;
        }
        const cholesterolPer100g = sidecar && sidecar.cholesterol && typeof sidecar.cholesterol.value === 'number' && Number.isFinite(sidecar.cholesterol.value)
          ? sidecar.cholesterol.value
          : null;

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
          cholesterolPer100g,
          source,
          units: foodUnits,
          micronutrients,
          micronutrientMeta: sidecar
            ? {
                foodState: sidecar.foodState || null,
                isEstimated: Boolean(sidecar.isEstimated),
                nutrients: sidecar.nutrients || {},
                cholesterol: sidecar.cholesterol || null,
                gi: sidecar.gi || null
              }
            : null
        };

        list.push(foodItem);
        map.set(id, foodItem);
        map.set(rawId, foodItem);
        seenDishKeys.add(normalizeDishKey(name));
      }
    } catch (err) {
      log.error('[csv-loader] Error reading foods.csv:', err);
    }
  }

  // 4. Append deduplicated recipes from recipes-catalog.json as an in-memory search source
  // (keeps foods.csv untouched and skips any title already present in foods.csv / foods.json / high_protein_foods.json)
  if (fs.existsSync(RECIPES_CATALOG_JSON)) {
    try {
      const rawRecipes = JSON.parse(fs.readFileSync(RECIPES_CATALOG_JSON, 'utf8'));
      for (const raw of rawRecipes) {
        const title = (raw.titleFa || '').trim();
        if (!title) continue;
        const dishKey = normalizeDishKey(title);
        if (!dishKey || seenDishKeys.has(dishKey)) continue;

        const id = `recipe_${raw.id}`;
        if (map.has(id)) continue;

        const computed = computeRecipeNutrition(raw, map);
        const per100 = computed.nutrition.per100g;
        const perServing = computed.nutrition.perServing;
        if (!per100 || per100.kcal <= 0) continue;

        const servingGrams = Math.max(1, Math.round(perServing.grams || 100));
        const pEnergy = computed.proteinEnergyRatio || 0;
        const isHighP = (per100.protein || 0) >= 12 || pEnergy >= 0.25 || computed.isHighProtein;
        const cat = mapRecipeToCalorieCategory(raw, isHighP);

        const recipeFoodItem = {
          id,
          recipeId: raw.id,
          nameFa: title,
          nameEn: raw.titleEn || null,
          category: cat.id,
          categoryFa: cat.labelFa,
          proteinSource: detectProteinSource(title, cat.id),
          percentEnergy: pEnergy,
          isHighProtein: isHighP,
          icon: raw.icon || cat.icon,
          image: raw.image || null,
          defaultUnit: 'serving',
          defaultAmount: 1,
          kcalPer100g: Math.round(per100.kcal),
          proteinPer100g: per100.protein || 0,
          carbsPer100g: per100.carbs || 0,
          fatPer100g: per100.fat || 0,
          fiberPer100g: per100.fiber || 0,
          sugarPer100g: per100.sugar || 0,
          sodiumPer100g: Math.round(per100.sodium || 0),
          cholesterolPer100g: per100.cholesterol != null ? per100.cholesterol : null,
          source: 'کتابخانه دستور پخت',
          units: [
            { id: 'serving', labelFa: 'پرس', multiplier: Number((servingGrams / 100).toFixed(2)), gramEquivalent: servingGrams },
            { id: 'grams', labelFa: 'گرم', multiplier: 0.01, gramEquivalent: 1 }
          ],
          micronutrients: {
            gi: null,
            gl: null,
            gi_level: null,
            ...per100.micronutrients
          },
          micronutrientMeta: {
            foodState: 'cooked',
            isEstimated: true,
            source: 'biopod_recipe_computed',
            recipeId: raw.id,
            coverage: computed.micronutrientCoverage
          }
        };

        seenDishKeys.add(dishKey);
        list.push(recipeFoodItem);
        map.set(id, recipeFoodItem);
      }
    } catch (err) {
      log.error('[csv-loader] Error merging recipes-catalog.json into food database:', err);
    }
  }

  cachedFoodsList = list;
  cachedFoodsMap = map;
  return { list, map };
}
