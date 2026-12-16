/* Pure high-performance nutrition calculation & dynamic scaling engine for Recipes.
 *
 * Design principles:
 * - O(1) food lookup via the pre-loaded Map from `calories/csv-parse.js`.
 * - Strictly preserves `null` vs `0` for cholesterol and all 12 micronutrients:
 *   if no ingredient in a recipe has verified data for a nutrient, its sum stays `null`.
 * - Reports transparent `micronutrientCoverage` (`coveredIngredients / totalIngredients`).
 * - Supports 4 portion-scaling modes in O(K): by servings, targetGrams, targetKcal, or targetProtein.
 */

export const RECIPE_CATEGORIES = [
  { id: 'all', labelFa: 'همه', icon: 'utensils' },
  { id: 'fitness', labelFa: 'فیتنس', icon: 'dumbbell' },
  { id: 'stew', labelFa: 'خورشت', icon: 'pot-food' },
  { id: 'rice', labelFa: 'پلو و چلو', icon: 'bowl-rice' },
  { id: 'grill', labelFa: 'کباب و گریل', icon: 'flame' },
  { id: 'kuku_kotlet', labelFa: 'کوکو و کتلت', icon: 'sun' },
  { id: 'soup_stew', labelFa: 'آش و خوراک', icon: 'bowl-rice' },
  { id: 'salad', labelFa: 'سالاد', icon: 'leaf' },
  { id: 'breakfast', labelFa: 'صبحانه', icon: 'sun' },
  { id: 'snack_shake', labelFa: 'میان‌وعده و اسموتی', icon: 'cup-straw' }
];

export const DIET_TAGS = [
  { id: 'high_protein', labelFa: 'پرپروتئین' },
  { id: 'low_carb', labelFa: 'کم‌کربوهیدرات' },
  { id: 'vegetarian', labelFa: 'گیاهخواری' },
  { id: 'vegan', labelFa: 'وگان' },
  { id: 'gluten_free', labelFa: 'بدون گلوتن' },
  { id: 'dairy_free', labelFa: 'بدون لبنیات' },
  { id: 'quick', labelFa: 'سریع (زیر ۲۰ دقیقه)' }
];

export const MICRONUTRIENT_SPECS = [
  { key: 'iron', decimals: 2 },
  { key: 'zinc', decimals: 2 },
  { key: 'calcium', decimals: 0 },
  { key: 'magnesium', decimals: 0 },
  { key: 'potassium', decimals: 0 },
  { key: 'vitamin_a', decimals: 0 },
  { key: 'vitamin_c', decimals: 1 },
  { key: 'vitamin_d', decimals: 1 },
  { key: 'vitamin_k', decimals: 1 },
  { key: 'vitamin_b6', decimals: 2 },
  { key: 'vitamin_b12', decimals: 2 },
  { key: 'folate', decimals: 0 }
];

function roundVal(val, decimals) {
  if (val == null || !Number.isFinite(val)) return null;
  return decimals === 0 ? Math.round(val) : Number(val.toFixed(decimals));
}

function scaleNutritionBlock(block, factor) {
  const scaledMicros = {};
  for (const { key, decimals } of MICRONUTRIENT_SPECS) {
    const v = block.micronutrients ? block.micronutrients[key] : null;
    scaledMicros[key] = v != null ? roundVal(v * factor, decimals) : null;
  }

  return {
    grams: Math.round((block.grams || 0) * factor),
    kcal: Math.round((block.kcal || 0) * factor),
    protein: roundVal((block.protein || 0) * factor, 1),
    carbs: roundVal((block.carbs || 0) * factor, 1),
    fat: roundVal((block.fat || 0) * factor, 1),
    fiber: roundVal((block.fiber || 0) * factor, 1),
    sugar: roundVal((block.sugar || 0) * factor, 1),
    sodium: Math.round((block.sodium || 0) * factor),
    cholesterol: block.cholesterol != null ? roundVal(block.cholesterol * factor, 1) : null,
    micronutrients: scaledMicros
  };
}

/**
 * Resolve a recipe's ingredients against the food database Map and compute:
 * - resolvedIngredients (with per-ingredient macro contribution)
 * - totalBatch, perServing, per100g nutrition (macros + cholesterol + 12 micronutrients)
 * - micronutrientCoverage (transparent ratio of ingredients with verified micronutrient data)
 */
