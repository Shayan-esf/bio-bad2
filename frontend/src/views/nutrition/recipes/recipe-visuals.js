/**
 * Fine-grained 3D widget taxonomy for recipes without a dedicated dish photo.
 * Resolves a recipe's `titleFa`, `subcatFa`, and `category` to a specific 3D
 * clay icon (`public/img/peek-*.webp|png`) paired with a matching soft gradient
 * backdrop so cards stay visually distinct without repeating real dish photos.
 */

export const FOOD_VISUALS = {
  // Cakes & baking
  cake_choco:    { file: 'peek-food-cake-choco.webp',    bg: 'linear-gradient(155deg, #f3e5dc 0%, #dfc2b0 100%)', dark: 'linear-gradient(155deg, #3c2a24 0%, #241815 100%)' },
  cake_sponge:   { file: 'peek-food-cake-sponge.webp',   bg: 'linear-gradient(155deg, #fdf0e8 0%, #f6d5c4 100%)', dark: 'linear-gradient(155deg, #3c292b 0%, #24181a 100%)' },
  cupcake:       { file: 'peek-food-cupcake.webp',       bg: 'linear-gradient(155deg, #fce8f1 0%, #f2c8db 100%)', dark: 'linear-gradient(155deg, #3a2433 0%, #231620 100%)' },
  cookie:        { file: 'peek-food-cookie.webp',        bg: 'linear-gradient(155deg, #f8eedc 0%, #ead3ad 100%)', dark: 'linear-gradient(155deg, #382d1f 0%, #221b13 100%)' },
  croissant:     { file: 'peek-food-croissant.webp',     bg: 'linear-gradient(155deg, #fbf0d9 0%, #efd29c 100%)', dark: 'linear-gradient(155deg, #3b2d1b 0%, #241b11 100%)' },
  donut:         { file: 'peek-food-donut.webp',         bg: 'linear-gradient(155deg, #fce9e5 0%, #f4c6bc 100%)', dark: 'linear-gradient(155deg, #3d2525 0%, #251617 100%)' },

  // Desserts, sweets & cold treats
  dessert:       { file: 'peek-food-dessert.webp',       bg: 'linear-gradient(155deg, #fcf2dc 0%, #f3d79e 100%)', dark: 'linear-gradient(155deg, #392e1b 0%, #231c11 100%)' },
  halva:         { file: 'peek-food-halva.webp',         bg: 'linear-gradient(155deg, #f9ebd4 0%, #e7c58c 100%)', dark: 'linear-gradient(155deg, #3b2c18 0%, #231a0f 100%)' },
  icecream:      { file: 'peek-food-icecream.webp',      bg: 'linear-gradient(155deg, #e7f4fb 0%, #c4e2f4 100%)', dark: 'linear-gradient(155deg, #1d303d 0%, #13202a 100%)' },
  chocolate:     { file: 'peek-choco.webp',              bg: 'linear-gradient(155deg, #efe2dc 0%, #d8beb2 100%)', dark: 'linear-gradient(155deg, #382522 0%, #211615 100%)' },
  fruit_dessert: { file: 'peek-food-fruit.webp',         bg: 'linear-gradient(155deg, #fde8ec 0%, #f5c1cc 100%)', dark: 'linear-gradient(155deg, #3d2129 0%, #25141a 100%)' },

  // Rice & stews
  polo_rice:     { file: 'peek-food-rice.webp',          bg: 'linear-gradient(155deg, #f8f1df 0%, #e9d7ad 100%)', dark: 'linear-gradient(155deg, #352f1e 0%, #211d13 100%)' },
  polo_mix:      { file: 'peek-food-polo-mix.webp',      bg: 'linear-gradient(155deg, #f9ecd7 0%, #e9c996 100%)', dark: 'linear-gradient(155deg, #3a2c1a 0%, #241b10 100%)' },
  khoresht:      { file: 'peek-recipe-stew.webp',         bg: 'linear-gradient(155deg, #e6f2e8 0%, #c2dec7 100%)', dark: 'linear-gradient(155deg, #1e3326 0%, #132118 100%)' },
  ash:           { file: 'peek-food-ash.webp',           bg: 'linear-gradient(155deg, #e9f3e7 0%, #c8dfc3 100%)', dark: 'linear-gradient(155deg, #213423 0%, #152116 100%)' },
  soup:          { file: 'peek-food-soup.webp',          bg: 'linear-gradient(155deg, #faece3 0%, #eccab6 100%)', dark: 'linear-gradient(155deg, #3a271f 0%, #241813 100%)' },

  // Proteins: meat, chicken, seafood, patties
  meat_kebab:    { file: 'peek-food-meat.webp',          bg: 'linear-gradient(155deg, #fae7e6 0%, #ecc1be 100%)', dark: 'linear-gradient(155deg, #3d2224 0%, #261517 100%)' },
  chicken:       { file: 'peek-recipe-chicken.webp',      bg: 'linear-gradient(155deg, #fbf0de 0%, #edd3a6 100%)', dark: 'linear-gradient(155deg, #392d1b 0%, #231c11 100%)' },
  fried_chicken: { file: 'peek-food-fried-chicken.webp', bg: 'linear-gradient(155deg, #faebd9 0%, #ecc99e 100%)', dark: 'linear-gradient(155deg, #3c2919 0%, #251910 100%)' },
  seafood:       { file: 'peek-food-seafood.webp',       bg: 'linear-gradient(155deg, #e3f2f8 0%, #bcdfee 100%)', dark: 'linear-gradient(155deg, #1a303c 0%, #111f28 100%)' },
  kuku_kotlet:   { file: 'peek-food-falafel.webp',       bg: 'linear-gradient(155deg, #f3f0dc 0%, #ded7aa 100%)', dark: 'linear-gradient(155deg, #32301d 0%, #1f1e12 100%)' },
  dolma_koofteh: { file: 'peek-food-dolma.webp',         bg: 'linear-gradient(155deg, #edf3e4 0%, #d1dfc0 100%)', dark: 'linear-gradient(155deg, #273420 0%, #182114 100%)' },

  // International, fast food, pasta, breads
  pasta:         { file: 'peek-food-pasta.webp',         bg: 'linear-gradient(155deg, #fbeae2 0%, #f1c6b4 100%)', dark: 'linear-gradient(155deg, #3c251f 0%, #261713 100%)' },
  pizza:         { file: 'peek-food-pizza.webp',         bg: 'linear-gradient(155deg, #fcece0 0%, #f3cba9 100%)', dark: 'linear-gradient(155deg, #3e281a 0%, #271911 100%)' },
  burger:        { file: 'peek-food-burger.webp',        bg: 'linear-gradient(155deg, #faeddc 0%, #eccca3 100%)', dark: 'linear-gradient(155deg, #3b2a19 0%, #241a10 100%)' },
  sandwich:      { file: 'peek-food-sandwich.webp',      bg: 'linear-gradient(155deg, #edf4e3 0%, #d1e3ba 100%)', dark: 'linear-gradient(155deg, #25341e 0%, #172113 100%)' },
  snack:         { file: 'peek-food-snack.webp',         bg: 'linear-gradient(155deg, #f7eedc 0%, #e7d1aa 100%)', dark: 'linear-gradient(155deg, #372c1c 0%, #221b11 100%)' },
  bread:         { file: 'peek-food-bread.webp',         bg: 'linear-gradient(155deg, #f7efe2 0%, #e5d2b3 100%)', dark: 'linear-gradient(155deg, #362c20 0%, #211b14 100%)' },
  baguette:      { file: 'peek-food-baguette.webp',      bg: 'linear-gradient(155deg, #f9f0df 0%, #e8d2a9 100%)', dark: 'linear-gradient(155deg, #382d1d 0%, #221c12 100%)' },

  // Salads, veggies, breakfast
  salad:         { file: 'peek-recipe-salad.webp',        bg: 'linear-gradient(155deg, #e5f5ea 0%, #bee3ca 100%)', dark: 'linear-gradient(155deg, #1b3426 0%, #112219 100%)' },
  eggplant:      { file: 'peek-food-eggplant.webp',      bg: 'linear-gradient(155deg, #f0eaf7 0%, #d7c7ea 100%)', dark: 'linear-gradient(155deg, #2d233b 0%, #1c1626 100%)' },
  veggie:        { file: 'peek-food-veggie.webp',        bg: 'linear-gradient(155deg, #e8f4e5 0%, #c5e2bf 100%)', dark: 'linear-gradient(155deg, #1f3321 0%, #142116 100%)' },
  breakfast_egg: { file: 'peek-pan.webp',                bg: 'linear-gradient(155deg, #fcf4da 0%, #f2de9b 100%)', dark: 'linear-gradient(155deg, #383119 0%, #231f10 100%)' },
  pancake:       { file: 'peek-food-pancake.webp',       bg: 'linear-gradient(155deg, #fbf0dc 0%, #efd29f 100%)', dark: 'linear-gradient(155deg, #3a2d1a 0%, #241c11 100%)' },
  yogurt_bowl:   { file: 'peek-yogurt.webp',             bg: 'linear-gradient(155deg, #ecf5f3 0%, #c8e4dd 100%)', dark: 'linear-gradient(155deg, #1c3330 0%, #122120 100%)' },

  // Pantry: jams, pickles, sauces
  jam:           { file: 'peek-food-jam.webp',           bg: 'linear-gradient(155deg, #fdebe6 0%, #f4c4b9 100%)', dark: 'linear-gradient(155deg, #3d2324 0%, #261617 100%)' },
  pickle:        { file: 'peek-food-pickle.webp',        bg: 'linear-gradient(155deg, #eef3e2 0%, #d2e0b6 100%)', dark: 'linear-gradient(155deg, #29331d 0%, #1a2113 100%)' },
  sauce:         { file: 'peek-food-sauce.webp',         bg: 'linear-gradient(155deg, #fceae6 0%, #f3c1b7 100%)', dark: 'linear-gradient(155deg, #3d2220 0%, #261514 100%)' },

  // Drinks & fitness
  cold_drink:    { file: 'peek-food-cold-drink.webp',    bg: 'linear-gradient(155deg, #e2f5f7 0%, #b5e3e9 100%)', dark: 'linear-gradient(155deg, #183238 0%, #102126 100%)' },
  hot_drink:     { file: 'peek-food-hot-drink.webp',     bg: 'linear-gradient(155deg, #f5ece4 0%, #dfd0c1 100%)', dark: 'linear-gradient(155deg, #342822 0%, #201915 100%)' },
  shake:         { file: 'peek-shake.webp',              bg: 'linear-gradient(155deg, #e4f4ee 0%, #bde2d4 100%)', dark: 'linear-gradient(155deg, #1a332b 0%, #11211c 100%)' },
  fitness:       { file: 'peek-protein.webp',            bg: 'linear-gradient(155deg, #e6f2f6 0%, #c1dce7 100%)', dark: 'linear-gradient(155deg, #1b2f39 0%, #121f26 100%)' },
}

