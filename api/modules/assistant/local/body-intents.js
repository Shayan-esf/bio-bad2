/* Local intents — A muscle group named in the question, and the broad "how am I today" overview that answers
 * with the day's status instead of an exercise.
 *
 * Every block answers only when the question names it, and the first block that matches owns the
 * turn: this file is tried in the order the engine lists its families, so a block stays exactly
 * where it was found by the keyword scan that put it here.
 */
export function bodyIntents(query, { battery, sleepHours, sleepDebt, caffeineMg, hr, hrv }, context) {
  // 4. Abdominals & Core Training (شکم و میان‌تنه)
  if (query.includes('شکم') || query.includes('abs') || query.includes('کرانچ') || query.includes('پلانک') || query.includes('سیکس پک') || query.includes('میان‌تنه') || query.includes('core')) {
    return {
      reply: `• **اصول تقویت شکم:** عضلات راست شکمی، زیرشکم و مورب نیازمند انقباض آگاهانه و کنترل‌شده بدون اعمال فشار محوری به گودی کمر هستند.\n` +
        `• **پروتکل اجرا:** ۳ ست تا مرز سوزش عضله (RIR 1-2) با مکث ۱ ثانیه‌ای در اوج انقباض و ۶۰ ثانیه استراحت بین ست‌ها.\n\n` +
        `حرکات پیشنهادی برای شکم و میان‌تنه (روی کارت ضربه بزنید تا فیلم و جزئیات باز شود):`,
      exercises: [
        { id: '2135', name: 'Plank', note: 'ثبات ایزومتریک و تقویت عضلات عمقی شکم' },
        { id: '0872', name: 'Reverse Crunch', note: 'تمرکز بر بخش پایینی شکم با چرخش لگن' },
        { id: '0865', name: 'Lying Leg Raise', note: 'تقویت فلکسورهای ران و دیواره شکمی' },
        { id: '0687', name: 'Russian Twist', note: 'فعال‌سازی عضلات مورب شکمی (پهلو)' }
      ],
      metrics: [
        { label: 'بخش هدف', value: 'عضلات شکم و کور' },
        { label: 'کنترل فاز منفی', value: '۲ ثانیه فرود' }
      ],
      suggestions: [
        'نحوه تنفس حین تمرین شکم',
        'چربی‌سوزی موضعی شکم',
        'برنامه تمرینی امروز'
      ],
      action: { label: 'مشاهده بانک حرکات', route: '/library' }
    };
  }

  // 4.1 Chest Training (سینه)
  if (query.includes('سینه') && !query.includes('تعویض') && !query.includes('جایگزین')) {
    return {
      reply: `• **اصول هایپرتروفی سینه:** ترکیب حرکات فشاری چندمفصلی (پرس سینه/دمبل) با حرکات کششی ایزولیشن (قفسه/فلای) برای درگیری تمام فیبرهای کلاویکولار و جناغی.\n` +
        `• **شدت و استراحت:** ۳ تا ۴ ست کاری با RPE 8 و ۲ تا ۳ دقیقه استراحت در حرکات چندمفصلی.\n\n` +
        `حرکات منتخب سینه (جهت مشاهده ویدیو و بیومکانیک، کارت‌ها را لمس کنید):`,
      exercises: [
        { id: '0025', name: 'Barbell Bench Press', note: 'اورلود مکانیکی توده کلی سینه' },
        { id: '0314', name: 'Incline Dumbbell Bench Press', note: 'تمرکز بر بخش بالایی سینه (Clavicular Head)' },
        { id: '0251', name: 'Chest Dip', note: 'کشش عمیق بخش تحتانی سینه' },
        { id: '0662', name: 'Push-up', note: 'پمپ نهایی و فعال‌سازی سراکوس قدامی' }
      ],
      metrics: [
        { label: 'عضله هدف', value: 'سینه (Pectoralis)' },
        { label: 'دامنه تکرار', value: '۸ تا ۱۲ تکرار' }
      ],
      suggestions: [
        'جایگزین پرس سینه با دمبل',
        'افزایش رکورد پرس سینه',
        'برنامه تمرین سینه و سرشانه'
      ],
      action: { label: 'مشاهده بانک حرکات', route: '/library' }
    };
  }

  // 4.2 General Workout Readiness Overview (only for broad status queries, not specific exercise requests)
  const isGeneralReadinessQuery = [
    'وضعیت تمرین امروز', 'آمادگی تمرین امروز', 'اصول کلی تمرین', 'نکات تمرین امروز',
    'وضعیت تمرین من', 'آمادگی بدنی امروز', 'خلاصه تمرین امروز'
  ].some(w => query.includes(w));

  if (isGeneralReadinessQuery) {
    return {
      reply: `• **آمادگی تمرین:** ${battery !== null ? `${battery}٪` : 'در دسترس نیست'}.\n` +
        `• **استراحت بین ست:** حرکات چندمفصلی ۲ تا ۳ دقیقه، حرکات تک‌مفصلی ۹۰ ثانیه.\n` +
        `• **توصیه اجرایی:** روی کنترل فاز منفی (Eccentric) تمرکز کنید و در صورت اشغال دستگاه از Smart Swap کمک بگیرید.`,
      metrics: [
        ...(battery !== null ? [{ label: 'آمادگی تمرین', value: `${battery}٪`, status: 'optimal' }] : []),
        { label: 'شدت پیشنهادی', value: 'RPE 8', status: 'optimal' }
      ],
      suggestions: [
        'حرکات جایگزین تمرین امروز',
        'تنظیم ست و تکرار',
        'مکمل‌های پس از تمرین'
      ],
      action: { label: 'مشاهده برنامه تمرین', route: '/plan' }
    };
  }
  return null;
}
