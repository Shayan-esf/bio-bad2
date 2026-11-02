/* Local intents — Water, protein, creatine and calories — what goes in.
 *
 * Every block answers only when the question names it, and the first block that matches owns the
 * turn: this file is tried in the order the engine lists its families, so a block stays exactly
 * where it was found by the keyword scan that put it here.
 */
export function nutritionIntents(query, { battery, sleepHours, sleepDebt, caffeineMg, hr, hrv }, context) {
  // 5. Hydration & Water
  if (query.includes('آب') || query.includes('هیدراتاسیون') || query.includes('hydration') || query.includes('الکترولیت') || query.includes('تشنگی')) {
    return {
      reply: `• **هدف هیدراتاسیون:** ۳۰ تا ۳۵ میلی‌لیتر به ازای هر کیلوگرم وزن بدن.\n` +
        `• **حین تمرین:** ۵۰۰ تا ۷۵۰ میلی‌لیتر آب جرعه‌جرعه در طول جلسه برای حفظ توان انقباضی عضلات.`,
      metrics: [
        { label: 'هدف روزانه', value: '۲.۸ لیتر', status: 'optimal' }
      ],
      suggestions: [
        'زمان‌بندی آب در تمرین',
        'الکترولیت و نمک در آب',
        'بررسی وضعیت کافئین'
      ],
      action: { label: 'مشاهده هیدراتاسیون', route: '/hydration' }
    };
  }

  // 6. Nutrition & Calories
  if (query.includes('کازئین') || query.includes('وی') || (query.includes('پروتئین') && (query.includes('فرق') || query.includes('تفاوت') || query.includes('whey') || query.includes('casein')))) {
    return {
      reply: `• **پروتئین وی (Whey):** پروتئین زودجذب (هضم ۱ تا ۲ ساعت)، سرشار از آمینواسید شاخه‌دار لوسین (محرک اصلی مسیر mTOR برای هایپرتروفی). بهترین زمان مصرف: بلافاصله پس از تمرین برای آغاز فوری سنتز پروتئین عضلانی (MPS).\n` +
        `• **پروتئین کازئین (Casein):** پروتئین دیرجذب (هضم ۶ تا ۸ ساعت)، تشکیل ژل در معده و رهایش پیوسته آمینواسیدها در خون. بهترین زمان مصرف: قبل از خواب شبانه یا دوره‌های ناشتایی طولانی برای مهار کاتابولیسم.\n` +
        `• **جمع‌بندی کاربردی:** هر دو از شیر مشتق می‌شوند (۸۰٪ کازئین، ۲۰٪ وی). ترکیب بهینه: وی بعد از تمرین + کازئین قبل از خواب.`,
      metrics: [
        { label: 'جذب پروتئین وی', value: '۱-۲ ساعت' },
        { label: 'جذب کازئین', value: '۶-۸ ساعت' },
        { label: 'سنتز پروتئین', value: 'حداکثر' }
      ],
      suggestions: [
        'دوز بهینه پروتئین بعد تمرین',
        'منابع غذایی طبیعی کازئین',
        'زمان مصرف کراتین با وی'
      ],
      action: { label: 'مشاهده تغذیه و کالری', route: '/nutrition' }
    };
  }

  if (query.includes('کراتین') || query.includes('creatine')) {
    return {
      reply: `• **دوز مصرف:** ۳ تا ۵ گرم روزانه به طور مداوم؛ دوره بارگیری الزامی نیست (مصرف روزانه ۵g پس از ۳ تا ۴ هفته مخازن فسفوکراتین عضلات را کاملاً پر می‌کند).\n` +
        `• **زمان مصرف:** پس از تمرین به همراه کربوهیدرات یا پروتئین برای جذب بهتر بر اثر ترشح انسولین.\n` +
        `• **هیدراتاسیون:** حتماً روزانه حداقل ۳ تا ۳.۵ لیتر آب بنوشید، زیرا کراتین آب را درون سلول‌های عضلانی حبس می‌کند.`,
      metrics: [
        { label: 'دوز روزانه', value: '۵ گرم' },
        { label: 'زمان بهینه', value: 'بعد از تمرین' }
      ],
      suggestions: [
        'کراتین مونوهیدرات یا ترکیبی؟',
        'کراتین باعث ریزش مو می‌شود؟',
        'بررسی آب مصرفی امروز'
      ],
      action: { label: 'بررسی وضعیت آب', route: '/hydration' }
    };
  }

  if (query.includes('کالری') || query.includes('تغذیه') || query.includes('غذا') || query.includes('پروتئین') || query.includes('nutrition') || query.includes('رژیم')) {
    return {
      reply: `• **پروتئین روزانه:** ۱.۸ تا ۲.۲ گرم به ازای هر کیلوگرم وزن بدن (۳ تا ۴ وعده با حداقل ۳۰ گرم پروتئین).\n` +
        `• **تغذیه تمرینی:** کربوهیدرات پیچیده ۲ ساعت قبل تمرین و پروتئین زودجذب تا ۶۰ دقیقه پس از تمرین.`,
      metrics: [
        { label: 'پروتئین هدف', value: '۱.۸ g/kg', status: 'optimal' }
      ],
      suggestions: [
        'منابع پروتئین بعد تمرین',
        'زمان مصرف کراتین',
        'شمارنده کالری روزانه'
      ],
      action: { label: 'ثبت تغذیه در کالری‌شمار', route: '/nutrition' }
    };
  }
  return null;
}
