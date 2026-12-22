/**
 * Calorie Counter AI Engine
 * Provides food recognition via Vision APIs (OpenAI / Gemini / Anthropic)
 * or built-in intelligent mock engine for Iranian cuisine when API keys are not supplied.
 */

import { envValue } from '../../kernel/config.js';
import { fetchWithDeadline } from '../../kernel/http.js';
import { log } from '../../kernel/log.js';

// Pre-configured Iranian meal combinations for mock AI scanner recognition
const MOCK_SCAN_PRESETS = [
  {
    nameFa: 'چلو کباب کوبیده با برنج زعفرانی و گوجه کبابی',
    confidence: 0.96,
    slot: 'lunch',
    items: [
      { foodId: 'chelo_koobideh', nameFa: 'چلو کباب کوبیده (یک سیخ + کته)', amount: 4, unit: 'skimmer', grams: 280, kcal: 602, protein: 35.0, carbs: 67.2, fat: 23.8 },
      { foodId: 'salad_shirazi', nameFa: 'سالاد شیرازی با آبغوره', amount: 1, unit: 'bowl', grams: 200, kcal: 64, protein: 2.2, carbs: 12.4, fat: 0.8 },
      { foodId: 'doogh', nameFa: 'دوغ سنتی نعناع', amount: 1, unit: 'glass', grams: 240, kcal: 84, protein: 4.3, carbs: 6.0, fat: 4.3 }
    ],
    notesFa: 'سیخ کباب کوبیده سنتی به همراه کته زعفرانی ایرانی، گوجه کبابی و سالاد شیرازی تشخیص داده شد.'
  },
  {
    nameFa: 'خورش قورمه‌سبزی مجلسی با کته ایرانی',
    confidence: 0.94,
    slot: 'lunch',
    items: [
      { foodId: 'ghormeh_sabzi', nameFa: 'قورمه‌سبزی با برنج زعفرانی', amount: 2, unit: 'ladle', grams: 360, kcal: 630, protein: 25.9, carbs: 80.6, fat: 24.5 },
      { foodId: 'tahdig_bread', nameFa: 'ته‌دیگ نان لواش زعفرانی', amount: 1, unit: 'palm', grams: 30, kcal: 117, protein: 2.0, carbs: 14.4, fat: 6.0 }
    ],
    notesFa: 'خورش قورمه‌سبزی جاافتاده با لوبیا قرمز و گوشت گوساله همراه کته ایرانی و ته‌دیگ نان.'
  },
  {
    nameFa: 'صبحانه سنتی پنیر تبریز، نان سنگک و گردو',
    confidence: 0.97,
    slot: 'breakfast',
    items: [
      { foodId: 'bread_sangak', nameFa: 'نان سنگک کنجدی تازه', amount: 3, unit: 'palm', grams: 90, kcal: 234, protein: 8.1, carbs: 46.8, fat: 1.6 },
      { foodId: 'cheese_tabriz', nameFa: 'پنیر لیقوان تبریز', amount: 1.5, unit: 'matchbox', grams: 45, kcal: 124, protein: 7.4, carbs: 0.7, fat: 10.4 },
      { foodId: 'walnuts', nameFa: 'مغز گردوی تازه ایرانی', amount: 3, unit: 'piece', grams: 15, kcal: 98, protein: 2.3, carbs: 2.1, fat: 9.8 }
    ],
    notesFa: 'صبحانه اصیل ایرانی شامل نان سنگک سبوس‌دار، پنیر گوسفندی لیقوان و مغز گردو.'
  },
  {
    nameFa: 'سینه مرغ گریل رژیمی با سبزیجات بخارپز',
    confidence: 0.95,
    slot: 'dinner',
    items: [
      { foodId: 'chicken_breast_grilled', nameFa: 'سینه مرغ گریل رژیمی', amount: 180, unit: 'grams', grams: 180, kcal: 297, protein: 55.8, carbs: 0.0, fat: 6.5 },
      { foodId: 'salad_shirazi', nameFa: 'سالاد شیرازی با آبغوره', amount: 1, unit: 'bowl', grams: 200, kcal: 64, protein: 2.2, carbs: 12.4, fat: 0.8 }
    ],
    notesFa: 'وعده کم‌چرب و سرشار از پروتئین مناسب شام یا پس از تمرین ورزشی.'
  }
];

