/* Local intents — Last night and how it is showing today — sleep, the drained-and-burned-out athlete, the
 * one who needs priming before a heavy set, the readiness number itself, and caffeine.
 *
 * Every block answers only when the question names it, and the first block that matches owns the
 * turn: this file is tried in the order the engine lists its families, so a block stays exactly
 * where it was found by the keyword scan that put it here.
 */
export function recoveryIntents(query, { battery, sleepHours, sleepDebt, caffeineMg, hr, hrv }, context) {
  // 5. Sleep & Recovery Analysis
  if (query.includes('خواب') || query.includes('sleep') || query.includes('دیشب') || query.includes('استراحت')) {
    if (sleepHours === null) {
      return {
        reply: `• **وضعیت خواب:** هنوز داده‌ای برای خواب دیشب ثبت نکرده‌اید.\n` +
          `• **توصیه علمی:** ثبت منظم خواب به محاسبه دقیق باتری ریکاوری و بهینه‌سازی بار تمرینی کمک می‌کند.`,
        metrics: [
          { label: 'مدت خواب', value: 'ثبت نشده' }
        ],
        suggestions: [
          'ثبت خواب در صفحه خواب',
          'بهترین ساعت خواب برای هایپرتروفی',
          'برنامه تمرینی امروز'
        ],
        action: { label: 'ورود به صفحه خواب', route: '/sleep' }
      };
    }
    return {
      reply: `• **خواب دیشب:** ${sleepHours} ساعت (${sleepDebt && sleepDebt > 30 ? `حدود ${sleepDebt} دقیقه کسری` : 'مطلوب'}).\n` +
        `• **راهکار امشب:** قطع کافئین ۸ ساعت قبل خواب، تاریکی کامل و ۲۰ دقیقه خواب زودتر برای جبران بدهی خواب.`,
      metrics: [
        { label: 'مدت خواب', value: `${sleepHours}h`, status: sleepHours >= 7 ? 'optimal' : 'warning' },
        ...(sleepDebt ? [{ label: 'کسری خواب', value: `${sleepDebt}m`, status: sleepDebt > 40 ? 'warning' : 'optimal' }] : [])
      ],
      suggestions: [
        'جبران کسری خواب',
        'زمان قطع قهوه امروز',
        'تمرین سنگین با خواب کم؟'
      ],
      action: { label: 'مشاهده جزئیات خواب', route: '/sleep' }
    };
  }

  // 2. Fatigue, Low Motivation, Burnout & Deload Guidance
  const isFatigueQuery = [
    'خستم', 'خسته', 'حوصله ندارم', 'بی‌حوصله', 'بی‌حال', 'کسل',
    'رمق', 'انرژی ندارم', 'بی‌انرژی', 'توان ندارم', 'حال تمرین ندارم',
    'خستگی مفرط', 'افت توان', 'خواب‌آلوده', 'کوفتگی', 'انگیزه ندارم'
  ].some(w => query.includes(w));

  if (isFatigueQuery) {
    return {
      reply: `• **ریشه‌یابی فیزیولوژیک:** بی‌حوصلگی و خستگی پیش از تمرین معمولاً ناشی از اشباع سیستم عصبی مرکزی (CNS) یا بار ریکاوری دیشب است، نه ضعف اراده.\n` +
        `• **قانون طلایی ۱۰ دقیقه:** فقط برای ۱۰ دقیقه گرم‌کردن و موبیلیتی سبک وارد باشگاه شوید. اگر پس از ۱۰ دقیقه جریان خون و دوپامین بالا رفت ادامه دهید؛ اگر نه، بدون احساس گناه جلسه را متوقف کنید.\n` +
        `• **پروتکل دیسلود سبک امروز:** در صورت ادامه، وزنه‌ها را ۳۰٪ سبک‌تر کنید، تکرارها را روی RPE 5-6 (۳ تا ۴ تکرار ذخیره تا ناتوانی) نگه دارید و حجم کل را نصف کنید.`,
      exercises: [
        { id: '0662', name: 'Push-up', note: 'فعال‌سازی سیستم عصبی بدون وزنه محوری ستون فقرات' },
        { id: '4442', name: 'Assisted Bulgarian Split Squat', note: 'تحریک جریان خون پاها و مفاصل بدون فشار دیسک' }
      ],
      metrics: [
        { label: 'وضعیت سیستم عصبی', value: 'نیاز به ریکاوری', status: 'warning' },
        { label: 'شدت پیشنهادی', value: 'RPE 5-6 (Deload)', status: 'optimal' },
        { label: 'استراتژی اجرایی', value: 'قانون ۱۰ دقیقه', status: 'optimal' }
      ],
      suggestions: [
        'پروتکل دیسلود سبک امروز',
        'موبیلیتی و کشش ریکاوری',
        'بررسی وضعیت خواب دیشب'
      ],
      action: { label: 'مشاهده شاخص‌های ریکاوری', route: '/readiness' }
    };
  }

  // 2.1 Pre-Workout Priming, Mental Arousal & Energizing
  const isPrimingQuery = [
    'سرحال', 'شارژ بشم', 'آماده بشم', 'آماده و سرحال', 'بیدار بشم',
    'انرژی بگیرم', 'انرژی پیدا کنم', 'خواب‌آلودگی قبل تمرین',
    'حس تمرین بیاد', 'آماده‌سازی ذهنی', 'چجوری آماده بشم', 'چطور آماده بشم'
  ].some(w => query.includes(w));

  if (isPrimingQuery) {
    return {
      reply: `• **فعال‌سازی سمپاتیک (پروتکل PAP):** ۳ دقیقه موبیلیتی پویا + ۲ ست پرش جفت یا پروانه سرعتی (Post-Activation Potentiation) برای بیدارباش سیستم عصبی و فراخوانی تارهای تند‌انقباض.\n` +
        `• **سوخت سریع و الکترولیت:** یک لیوان آب خنک (۴۰۰ml) به همراه ۲۰ تا ۳۰ گرم کربوهیدرات ساده (یک موز یا دو عدد خرما) و مقدار اندکی نمک دریا جهت افزایش آنی حجم پلاسمای خون و پمپ عضله.\n` +
        `• **تحریک دوپامین کورتکس:** گوش دادن به موسیقی پرانرژی (۱۲۰-۱۴۰ BPM)، و در صورت نیاز ۱۰۰-۱۵۰ میلی‌گرم کافئین ۳۰ تا ۴۵ دقیقه پیش از شروع.`,
      exercises: [
        { id: '0662', name: 'Push-up', note: 'فعال‌سازی انفجاری کمربند شانه‌ای پیش از وزنه' },
        { id: '0314', name: 'Incline Dumbbell Bench Press', note: 'ست رمپ‌آپ با ۴۰٪ وزنه کاری بدون اسید لاکتیک' }
      ],
      metrics: [
        { label: 'فعال‌سازی سمپاتیک', value: 'PAP & موبیلیتی پویا', status: 'optimal' },
        { label: 'هیدراتاسیون و سدیم', value: '۴۰۰ml + الکترولیت', status: 'optimal' },
        { label: 'پنجره کافئین', value: '۳۰ دقیقه پیش از تمرین', status: 'optimal' }
      ],
      suggestions: [
        'روتین ۵ دقیقه‌ای گرم‌کردن PAP',
        'کربوهیدرات سریع‌جذب قبل تمرین',
        'تنظیم کافئین پیش‌تمرین'
      ],
      action: { label: 'ورود به محیط اجرای تمرین', route: '/workout' }
    };
  }

  // 2.2 Readiness & CNS Battery
  if (query.includes('باتری') || query.includes('readiness') || (query.includes('آمادگی') && !query.includes('آماده')) || query.includes('نمره آمادگی')) {
    if (battery === null) {
      return {
        reply: `• **باتری آمادگی:** هنوز شاخص آمادگی امروز محاسبه نشده است.\n` +
          `• **توصیه اجرایی:** با ثبت خواب دیشب یا ضربان استراحت در تب امروز، باتری ریکاوری فعال می‌شود.`,
        metrics: [
          { label: 'باتری آمادگی', value: 'محاسبه نشده' }
        ],
        suggestions: [
          'ثبت خواب دیشب',
          'تمرین امروز با حس خستگی',
          'بانک حرکات تمرین'
        ],
        action: { label: 'مشاهده باتری آمادگی و ریکاوری', route: '/readiness' }
      };
    }
    const isHigh = battery >= 75;
    return {
      reply: `• **باتری آمادگی امروز:** ${battery}٪ (${isHigh ? 'بالا و آماده اضافه بار' : 'متوسط، نیاز به مدیریت خستگی'}).\n` +
        `• **استراتژی:** ${isHigh ? 'حرکات اصلی را با شدت RPE 8 و بار کامل اجرا کنید.' : 'تمرین را با وزنه سبک‌تر یا تکرار بالاتر و ۲ دقیقه استراحت پیش ببرید.'}`,
      metrics: [
        { label: 'باتری آمادگی', value: `${battery}٪`, status: isHigh ? 'optimal' : 'warning' },
        ...(hrv ? [{ label: 'شاخص HRV', value: `${hrv} ms`, status: 'optimal' }] : [])
      ],
      suggestions: [
        'برنامه متناسب با باتری امروز',
        'ستون‌های ریکاوری بدن',
        'تغذیه قبل تمرین امروز'
      ],
      action: { label: 'مشاهده باتری آمادگی و ریکاوری', route: '/readiness' }
    };
  }

  // 3. Caffeine & Alertness
  if (query.includes('کافئین') || query.includes('caffeine') || query.includes('قهوه') || query.includes('چای') || query.includes('انرژی‌زا')) {
    if (!caffeineMg) {
      return {
        reply: `• **کافئین امروز:** هیچ مصرفی ثبت نشده است.\n` +
          `• **زمان‌بندی مصرف:** بهترین زمان مصرف قهوه برای تقویت تمرین، ۳۰ تا ۴۵ دقیقه قبل از شروع جلسه است.`,
        metrics: [
          { label: 'کافئین فعال', value: '۰ mg' }
        ],
        suggestions: [
          'ثبت فنجان قهوه جدید',
          'دوز موثر کافئین در بدنسازی',
          'تاثیر کافئین بر خواب'
        ],
        action: { label: 'مشاهده وضعیت کافئین', route: '/caffeine' }
      };
    }
    return {
      reply: `• **کافئین فعال:** حدود ${caffeineMg} میلی‌گرم.\n` +
        `• **مرز مصرف:** آخرین فنجان را حداکثر تا ساعت ۱۶:۳۰ میل کنید تا چرخه خواب عمیق امشب حفظ شود.\n` +
        `• **آب مصرفی:** به ازای هر فنجان قهوه، یک لیوان آب برای حفظ هیدراتاسیون بنوشید.`,
      metrics: [
        { label: 'کافئین فعال', value: `${caffeineMg} mg`, status: caffeineMg > 300 ? 'warning' : 'optimal' },
        { label: 'ساعت قطع مصرف', value: '۱۶:۳۰', status: 'optimal' }
      ],
      suggestions: [
        'ثبت مصرف قهوه جدید',
        'کافئین قبل تمرین چقدر؟',
        'جایگزین قهوه بعدازظهر'
      ],
      action: { label: 'مشاهده وضعیت کافئین', route: '/caffeine' }
    };
  }
  return null;
}
