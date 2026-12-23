/* Comprehensive dataset protection registry for the anti-crawl gate.
 *
 * Covers ALL valuable datasets and extraction vectors:
 *  - Foods & nutrition (search, detail, barcode, categories, AI suggest)
 *  - Recipes & cooking instructions (search, detail, scale, preview, categories)
 *  - Medications & drug interactions (search)
 *  - Exercises & workout routines (catalog, media animations/stills, text parser, routines)
 *  - Diet templates, supplement stacks, articles, shop, video courses, coaches, gyms, vision rules
 */

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const TIERS = {
  foodSearch: Object.freeze({
    family: 'foods', maxLimit: 100, maxOffset: 300,
    burstMax: 22, burstWindowMs: MINUTE, hourlyMax: 150, hourlyWindowMs: HOUR, dailyMax: 450, dailyWindowMs: DAY,
    trackOffsets: true, trackQueries: true, trackFilters: true, requireToken: true,
  }),
  foodDetail: Object.freeze({
    family: 'foods',
    burstMax: 18, burstWindowMs: MINUTE, hourlyMax: 110, hourlyWindowMs: HOUR, dailyMax: 320, dailyWindowMs: DAY,
    trackIds: true, requireToken: true,
  }),
  barcode: Object.freeze({
    family: 'barcode',
    burstMax: 15, burstWindowMs: MINUTE, hourlyMax: 75, hourlyWindowMs: HOUR, dailyMax: 200, dailyWindowMs: DAY,
    trackIds: true, requireToken: true,
  }),
  recipeSearch: Object.freeze({
    family: 'recipes', maxLimit: 60, maxOffset: 240,
    burstMax: 22, burstWindowMs: MINUTE, hourlyMax: 150, hourlyWindowMs: HOUR, dailyMax: 450, dailyWindowMs: DAY,
    trackOffsets: true, trackQueries: true, trackFilters: true, requireToken: true,
  }),
  recipeDetail: Object.freeze({
    family: 'recipes',
    burstMax: 18, burstWindowMs: MINUTE, hourlyMax: 110, hourlyWindowMs: HOUR, dailyMax: 320, dailyWindowMs: DAY,
    trackIds: true, requireToken: true,
  }),
  recipeCompute: Object.freeze({
    family: 'recipes',
    burstMax: 18, burstWindowMs: MINUTE, hourlyMax: 120, hourlyWindowMs: HOUR, dailyMax: 350, dailyWindowMs: DAY,
    trackIds: true, requireToken: true,
  }),
  medicationSearch: Object.freeze({
    family: 'medications',
    burstMax: 18, burstWindowMs: MINUTE, hourlyMax: 110, hourlyWindowMs: HOUR, dailyMax: 300, dailyWindowMs: DAY,
    trackQueries: true, requireToken: true,
  }),
  exerciseCatalog: Object.freeze({
    family: 'exercises',
    burstMax: 15, burstWindowMs: MINUTE, hourlyMax: 90, hourlyWindowMs: HOUR, dailyMax: 260, dailyWindowMs: DAY,
    requireToken: true,
  }),
  exerciseMedia: Object.freeze({
    family: 'exercise-media',
    burstMax: 30, burstWindowMs: MINUTE, hourlyMax: 120, hourlyWindowMs: HOUR, dailyMax: 280, dailyWindowMs: DAY,
    trackIds: true, requireToken: false,
  }),
  catalog: Object.freeze({
    family: 'catalog',
    burstMax: 28, burstWindowMs: MINUTE, hourlyMax: 180, hourlyWindowMs: HOUR, dailyMax: 600, dailyWindowMs: DAY,
    requireToken: true,
  }),
  catalogDetail: Object.freeze({
    family: 'catalog',
    burstMax: 20, burstWindowMs: MINUTE, hourlyMax: 130, hourlyWindowMs: HOUR, dailyMax: 380, dailyWindowMs: DAY,
    trackIds: true, requireToken: true,
  }),
};