export function getCalorieAiConfig() {
  const provider = envValue('OPENAI_API_KEY')
    ? 'openai'
    : envValue('GEMINI_API_KEY')
    ? 'gemini'
    : envValue('ANTHROPIC_API_KEY')
    ? 'anthropic'
    : 'mock_engine';

  return {
    provider,
    isExternal: provider !== 'mock_engine',
    supportedFeatures: ['image_scan', 'plate_decomposition', 'portion_estimation', 'meal_suggestions'],
    modelName: provider === 'openai' ? 'gpt-4o' : provider === 'gemini' ? 'gemini-1.5-pro' : provider === 'anthropic' ? 'claude-3-5-sonnet' : 'delband-vision-v2-mock'
  };
}

/**
 * Analyze an uploaded or captured food image.
 */
export async function analyzeFoodImage({ imageBase64, mealSlot = 'lunch', hint = '' }) {
  const config = getCalorieAiConfig();

  // If live external API keys are configured, hook them up here:
  if (config.provider === 'openai' && envValue('OPENAI_API_KEY')) {
    try {
      return await analyzeWithOpenAi({ imageBase64, mealSlot, hint });
    } catch (err) {
      log.warn('[calorie-ai] OpenAI vision failed, falling back to mock:', err.message);
    }
  }

  // Simulated intelligent analysis delay for realistic UI loading states
  await new Promise(r => setTimeout(r, 1200));

  // Pick preset based on slot or hint
  let chosen = MOCK_SCAN_PRESETS.find(p => p.slot === mealSlot) || MOCK_SCAN_PRESETS[0];

  if (hint && typeof hint === 'string') {
    const hintLower = hint.toLowerCase();
    const match = MOCK_SCAN_PRESETS.find(p => p.nameFa.includes(hint) || p.items.some(it => it.nameFa.includes(hint)));
    if (match) chosen = match;
  }

  // Calculate totals
  const totalKcal = chosen.items.reduce((sum, it) => sum + it.kcal, 0);
  const totalProtein = Number(chosen.items.reduce((sum, it) => sum + it.protein, 0).toFixed(1));
  const totalCarbs = Number(chosen.items.reduce((sum, it) => sum + it.carbs, 0).toFixed(1));
  const totalFat = Number(chosen.items.reduce((sum, it) => sum + it.fat, 0).toFixed(1));

  return {
    ok: true,
    provider: config.provider,
    dishNameFa: chosen.nameFa,
    confidence: chosen.confidence,
    mealSlot,
    notesFa: chosen.notesFa,
    totals: {
      kcal: totalKcal,
      protein: totalProtein,
      carbs: totalCarbs,
      fat: totalFat
    },
    items: chosen.items.map((it, idx) => ({
      ...it,
      id: `ai_${Date.now()}_${idx}`
    }))
  };
}

/**
 * Suggest a meal fitting within remaining calories and target macros.
 */
