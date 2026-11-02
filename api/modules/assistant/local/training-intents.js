/* Local intents — The questions about the training itself — a machine that is busy, the session that just
 * ended, how to progress a lift, the warm-up, why a programme is built the way it is, and how a
 * week is split.
 *
 * Every block answers only when the question names it, and the first block that matches owns the
 * turn: this file is tried in the order the engine lists its families, so a block stays exactly
 * where it was found by the keyword scan that put it here.
 */
export function trainingIntents(query, { battery, sleepHours, sleepDebt, caffeineMg, hr, hrv }, context) {
  // 1. Exercise Substitution / Smart Swap
  if (query.includes('تعویض') || query.includes('جایگزین') || query.includes('اشغال') || query.includes('دستگاه') || query.includes('swap')) {
    return {
      reply: `• **جایگزین پرس سینه:** دمبل بالاسینه (دامنه امن شانه) یا دیپ مایل به جلو.\n` +
        `• **جایگزین اسکوات:** هاک‌اسکوات یا پرس‌پا (تنش چهارسر بدون فشار محوری مهره‌ها).\n` +
        `• **جایگزین لت:** بارفیکس مچ‌برعکس یا زیربغل دمبل تک‌خم (انقباض قله‌ای لت).\n\n` +
        `برای مشاهده ویدیو، نحوه اجرا و عضلات درگیر، کارت هر حرکت را در زیر لمس کنید:`,
      exercises: [
        { id: '0314', name: 'Incline Dumbbell Bench Press', note: 'جایگزین پرس سینه (کاهش استرس مفصل شانه)' },
        { id: '0444', name: 'Hack Squat', note: 'جایگزین اسکوات (ایزوله چهارسر بدون بار محوری ستون فقرات)' },
        { id: '0652', name: 'Pull-up', note: 'جایگزین لت (انقباض قله‌ای عضلات پشتی)' }
      ],
      metrics: [
        { label: 'الگوی حرکتی', value: 'تطبیق بیومکانیک' },
        { label: 'کاهش ریسک مفصل', value: 'بهینه‌سازی' }
      ],
      suggestions: [
        'جایگزین ددلیفت با دمبل',
        'حرکات بخش بالایی سینه',
        'بانک حرکات باشگاه'
      ],
      action: { label: 'بانک حرکات و عضلات', route: '/library' }
    };
  }

  // 1.2 Post-Workout Review & Session Breakdown
  if (query.includes('تحلیل تمرین') || query.includes('بررسی تمرین') || query.includes('جلسه امروز چطور') || query.includes('review')) {
    const rw = context.recentWorkouts?.[0];
    const topEx = (rw?.topExercises || []).slice(0, 3).map(e => `${e.name} (${e.sets} ست${e.bestWeight ? ` با ${e.bestWeight}kg` : ''})`).join('، ');
    return {
      reply: `• **حجم و تناژ:** جلسه «${rw?.name || 'تمرین بدنسازی'}» در تاریخ ${rw?.date || 'اخیر'} با موفقیت تکمیل شد.\n` +
        `• **سنگین‌ترین ست‌ها:** ${topEx || 'ست‌های کاری با اضافه بار مطلوب ثبت شدند.'}\n` +
        `• **توصیه ریکاوری:** مصرف ۳۰g پروتئین تا ۹۰ دقیقه پس از تمرین، حداقل ۷ ساعت خواب و هیدراتاسیون کامل.`,
      exercises: (rw?.topExercises || []).slice(0, 3).map(e => ({
        id: e.id || '0025',
        name: e.name || 'حرکت تمرینی',
        note: `${e.sets || 3} ست کاری ثبت‌شده`
      })),
      metrics: [
        { label: 'جلسه تمرین', value: rw?.name || 'تمرین بدنسازی' },
        { label: 'کیفیت بار کاری', value: 'بهینه' }
      ],
      suggestions: [
        'نیاز به دیسلود دارم؟',
        'پروتئین و مکمل امروز',
        'برنامه جلسه بعد'
      ],
      action: { label: 'مشاهده تاریخچه و سوابق تمرینات', route: '/history' }
    };
  }

  // 2. Progressive Overload & Weight Progression
  if (query.includes('اورلود') || query.includes('وزنه') || query.includes('اضافه‌بار') || query.includes('استپ') || query.includes('rir') || query.includes('rpe')) {
    return {
      reply: `• **قاعده پیشرفت دوگانه:** ابتدا در تمام ست‌ها به سقف تکرار برسید، سپس وزنه را ۲.۵٪ افزایش دهید.\n` +
        `• **مدیریت RIR:** حرکات چندمفصلی روی RIR 1-2 و حرکات ایزولیشن ست آخر RIR 0.\n` +
        `• **شاخص دیسلود:** در صورت افت رکورد در ۲ جلسه پیاپی، ۱ هفته حجم تمرین را ۴۰٪ کاهش دهید.\n\n` +
        `حرکات شاخص اجرای اضافه‌بار (لمس کارت برای مشاهده جزئیات):`,
      exercises: [
        { id: '0025', name: 'Barbell Bench Press', note: 'پیشرفت دوگانه در الگوی فشاری سینه' },
        { id: '0043', name: 'Barbell Full Squat', note: 'تثبیت تکنیک قبل از افزایش وزنه' },
        { id: '0032', name: 'Barbell Deadlift', note: 'مدیریت خستگی سیستم عصبی مرکزی' }
      ],
      metrics: [
        ...(battery !== null ? [{ label: 'آمادگی عصبی', value: `${battery}٪` }] : []),
        { label: 'شدت پیشنهادی', value: 'RPE 8 / RIR 1-2' },
        { label: 'افزایش بار', value: '+۲.۵٪' }
      ],
      suggestions: [
        'زمان نیاز به دیسلود',
        'افزایش رکورد پرس سینه',
        'نمودار پیشرفت وزنه‌ها'
      ],
      action: { label: 'مشاهده آمار و نمودار رکوردها', route: '/stats' }
    };
  }

  // 3. Warm-up & Muscle Activation
  if (query.includes('گرم') || query.includes('warm') || query.includes('موبیلیتی') || query.includes('آماده‌سازی')) {
    return {
      reply: `• **موبیلیتی پویا (۳ دقیقه):** چرخش شانه در صفحه اسکپولار، Cat-Cow و لانج پویا برای مچ پا.\n` +
        `• **ست‌های رمپ‌آپ:** میله خالی (۱۰ تکرار) ➔ ۵۰٪ وزنه کاری (۵ تکرار) ➔ ۸۰٪ (۲ تکرار سرعتی بدون خستگی).\n` +
        `• **بازیابی فسفاژن:** ۲ دقیقه استراحت کامل قبل از شروع اولین ست کاری سنگین.\n\n` +
        `حرکات پیشنهادی برای فعال‌سازی پیش از تمرین:`,
      exercises: [
        { id: '0662', name: 'Push-up', note: 'فعال‌سازی کمربند شانه‌ای و روتاتور کاف' },
        { id: '0043', name: 'Barbell Full Squat', note: 'آماده‌سازی مچ پا و مفصل لگن' },
        { id: '0314', name: 'Incline Dumbbell Bench Press', note: 'ست رمپ‌آپ با دمبل سبک بدون لاکتیک' }
      ],
      metrics: [
        { label: 'مدت گرم‌کردن', value: '۵ تا ۷ دقیقه' },
        { label: 'ست‌های رمپ‌آپ', value: '۳ ست سبک' }
      ],
      suggestions: [
        'کشش پویا یا ایستا؟',
        'برنامه تمرینی امروز',
        'شروع ثبت تمرین'
      ],
      action: { label: 'ورود به محیط اجرای تمرین', route: '/workout' }
    };
  }

  // 4. Follow-up textual explanation for program or workout logic
  const isExplanation = ['توضیح', 'متنی', 'چرا', 'بیشتر بگو', 'منظورت', 'علت', 'تحلیل', 'دلیل'].some(w => query.includes(w));
  if (isExplanation && (query.includes('برنامه') || query.includes('اسپلیت') || query.includes('تمرین') || query.includes('حرکت'))) {
    return {
      reply: `• **منطق طراحی برنامه:** ساختار تمرین بر پایه قرارگیری حرکات چندمفصلی اصلی (Compound) در ابتدای جلسه با حداکثر توان عصبی، و سپس حرکات ایزولاسیون با کشش عمیق و تمرکز بر فاز منفی (Eccentric) تنظیم شده است.\n` +
        `• **حجم موثر هفتگی:** برای هر عضله ۱۰ تا ۱۵ ست سخت در هفته در نظر گرفته شده تا ضمن حداکثر تحریک مسیر mTOR، سیستم عصبی مرکزی (CNS) دچار بیش‌تمرینی نشود.\n` +
        `• **قاعده اضافه‌بار:** از پیشرفت دوگانه (Double Progression) استفاده کنید؛ یعنی ابتدا به سقف دامنه تکرار برسید، سپس وزنه را ۲.۵٪ تا ۵٪ بالا ببرید.`,
      metrics: [
        { label: 'رویکرد تمرین', value: 'هایپرتروفی علمی' },
        { label: 'مدیریت خستگی', value: 'بهینه برای CNS' }
      ],
      suggestions: [
        'زمان‌بندی دیسلود این برنامه',
        'ست‌های رمپ‌آپ و گرم‌کردن',
        'تغذیه متناسب با این برنامه'
      ],
      action: { label: 'مشاهده برنامه در صفحه پلن', route: '/plan' }
    };
  }

  // 4. Workout Splits & Program Design (Overview Cards)
  if (query.includes('اسپلیت') || query.includes('تقسیم') || query.includes('split') || query.includes('برنامه') || query.includes('ppl') || query.includes('فول بادی')) {
    return {
      reply: `• **اسپلیت PPL (هل/کشش/پا):** مناسب ۳ تا ۶ روز تمرین با ریکاوری عالی شانه و تفکیک الگوهای حرکتی.\n` +
        `• **بالاتنه/پایین‌تنه:** بهترین گزینه برای ۴ روز در هفته (تحریک هر عضله ۲ بار در هفته برای سنتز پروتئین).\n` +
        `• **حجم بهینه:** ۱۰ تا ۲۰ ست موثر هفتگی برای هر گروه عضلانی اصلی.\n\n` +
        `حرکات شاخص این اسپلیت‌ها (برای مشاهده ویدیو، نحوه اجرا و عضلات درگیر، روی کارت هر حرکت ضربه بزنید):`,
      exercises: [
        { id: '0025', name: 'Barbell Bench Press', note: 'شاخص روز هل (Push): سینه، سرشانه و پشت‌بازو' },
        { id: '0652', name: 'Pull-up', note: 'شاخص روز کشش (Pull): زیربغل، فیله و جلوبازو' },
        { id: '0043', name: 'Barbell Full Squat', note: 'شاخص روز پا (Legs): چهارسر ران، همسترینگ و باسن' },
        { id: '0314', name: 'Incline Dumbbell Bench Press', note: 'شاخص روز بالاتنه (Upper): زاویه بهینه بالاسینه' }
      ],
      metrics: [
        { label: 'تعداد روز', value: '۳ تا ۵ روز' },
        { label: 'حجم عضله', value: '۱۰-۲۰ ست/هفته' },
        { label: 'فرکانس', value: '۲ بار در هفته' }
      ],
      suggestions: [
        'اسپلیت PPL یا بالا/پایین؟',
        'حجم هفتگی هر عضله',
        'ساخت برنامه در پلن'
      ],
      action: { label: 'مشاهده و ساخت برنامه هفتگی', route: '/plan' }
    };
  }
  return null;
}