export function computeRecipeNutrition(recipe, foodMap) {
  const baseServings = Math.max(0.25, Number(recipe.servings) || 1);
  const yieldFactor = Number(recipe.yieldFactor) > 0 ? Number(recipe.yieldFactor) : 1;
  const rawIngredients = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];

  let rawTotalGrams = 0;
  let kcal = 0;
  let protein = 0;
  let carbs = 0;
  let fat = 0;
  let fiber = 0;
  let sugar = 0;
  let sodium = 0;
  let cholesterolSum = 0;
  let cholesterolCount = 0;

  const microSums = Object.fromEntries(MICRONUTRIENT_SPECS.map(s => [s.key, 0]));
  const microCounts = Object.fromEntries(MICRONUTRIENT_SPECS.map(s => [s.key, 0]));

  let coveredIngredients = 0;
  let unresolvedIngredients = 0;
  const resolvedIngredients = [];

  for (const ing of rawIngredients) {
    const grams = Math.max(0, Number(ing.grams) || 0);
    const lookupKey = String(ing.foodId || '');
    const food = foodMap.get(lookupKey) || foodMap.get(`f_${lookupKey}`) || null;

    if (!food) {
      unresolvedIngredients += 1;
      resolvedIngredients.push({
        foodId: lookupKey,
        nameFa: ing.labelFa || lookupKey,
        grams: roundVal(grams, 1),
        noteFa: ing.noteFa || null,
        resolved: false,
        hasMicronutrients: false,
        kcal: 0,
        protein: 0,
        carbs: 0,
        fat: 0
      });
      rawTotalGrams += grams;
      continue;
    }

    const factor = grams / 100;
    const ingKcal = (food.kcalPer100g || 0) * factor;
    const ingProtein = (food.proteinPer100g || 0) * factor;
    const ingCarbs = (food.carbsPer100g || 0) * factor;
    const ingFat = (food.fatPer100g || 0) * factor;

    rawTotalGrams += grams;
    kcal += ingKcal;
    protein += ingProtein;
    carbs += ingCarbs;
    fat += ingFat;
    fiber += (food.fiberPer100g || 0) * factor;
    sugar += (food.sugarPer100g || 0) * factor;
    sodium += (food.sodiumPer100g || 0) * factor;

    if (typeof food.cholesterolPer100g === 'number' && Number.isFinite(food.cholesterolPer100g)) {
      cholesterolSum += food.cholesterolPer100g * factor;
      cholesterolCount += 1;
    }

    let ingHasMicro = false;
    const m = food.micronutrients;
    if (m && typeof m === 'object') {
      for (const { key } of MICRONUTRIENT_SPECS) {
        const val = m[key];
        if (typeof val === 'number' && Number.isFinite(val)) {
          microSums[key] += val * factor;
          microCounts[key] += 1;
          ingHasMicro = true;
        }
      }
    }
    if (ingHasMicro) coveredIngredients += 1;

    resolvedIngredients.push({
      foodId: food.id,
      nameFa: ing.labelFa || food.nameFa,
      grams: roundVal(grams, 1),
      noteFa: ing.noteFa || null,
      resolved: true,
      hasMicronutrients: ingHasMicro,
      kcal: Math.round(ingKcal),
      protein: roundVal(ingProtein, 1),
      carbs: roundVal(ingCarbs, 1),
      fat: roundVal(ingFat, 1)
    });
  }

  const yieldGrams = Math.max(1, Math.round(rawTotalGrams * yieldFactor));

  const batchMicros = {};
  for (const { key, decimals } of MICRONUTRIENT_SPECS) {
    batchMicros[key] = microCounts[key] > 0 ? roundVal(microSums[key], decimals) : null;
  }

  const totalBatch = {
    grams: yieldGrams,
    kcal: Math.round(kcal),
    protein: roundVal(protein, 1),
    carbs: roundVal(carbs, 1),
    fat: roundVal(fat, 1),
    fiber: roundVal(fiber, 1),
    sugar: roundVal(sugar, 1),
    sodium: Math.round(sodium),
    cholesterol: cholesterolCount > 0 ? roundVal(cholesterolSum, 1) : null,
    micronutrients: batchMicros
  };

  const perServing = scaleNutritionBlock(totalBatch, 1 / baseServings);
  const per100g = scaleNutritionBlock(totalBatch, 100 / yieldGrams);
  const proteinEnergyRatio = totalBatch.kcal > 0
    ? Number(((totalBatch.protein * 4) / totalBatch.kcal).toFixed(2))
    : 0;

  const totalIngredients = rawIngredients.length;
  const micronutrientCoverage = {
    coveredIngredients,
    totalIngredients,
    unresolvedIngredients,
    ratio: totalIngredients > 0 ? Number((coveredIngredients / totalIngredients).toFixed(2)) : 0
  };

  return {
    ...recipe,
    servings: baseServings,
    yieldFactor,
    yieldGrams,
    ingredients: resolvedIngredients,
    nutrition: {
      totalBatch,
      perServing,
      per100g
    },
    proteinEnergyRatio,
    isHighProtein: perServing.protein >= 20 || proteinEnergyRatio >= 0.25,
    micronutrientCoverage
  };
}