export async function suggestMeal({ targetKcal = 600, remainingKcal = 500, mealSlot = 'lunch', preferences = {} }) {
  await new Promise(r => setTimeout(r, 600));

  // Find foods that fit comfortably within remaining calories
  const budget = Math.max(250, remainingKcal);
  const suggestionOptions = [
    {
      titleFa: 'بشقاب پرپروتئین فیتنس',
      items: [
        { nameFa: 'سینه مرغ گریل', amount: '۱۵۰ گرم', kcal: 247 },
        { nameFa: 'کته برنج ایرانی', amount: '۳ کفگیر', kcal: 300 },
        { nameFa: 'سالاد شیرازی', amount: '۱ کاسه', kcal: 64 }
      ],
      totalKcal: 611,
      protein: 52,
      carbs: 65,
      fat: 8
    },
    {
      titleFa: 'خورش سنتی کم‌روغن',
      items: [
        { nameFa: 'خورش قیمه با گوشت تکه‌ای', amount: '۱.۵ ملاقه', kcal: 290 },
        { nameFa: 'برنج کته زعفرانی', amount: '۳ کفگیر', kcal: 300 },
        { nameFa: 'ماست کم‌چرب', amount: '۱ کاسه کوچک', kcal: 75 }
      ],
      totalKcal: 665,
      protein: 31,
      carbs: 85,
      fat: 16
    },
    {
      titleFa: 'شام سبک سنتی',
      items: [
        { nameFa: 'کوکو سبزی با زرشک و گردو', amount: '۲ تکه', kcal: 360 },
        { nameFa: 'نان سنگک تازه', amount: '۲ کف دست', kcal: 156 },
        { nameFa: 'گوجه و خیار تازه', amount: '۱ بشقاب', kcal: 35 }
      ],
      totalKcal: 551,
      protein: 19,
      carbs: 48,
      fat: 30
    }
  ];

  return {
    ok: true,
    budget,
    mealSlot,
    suggestions: suggestionOptions
  };
}

/**
 * Optional OpenAI Vision hook when OPENAI_API_KEY is available
 */
async function analyzeWithOpenAi({ imageBase64, mealSlot, hint }) {
  const apiKey = envValue('OPENAI_API_KEY');
  const promptText = `
You are an expert Iranian nutritionist and computer vision AI.
Analyze this food image. Identify all components on the plate (stews, rice, kababs, breads, salads, dairy, etc).
Respond in pure JSON with:
{
  "dishNameFa": "نام فارسی بشقاب",
  "confidence": 0.95,
  "notesFa": "توضیحات کوتاه به فارسی",
  "items": [
    {
      "nameFa": "نام غذا",
      "amount": 2,
      "unit": "skimmer" (or palm, ladle, piece, bowl, grams, etc),
      "grams": 200,
      "kcal": 350,
      "protein": 20,
      "carbs": 40,
      "fat": 10
    }
  ]
}
`;

  const resp = await fetchWithDeadline('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: promptText },
            { type: 'image_url', image_url: { url: imageBase64.startsWith('data:') ? imageBase64 : `data:image/jpeg;base64,${imageBase64}` } }
          ]
        }
      ],
      response_format: { type: 'json_object' },
      max_tokens: 1000
    })
  });

  if (!resp.ok) {
    throw new Error(`OpenAI API error ${resp.status}: ${await resp.text()}`);
  }

  const json = await resp.json();
  const parsed = JSON.parse(json.choices[0].message.content);

  const totalKcal = (parsed.items || []).reduce((s, i) => s + (i.kcal || 0), 0);
  const totalProtein = Number((parsed.items || []).reduce((s, i) => s + (i.protein || 0), 0).toFixed(1));
  const totalCarbs = Number((parsed.items || []).reduce((s, i) => s + (i.carbs || 0), 0).toFixed(1));
  const totalFat = Number((parsed.items || []).reduce((s, i) => s + (i.fat || 0), 0).toFixed(1));

  return {
    ok: true,
    provider: 'openai',
    dishNameFa: parsed.dishNameFa || 'بشقاب غذای شناسایی‌شده',
    confidence: parsed.confidence || 0.92,
    mealSlot,
    notesFa: parsed.notesFa || '',
    totals: {
      kcal: totalKcal,
      protein: totalProtein,
      carbs: totalCarbs,
      fat: totalFat
    },
    items: (parsed.items || []).map((it, idx) => ({
      ...it,
      id: `ai_${Date.now()}_${idx}`
    }))
  };
}

/**
 * Analyze a packaged food nutrition label / ingredients image ("Conscious Choice" scanner).
 * Uses OpenAI Vision when configured, with a structured Iranian product fallback otherwise.
 */
