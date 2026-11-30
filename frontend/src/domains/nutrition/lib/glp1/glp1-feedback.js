/**
 * GLP-1 Smart Nutritionist Feedback & Meal Guidance Engine
 *
 * Provides actionable, empathetic next-step guidance for GLP-1 patients:
 * - Protein preservation evaluation (protecting lean muscle from catabolic loss)
 * - Digestive symptom adaptation (nausea, delayed gastric emptying, constipation)
 * - Phase-matched suggestions (Peak low-volume vs Trough food-noise defense)
 */

export const QUICK_FOOD_PRESETS = [
  { id: 'chicken_breast', nameFa: 'فیله مرغ گریل (۱۲۰ گرم)', defaultProtein: 32, category: 'poultry' },
  { id: 'greek_yogurt', nameFa: 'ماست یونانی پرپروتئین (۲۰۰ گرم)', defaultProtein: 20, category: 'dairy' },
  { id: 'egg_boiled', nameFa: 'تخم‌مرغ آب‌پز (۲ عدد)', defaultProtein: 13, category: 'eggs' },
  { id: 'whey_shake', nameFa: 'شیک پروتئین وی (۱ اسکوپ)', defaultProtein: 25, category: 'supplement' },
  { id: 'tuna_light', nameFa: 'کنسرو تن ماهی در آب‌نمک', defaultProtein: 28, category: 'fish' },
  { id: 'lentil_soup', nameFa: 'عدسی یا سوپ سبک حبوبات', defaultProtein: 14, category: 'legumes' },
  { id: 'cottage_cheese', nameFa: 'پنیر کاتیج یا لور کم‌چرب', defaultProtein: 22, category: 'dairy' },
  { id: 'chia_pudding', nameFa: 'پودینگ تخم چیا (فیبر بالا)', defaultProtein: 7, category: 'fiber' },
]

/**
 * Generate 3-part nutritionist feedback:
 * 1. Current meal evaluation
 * 2. Correlation with active medication phase & symptoms
 * 3. Actionable next-step recommendation
 */
export function generateMealFeedback({
  description = '',
  portion = 'medium',
  proteinGrams = 0,
  phase = 'steady',
  symptoms = {},
  totalDailyProtein = 0,
  targetProtein = 120,
}) {
  const pGrams = Number(proteinGrams) || 0
  const nausea = symptoms?.nausea || 0
  const constipation = symptoms?.constipation || 0
  const reflux = symptoms?.acidReflux || 0
  const projectedTotal = (Number(totalDailyProtein) || 0) + pGrams
  const proteinGap = Math.max(0, targetProtein - projectedTotal)

  // 1. Protein deficit check
  if (pGrams < 15) {
    return {
      rating: 'needs_protein',
      messageFa: 'این وعده پروتئین اندکی داشت و ممکن است کف محافظت از عضلات را تامین نکند.',
      nextStepAdviceFa: `برای وعده بعدی حتماً ۲۰ تا ۳۰ گرم پروتئین با هضم آسان (مانند ماست یونانی یا شیک پروتئین وی) اضافه کن تا کسری ${proteinGap} گرمی جبران شود.`,
      suggestedFoods: ['ماست یونانی', 'شیک پروتئین وی', 'سفیده تخم‌مرغ'],
    }
  }

  // 2. High symptom or peak phase handling
  if (phase === 'peak' && nausea >= 1) {
    return {
      rating: 'optimal',
      messageFa: 'پروتئین عالی دریافت کردی، آن هم در فاز اوج اثر دارو که اشتها به شدت افت می‌کند.',
      nextStepAdviceFa: 'برای جلوگیری از سنگینی و رفلاکس، آب را آرام و جرعه‌جرعه بعد از وعده بنوش و تا ۲ ساعت دراز نکش.',
      suggestedFoods: ['دمنوش زنجبیل ملایم', 'آب و الکترولیت رقیق'],
    }
  }

  if (constipation >= 1) {
    return {
      rating: 'optimal',
      messageFa: 'سهم پروتئین به خوبی ثبت شد.',
      nextStepAdviceFa: 'به دلیل کندی حرکات روده توسط GLP-1، در وعده بعد سبزیجات بخارپز، تخم‌چیا و حداقل ۲ لیوان آب اضافه کن.',
      suggestedFoods: ['پودینگ چیا', 'سبزیجات پخته', 'آب فراوان'],
    }
  }

  if (phase === 'trough') {
    return {
      rating: 'optimal',
      messageFa: 'انتخاب پروتئینی آگاهانه در روزهای پایانی پیش از دوز بعدی.',
      nextStepAdviceFa: 'در این فاز ممکن است اشتهای کاذب یا هوس غذایی برگردد؛ وعده بعدی را غنی از فیبر و سبزیجات حجیم انتخاب کن تا حس سیری پایدار بماند.',
      suggestedFoods: ['سالاد سبزیجات با فیله', 'حبوبات پخته', 'تخم‌مرغ آب‌پز'],
    }
  }

  // 3. Balanced baseline feedback
  return {
    rating: 'optimal',
    messageFa: 'پروتئین عالی و مدیریت دقیق حجم وعده.',
    nextStepAdviceFa: proteinGap > 0
      ? `برای رسیدن به تارگت روزانه (${targetProtein}g)، در میان‌وعده بعد یک منبع پروتئینی سبک میل کن.`
      : 'پروتئین هدف روزانه شما به حد ایمن رسیده است؛ تمرکز بر خواب باکیفیت و هیدراتاسیون کافی.',
    suggestedFoods: ['شیر کم‌چرب پروتئینی', 'مغزیجات خام در حد کم'],
  }
}