/**
 * Dynamically scale a pre-computed recipe in O(K) by:
 * - servings (e.g. 2.5)
 * - targetGrams (e.g. 350g cooked yield)
 * - targetKcal (e.g. 500 kcal meal budget)
 * - targetProtein (e.g. 40g athlete protein target)
 */
export function scaleRecipe(computedRecipe, options = {}) {
  const baseServings = Math.max(0.25, Number(computedRecipe.servings) || 1);
  const batch = computedRecipe.nutrition.totalBatch;

  let scaleFactor = 1; // relative to full batch
  let mode = 'servings';

  if (options.targetKcal != null && Number(options.targetKcal) > 0 && batch.kcal > 0) {
    scaleFactor = Number(options.targetKcal) / batch.kcal;
    mode = 'targetKcal';
  } else if (options.targetProtein != null && Number(options.targetProtein) > 0 && batch.protein > 0) {
    scaleFactor = Number(options.targetProtein) / batch.protein;
    mode = 'targetProtein';
  } else if (options.targetGrams != null && Number(options.targetGrams) > 0 && batch.grams > 0) {
    scaleFactor = Number(options.targetGrams) / batch.grams;
    mode = 'targetGrams';
  } else if (options.servings != null && Number(options.servings) > 0) {
    scaleFactor = Number(options.servings) / baseServings;
    mode = 'servings';
  } else {
    // Default: 1 single serving
    scaleFactor = 1 / baseServings;
    mode = 'servings';
  }

  // Clamp scaleFactor to sensible bounds (0.05x .. 50x)
  scaleFactor = Math.min(50, Math.max(0.05, scaleFactor));

  const targetServings = Number((baseServings * scaleFactor).toFixed(2));
  const scaledNutrition = scaleNutritionBlock(batch, scaleFactor);
  const scaledIngredients = computedRecipe.ingredients.map(ing => ({
    ...ing,
    grams: roundVal(ing.grams * scaleFactor, 1),
    kcal: Math.round(ing.kcal * scaleFactor),
    protein: roundVal(ing.protein * scaleFactor, 1),
    carbs: roundVal(ing.carbs * scaleFactor, 1),
    fat: roundVal(ing.fat * scaleFactor, 1)
  }));

  // Ready-to-log payload compatible with BioPod Calorie Counter
  const logEntry = {
    foodId: `recipe_${computedRecipe.id}`,
    recipeId: computedRecipe.id,
    nameFa: computedRecipe.titleFa,
    amount: targetServings,
    unit: 'serving',
    grams: scaledNutrition.grams,
    kcal: scaledNutrition.kcal,
    protein: scaledNutrition.protein,
    carbs: scaledNutrition.carbs,
    fat: scaledNutrition.fat,
    fiber: scaledNutrition.fiber,
    sugar: scaledNutrition.sugar,
    sodium: scaledNutrition.sodium,
    cholesterol: scaledNutrition.cholesterol,
    micronutrients: scaledNutrition.micronutrients,
    icon: computedRecipe.icon || '🍽️',
    image: computedRecipe.image || null
  };

  return {
    recipeId: computedRecipe.id,
    titleFa: computedRecipe.titleFa,
    mode,
    scaleFactor: Number(scaleFactor.toFixed(4)),
    baseServings,
    targetServings,
    yieldGrams: scaledNutrition.grams,
    ingredients: scaledIngredients,
    nutrition: scaledNutrition,
    micronutrientCoverage: computedRecipe.micronutrientCoverage,
    logEntry
  };
}