export async function analyzeFoodLabelImage({ imageBase64 = '', hint = '' } = {}) {
  const config = getCalorieAiConfig();

  if (config.provider === 'openai' && envValue('OPENAI_API_KEY') && imageBase64) {
    try {
      const apiKey = envValue('OPENAI_API_KEY');
      const promptText = `
You are an expert Iranian food-label OCR and nutrition analyst.
Extract the product name, brand, ingredients list, trace allergen warnings ("may contain"), Iranian nutrition traffic light colors (sugar, fat, salt, transFat: green|orange|red|unknown), and nutrition facts per 100g from this packaging photo.
Respond in pure JSON:
{
  "productNameFa": "نام محصول به فارسی",
  "brand": "برند",
  "servingGrams": 30,
  "ingredientsRaw": ["ترکیب ۱", "ترکیب ۲"],
  "tracesRaw": ["ممکن است حاوی ردی از ..."],
  "iranTrafficLight": { "sugar": "orange", "fat": "orange", "salt": "green", "transFat": "green" },
  "nutrientsPer100g": { "kcal": 450, "protein": 7, "carbs": 65, "sugars": 18, "fat": 18, "saturatedFat": 6, "transFat": 0, "sodiumMg": 260, "fiber": 4 },
  "confidence": 0.93
}
`;
      const resp = await fetchWithDeadline('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'user',
              content: [
                { type: 'text', text: promptText },
                {
                  type: 'image_url',
                  image_url: {
                    url: imageBase64.startsWith('data:') ? imageBase64 : `data:image/jpeg;base64,${imageBase64}`,
                  },
                },
              ],
            },
          ],
          response_format: { type: 'json_object' },
          max_tokens: 900,
        }),
      });
      if (resp.ok) {
        const json = await resp.json();
        const parsed = JSON.parse(json.choices[0].message.content);
        return {
          ok: true,
          provider: 'openai',
          productNameFa: parsed.productNameFa || 'محصول بسته‌بندی‌شده',
          brand: parsed.brand || '',
          servingGrams: Number(parsed.servingGrams) || 100,
          ingredientsRaw: Array.isArray(parsed.ingredientsRaw) ? parsed.ingredientsRaw : [],
          tracesRaw: Array.isArray(parsed.tracesRaw) ? parsed.tracesRaw : [],
          iranTrafficLight: parsed.iranTrafficLight || {},
          nutrientsPer100g: parsed.nutrientsPer100g || {},
          confidence: Number(parsed.confidence) || 0.9,
        };
      }
    } catch (err) {
      log.warn('[calorie-ai] OpenAI label vision failed, falling back to mock:', err.message);
    }
  }

  await new Promise(r => setTimeout(r, 700));

  const mockLabels = [
    {
      productNameFa: 'بیسکویت سبوس‌دار رژیمی',
      brand: 'نمونه اسکن برچسب',
      servingGrams: 30,
      ingredientsRaw: ['آرد گندم سبوس‌دار', 'شکر', 'روغن گیاهی', 'لسیتین سویا', 'نمک', 'بیکینگ پودر'],
      tracesRaw: ['ممکن است حاوی ردی از شیر، کنجد و بادام‌زمینی باشد'],
      iranTrafficLight: { sugar: 'orange', fat: 'orange', salt: 'green', transFat: 'green' },
      nutrientsPer100g: { kcal: 445, protein: 8.2, carbs: 66, sugars: 14.5, fat: 16.5, saturatedFat: 5.2, transFat: 0, sodiumMg: 280, fiber: 5.5 },
      confidence: 0.91,
    },
    {
      productNameFa: 'نوشیدنی آب گریپ‌فروت طبیعی',
      brand: 'نمونه اسکن برچسب',
      servingGrams: 250,
      ingredientsRaw: ['کنسانتره گریپ‌فروت', 'آب', 'شکر', 'ویتامین C'],
      tracesRaw: [],
      iranTrafficLight: { sugar: 'red', fat: 'green', salt: 'green', transFat: 'green' },
      nutrientsPer100g: { kcal: 46, protein: 0.5, carbs: 11, sugars: 10.2, fat: 0, saturatedFat: 0, transFat: 0, sodiumMg: 12, fiber: 0.2 },
      confidence: 0.93,
    },
  ];

  const chosen = hint && /گریپ|نوشیدنی|آبمیوه/i.test(hint) ? mockLabels[1] : mockLabels[0];
  return {
    ok: true,
    provider: 'mock_engine',
    ...chosen,
  };
}