function normalizeFa(text) {
  return String(text || '')
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\u200c/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

// Ordered from unambiguous primary dish types to secondary ingredient matches
const TITLE_RULES = [
  // Primary dish-head patterns first
  [/^(سس|رب|ادویه|پودر سیر|پودر پیاز|دیپ|چاشنی)\b/, 'sauce'],
  [/خورش|خورشت|قورمه|قرمه|قیمه|فسنجان|فسنجون/, 'khoresht'],
  [/بستنی|فالوده|سوربت/, 'icecream'],
  [/مربا|مارمالاد|^(شیره|عسل)\b/, 'jam'],
  [/ترشی|خیارشور|^شور |زیتون پرورده/, 'pickle'],
  [/^نان .*(همبرگر|هات ?داگ|سیر|تست|باگت|شیرمال|حجیم)|باگت/, 'baguette'],
  [/^نان |^خمیر /, 'bread'],
  [/آش |حلیم|اشکنه|عدسی/, 'ash'],
  [/سوپ|آبگوشت|دیزی/, 'soup'],
  [/سالاد/, 'salad'],
  [/پیتزا|کالزونه/, 'pizza'],
  [/ماکارونی|پاستا|اسپاگتی|لازانیا|پنه|فتوچینی|نودل|رشته فرنگی/, 'pasta'],
  [/ته ?چین|باقالی ?پلو|عدس ?پلو|لوبیا ?پلو|زرشک ?پلو|مرصع|آلبالو ?پلو|استامبولی|استانبولی|دمپخت|ماش ?پلو|سبزی ?پلو|کلم ?پلو/, 'polo_mix'],
  [/پلو|چلو|دمی |برنج/, 'polo_rice'],

  // Cakes, pastries & sweets
  [/کاپ ?کیک|مافین|کیک فنجانی|کیک یزدی/, 'cupcake'],
  [/کیک.*(شکلات|کاکائو|نوتلا|خیس|قهوه|نسکافه)|براونی|بروانی/, 'cake_choco'],
  [/کیک|چیزکیک|چیز کیک/, 'cake_sponge'],
  [/دونات|بامیه|زولبیا|گوشفیل|پیراشکی کرم/, 'donut'],
  [/رولت.*(گوشت|مرغ|سبزی|کوکو|اسفناج|سیب ?زمینی|بادمجان)/, 'dolma_koofteh'],
  [/رولت|باقلوا|تارت|پای |دانمارکی|کروسان|ناپلئونی|شیرینی تر/, 'croissant'],
  [/کوکی|بیسکویت|بیسکوییت|شیرینی|نخودچی|نان برنجی|کلوچه|قطاب|پادرازی|برشتوک|پولکی/, 'cookie'],
  [/حلوا|فرنی|شله ?زرد|شیر ?برنج|کاچی|سمنو|مسقطی|رنگینک/, 'halva'],
  [/ژله|پودینگ|کارامل|تیرامیسو|پاناکوتا|موس |ترایفل|دسر|رشته خشکار/, 'dessert'],
  [/شکلات|لواشک|ترافل|پاستیل|تافی|آبنبات|نوقا|سوهان|^گز /, 'chocolate'],
  [/کمپوت/, 'fruit_dessert'],

  // Breakfast, drinks & snacks
  [/پنکیک|وافل|کرپ|فرنچ تست/, 'pancake'],
  [/املت|نیمرو|خاگینه|تخم ?مرغ/, 'breakfast_egg'],
  [/ساندویچ|هات ?داگ|کلاب|تاکو|بوریتو/, 'sandwich'],
  [/برگر|همبرگر|چیزبرگر/, 'burger'],
  [/دلمه|کوفته/, 'dolma_koofteh'],
  [/کوکو|کتلت|شامی|فلافل/, 'kuku_kotlet'],
  [/کشک بادمجان|میرزا ?قاسمی|بادمجان/, 'eggplant'],
  [/ماهی|قزل|سالمون|میگو|تن ماهی|قلیه|دریایی|کالاماری/, 'seafood'],
  [/سوخاری|شنیسل|ناگت|کنتاکی|بال |کتف/, 'fried_chicken'],
  [/مرغ|جوجه|بوقلمون|اکبر جوجه/, 'chicken'],
  [/کباب|کوبیده|برگ|چنجه|استیک|شیشلیک|گوشت|جگر|زبان|ماهیچه/, 'meat_kebab'],
  [/پیراشکی|سمبوسه|اسنک|فینگر|لقمه|بورک|تست |پفیلا/, 'snack'],
  [/ماست|بورانی|اوتمیل/, 'yogurt_bowl'],
  [/میلک ?شیک|^شیک |اسموتی|پروتئین/, 'shake'],
  [/چای|دمنوش|قهوه|نسکافه|کاپوچینو|هات چاکلت|لته|شیر کاکائو|نوشیدنی گرم/, 'hot_drink'],
  [/شربت|موهیتو|لیموناد|آب ?میوه|خاکشیر|تخم شربتی|دوغ|آیس |نوشیدنی سرد|معجون/, 'cold_drink'],
  [/نان |خمیر /, 'bread'],
  [/پوره|سوفله|گراتن|سبزیجات|گیاهی|قارچ|سیب ?زمینی|کدو|اسفناج|نخود|لوبیا/, 'veggie'],
  [/میوه/, 'fruit_dessert'],
]

// Dataset subcatFa fallback rules
const SUBCAT_RULES = [
  [/سس|ادویه/, 'sauce'],
  [/کیک/, 'cake_sponge'],
  [/شیرینی/, 'cookie'],
  [/دسر|ژله|بامیه/, 'dessert'],
  [/حلوا|فرنی/, 'halva'],
  [/بستنی/, 'icecream'],
  [/شکلات|لواشک/, 'chocolate'],
  [/نوشیدنی سرد/, 'cold_drink'],
  [/نوشیدنی گرم/, 'hot_drink'],
  [/پلو|چلو/, 'polo_rice'],
  [/خورش/, 'khoresht'],
  [/سوپ و آش/, 'soup'],
  [/دلمه/, 'dolma_koofteh'],
  [/کوکو|کتلت|کباب|کوفته/, 'kuku_kotlet'],
  [/گوشت و مرغ/, 'chicken'],
  [/سوخاری/, 'fried_chicken'],
  [/دریایی/, 'seafood'],
  [/ماکارونی|پاستا/, 'pasta'],
  [/پیتزا/, 'pizza'],
  [/ساندویچ/, 'sandwich'],
  [/اسنک|پیراشکی|فینگر/, 'snack'],
  [/نان/, 'bread'],
  [/سالاد/, 'salad'],
  [/مربا/, 'jam'],
  [/ترشی|شور/, 'pickle'],
  [/گیاهی|پوره|سوفله|گراتن/, 'veggie'],
  [/رژیم|لاغری|توصیه|خواص/, 'fitness'],
  [/کودکان/, 'yogurt_bowl'],
  [/خوراک|محلی|خارجی|جدید|ماکروفر/, 'soup'],
]

const CATEGORY_FALLBACK = {
  stew: 'khoresht',
  rice: 'polo_rice',
  grill: 'meat_kebab',
  kuku_kotlet: 'kuku_kotlet',
  soup_stew: 'soup',
  fitness: 'fitness',
  salad: 'salad',
  breakfast: 'breakfast_egg',
  snack_shake: 'snack',
}

export function resolveRecipeVisual(recipe) {
  const sub = normalizeFa(recipe?.subcatFa)
  // Respect explicit pantry subcategories before loose ingredient matches
  if (/سس|ادویه/.test(sub)) return { key: 'sauce', ...FOOD_VISUALS.sauce }
  if (/ترشی|شور/.test(sub)) return { key: 'pickle', ...FOOD_VISUALS.pickle }
  if (/مربا/.test(sub)) return { key: 'jam', ...FOOD_VISUALS.jam }

  const title = normalizeFa(recipe?.titleFa)
  for (const [pattern, key] of TITLE_RULES) {
    if (pattern.test(title)) return { key, ...FOOD_VISUALS[key] }
  }
  for (const [pattern, key] of SUBCAT_RULES) {
    if (pattern.test(sub)) return { key, ...FOOD_VISUALS[key] }
  }
  const fallbackKey = CATEGORY_FALLBACK[recipe?.category] || 'chicken'
  return { key: fallbackKey, ...FOOD_VISUALS[fallbackKey] }
}