export const DATASET_POLICIES = new Map([
  // 1. Foods & Nutrition
  ['GET /api/calorie/foods', TIERS.foodSearch],
  ['GET /api/calorie/foods/{id}', TIERS.foodDetail],
  ['GET /api/calorie/categories', { ...TIERS.catalog, family: 'foods', requireToken: false, passive: true }],
  ['GET /api/calorie/barcode/{code}', TIERS.barcode],
  ['POST /api/calorie/suggest', { ...TIERS.foodDetail, family: 'foods' }],

  // 2. Recipes & Cooking Instructions
  ['GET /api/recipes', TIERS.recipeSearch],
  ['GET /api/recipes/{id}', TIERS.recipeDetail],
  ['GET /api/recipes/categories', { ...TIERS.catalog, family: 'recipes', requireToken: false, passive: true }],
  ['POST /api/recipes/{id}/scale', TIERS.recipeCompute],
  ['POST /api/recipes/preview', TIERS.recipeCompute],

  // 3. Medications & Drug Interactions
  ['GET /api/medications/search', TIERS.medicationSearch],

  // 4. Exercises, Animations & Workout Routines
  ['GET /api/exercises', TIERS.exerciseCatalog],
  ['POST /api/exercises/parse-text', TIERS.exerciseCatalog],
  ['GET /api/exercise-media/{file}', TIERS.exerciseMedia],
  ['GET /api/system-routines', { ...TIERS.catalog, family: 'workouts' }],

  // 5. Diet Templates & Supplement Stacks
  ['GET /api/diet/templates', { ...TIERS.catalog, family: 'diet' }],
  ['GET /api/diet/template', { ...TIERS.catalog, family: 'diet' }],
  ['GET /api/supplement/stacks', { ...TIERS.catalog, family: 'supplements' }],

  // 6. Content, Shop, Courses, Coaches, Gyms, Challenges & Vision Rules
  ['GET /api/articles', { ...TIERS.catalog, family: 'content' }],
  ['GET /api/announcements', { ...TIERS.catalog, family: 'content', requireToken: false, passive: true }],
  ['GET /api/changelog', { ...TIERS.catalog, family: 'content', requireToken: false, passive: true }],
  ['GET /api/plan-banners', { ...TIERS.catalog, family: 'content', requireToken: false, passive: true }],
  ['GET /api/remarketing/rules', { ...TIERS.catalog, family: 'content', requireToken: false, passive: true }],
  ['GET /api/shop/products', { ...TIERS.catalog, family: 'shop' }],
  ['GET /api/shop/products/{id}', { ...TIERS.catalogDetail, family: 'shop' }],
  ['GET /api/video-courses', { ...TIERS.catalog, family: 'courses' }],
  ['GET /api/video-courses/{id}', { ...TIERS.catalogDetail, family: 'courses' }],
  ['GET /api/coaches', { ...TIERS.catalog, family: 'coaches' }],
  ['GET /api/coaches/{id}', { ...TIERS.catalogDetail, family: 'coaches' }],
  ['GET /api/gyms', { ...TIERS.catalog, family: 'gyms' }],
  ['GET /api/gyms/sample', { ...TIERS.catalog, family: 'gyms' }],
  ['GET /api/gyms/hero', { ...TIERS.catalog, family: 'gyms', requireToken: false, passive: true }],
  ['GET /api/thirty-day-challenges', { ...TIERS.catalog, family: 'challenges' }],
  ['GET /api/challenges', { ...TIERS.catalog, family: 'challenges' }],
  ['GET /api/program-bundles', { ...TIERS.catalog, family: 'bundles' }],
  ['GET /api/vision/rules', { ...TIERS.catalog, family: 'vision' }],
  ['GET /api/vision/rules/query', { ...TIERS.catalog, family: 'vision' }],
  ['GET /api/vision/rules/{rulesId}', { ...TIERS.catalogDetail, family: 'vision' }],
]);

// Decoy export/dump routes across all dataset families; any hit triggers an instant IP ban.
export const HONEYPOT_PATHS = new Set([
  '/api/calorie/foods/export', '/api/calorie/foods/all', '/api/calorie/dump',
  '/api/recipes/export', '/api/recipes/all', '/api/recipes/dump',
  '/api/exercises/export', '/api/exercises/all', '/api/exercises/dump',
  '/api/medications/export', '/api/medications/all', '/api/medications/catalog',
  '/api/datasets/dump', '/api/catalog/export',
]);

// Decoy item IDs that never appear in normal UI flows; probing them flags an automated enumerator.
export const CANARY_IDS = new Set([
  'food_canary_001', 'recipe_canary_001', 'ex_canary_001', 'med_canary_001', '9990000000001',
]);

export function policyForRoute(key) {
  return DATASET_POLICIES.get(key) || null;
}

export function isHoneypotPath(pathname) {
  return HONEYPOT_PATHS.has(pathname);
}

export function isCanaryId(id) {
  return Boolean(id && CANARY_IDS.has(String(id).trim()));
}
