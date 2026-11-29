/* AI Assistant Prompt Bank & Categories
 * Focused on Workout Routines, Exercise Movements, and Athletic Programming.
 * Engineered for structured, concise, and high-yield responses.
 */

export const AI_SHORTCUTS = [
  {
    id: 'next_training_day',
    label: 'جلسهٔ بعدی من',
    desc: 'تاریخ و حرکات جلسهٔ بعد طبق تقویم',
    prompt: 'جلسهٔ بعدی تمرینم بعد از امروز چه روزی است؟',
    icon: 'dumbbell',
    badge: 'تقویم تمرین',
  },
  {
    id: 'planned_exercise_history',
    label: 'دفعهٔ قبل چقدر زدم؟',
    desc: 'آخرین ست‌های ثبت‌شده برای حرکات امروز',
    prompt: 'آخرین ست‌های ثبت‌شده برای حرکات تمرین امروز را نشان بده.',
    icon: 'chartLine',
    badge: 'سابقهٔ تمرین',
  },
  {
    id: 'exercise_swap',
    label: 'حرکت جایگزین',
    desc: 'بر اساس حرکت فعلی یا حرکات برنامهٔ امروز',
    prompt: 'دستگاه پره؛ تعویض فوری',
    icon: 'swap',
    tone: 'cyan',
    gradient: 'from-cyan-500 to-blue-600',
    bg: 'bg-cyan-50 dark:bg-cyan-950/60',
    text: 'text-cyan-600 dark:text-cyan-400',
    border: 'border-cyan-200/80 dark:border-cyan-900/60'
  },
  {
    id: 'calorie_report',
    label: 'کالری ورودی و خروجی',
    desc: 'غذاهای ثبت‌شده و مصرف انرژی امروز',
    prompt: 'گزارش کالری ورودی و خروجی امروز',
    icon: 'flame',
  },
  {
    id: 'current_program_analysis',
    label: 'تحلیل و بهبود برنامهٔ فعلی',
    desc: 'حجم تمرین و پیشنهاد بر اساس برنامه و سوابق',
    prompt: 'برنامهٔ تمرینی فعلی‌ام را بر اساس داده‌های ثبت‌شده تحلیل کن؛ نقاط قوت، مهم‌ترین عدم‌تعادل و یک پیشنهاد عملی برای بهبودش را بگو.',
    icon: 'chartLine',
  },
  {
    id: 'workout_plan',
    label: 'برنامه تمرینی امروز',
    desc: 'جلسه‌ها و حرکات ثبت‌شده در تقویم',
    prompt: 'برنامه تمرینی امروز',
    icon: 'dumbbell',
    tone: 'blue',
    badge: 'برنامه روز',
    gradient: 'from-blue-500 to-indigo-600',
    bg: 'bg-blue-50 dark:bg-blue-950/60',
    text: 'text-blue-600 dark:text-blue-400',
    border: 'border-blue-200/80 dark:border-blue-900/60'
  },
  {
    id: 'progressive_overload',
    label: 'تخمین 1RM از سوابق',
    desc: 'بر اساس وزنه و تکرار ثبت‌شده',
    prompt: 'محاسبه وزنه و 1RM',
    icon: 'chartLine',
    tone: 'emerald',
    badge: 'تارگت وزنه',
    gradient: 'from-emerald-500 to-teal-600',
    bg: 'bg-emerald-50 dark:bg-emerald-950/60',
    text: 'text-emerald-600 dark:text-emerald-400',
    border: 'border-emerald-200/80 dark:border-emerald-900/60'
  },
  {
    id: 'intensity_techniques',
    label: 'دراپ‌ست و پمپ نهایی',
    desc: 'تخلیه عضله و ست ناتوانی',
    prompt: 'برای حرکت فعلی‌ام، اگر در برنامه ثبت شده، روش اجرای تکنیک شدت همان حرکت را توضیح بده. اگر حرکت یا تکنیک ثبت نشده، یک سؤال کوتاه بپرس.',
    icon: 'bolt',
    tone: 'rose',
    badge: 'ست ناتوانی',
    gradient: 'from-rose-500 to-pink-600',
    bg: 'bg-rose-50 dark:bg-rose-950/60',
    text: 'text-rose-600 dark:text-rose-400',
    border: 'border-rose-200/80 dark:border-rose-900/60'
  },
  {
    id: 'warmup_prep',
    label: 'گرم‌کردن و رمپ‌آپ',
    desc: 'آماده‌سازی مفاصل و ضد آسیب',
    prompt: 'برای اولین حرکت جلسهٔ برنامه‌ریزی‌شده از روی وزنه و ست‌های ثبت‌شده گرم‌کردن پیشنهاد بده. اگر آن حرکت یا وزنه مشخص نیست، یک سؤال کوتاه بپرس.',
    icon: 'flame',
    tone: 'amber',
    badge: 'ضد آسیب',
    gradient: 'from-amber-500 to-orange-600',
    bg: 'bg-amber-50 dark:bg-amber-950/60',
    text: 'text-amber-600 dark:text-amber-400',
    border: 'border-amber-200/80 dark:border-amber-900/60'
  },
  {
    id: 'post_nutrition',
    label: 'پروتئین و وعده بعد تمرین',
    desc: 'پیشنهاد غذایی متناسب با هدف',
    prompt: 'برای وعدهٔ بعد تمرین یک پیشنهاد غذایی بده. اگر برای شخصی‌سازی به وزن ثبت‌شده یا هدفم نیاز داری و در دسترس نیست، یک سؤال کوتاه بپرس.',
    icon: 'sparkles',
    tone: 'purple',
    badge: 'آنابولیک',
    gradient: 'from-purple-500 to-indigo-600',
    bg: 'bg-purple-50 dark:bg-purple-950/60',
    text: 'text-purple-600 dark:text-purple-400',
    border: 'border-purple-200/80 dark:border-purple-900/60'
  },
  {
    id: 'joint_safety',
    label: 'درد مفصل و اصلاح زاویه',
    desc: 'مهار فشار شانه، کمر و زانو',
    prompt: 'حین تمرین احساس درد دارم. ابتدا بپرس کدام حرکت و کدام مفصل درگیر است و علت را حدس نزن.',
    icon: 'shield',
    tone: 'teal',
    badge: 'اصلاح زاویه',
    gradient: 'from-teal-500 to-emerald-600',
    bg: 'bg-teal-50 dark:bg-teal-950/60',
    text: 'text-teal-600 dark:text-teal-400',
    border: 'border-teal-200/80 dark:border-teal-900/60'
  },
  {
    id: 'workout_review',
    label: 'تحلیل تمرین امروز',
    desc: 'جلسه‌ها و ست‌های کاری تکمیل‌شده',
    prompt: 'تحلیل تمرین امروز',
    icon: 'chartLine',
    tone: 'violet',
    badge: 'آنالیز رکورد',
    gradient: 'from-violet-500 to-purple-600',
    bg: 'bg-violet-50 dark:bg-violet-950/60',
    text: 'text-violet-600 dark:text-violet-400',
    border: 'border-violet-200/80 dark:border-violet-900/60'
  }
];

export const PROMPT_SPECIALISTS = [
  {
    id: 'program_design',
    title: 'طراحی برنامه و تقسیم اسپلیت',
    subtitle: 'ساختار روزها، حجم ست‌های هفتگی و ریکاوری',
    icon: 'dumbbell',
    accentColor: '#3b82f6',
    gradient: 'from-blue-600 to-indigo-600',
    bg: 'bg-blue-50 dark:bg-blue-950/60',
    text: 'text-blue-600 dark:text-blue-400',
    prompts: [
      {
        id: 'p_prg_1',
        title: 'بهترین تقسیم عضلات برای ۴ روز تمرین در هفته چیست؟',
        question: 'برای ۴ روز تمرین در هفته، بهترین تقسیم‌بندی عضلانی (Upper/Lower یا Torso/Limb) با ذکر روزهای استراحت چیست؟ پاسخ در ۳ بولت عددی بدون مقدمه.'
      },
      {
        id: 'p_prg_2',
        title: 'تعداد ست‌های طلایی برای رشد سرشانه و پشت‌بازو چقدر است؟',
        question: 'برای حداکثر هایپرتروفی، عضلات سرشانه (دلتوئید میانی) و پشت‌بازو دقیقاً به چند ست موثر در هفته (MEV تا MRV) نیاز دارند؟ پاسخ در ۲ بولت فشرده.'
      },
      {
        id: 'p_prg_3',
        title: 'چرا تمرین ۲ بار در هفته برای رشد هر عضله موثرتر است؟',
        question: 'فرکانس تمرین هر عضله: چرا تمرین دادن هر گروه عضلانی ۲ بار در هفته برای سنتز پروتئین عضلانی (MPS) موثرتر از ۱ بار است؟ پاسخ در ۳ نکته کوتاه علمی.'
      },
      {
        id: 'p_prg_4',
        title: 'نشانه‌های قطعی نیاز به تعویض یک حرکت در برنامه چیست؟',
        question: 'نشانه‌های قطعی نیاز به تعویض یک حرکت در برنامه تمرینی (خستگی مفصلی، افت پیشرفت، عدم احساس انقباض) را در ۳ بولت فشرده بنویس.'
      }
    ]
  },
  {
    id: 'biomechanics',
    title: 'بیومکانیک و اجرای صحیح حرکات',
    subtitle: 'تکنیک لیفت‌ها، زاویه مفاصل و پیشگیری از آسیب',
    icon: 'figureStrength',
    accentColor: '#06b6d4',
    gradient: 'from-cyan-500 to-blue-600',
    bg: 'bg-cyan-50 dark:bg-cyan-950/60',
    text: 'text-cyan-600 dark:text-cyan-400',
    prompts: [
      {
        id: 'p_bio_1',
        title: 'تکنیک قفل لگن و مهار لرزش زانو در اسکوات سنگین',
        question: 'در اسکوات با هالتر، تکنیک دقیق ایجاد گشتاور در لگن (Rooting)، جلوگیری از ولگوس زانو و حفظ ستون فقرات خنثی را در ۳ بولت خلاصه بگو.'
      },
      {
        id: 'p_bio_2',
        title: '۳ زاویه طلایی برای ساخت بخش بالایی سینه چیست؟',
        question: '۳ حرکت برتر با بالاترین بازده بیومکانیکی برای بخش بالایی سینه (Clavicular Head) با زاویه بهینه نیمکت چیست؟ حرکات را در [EXERCISES] درج کن.'
      },
      {
        id: 'p_bio_3',
        title: 'جایگزین ایمن پرس سرشانه در صورت احساس درد در مفصل شانه',
        question: 'در صورت احساس درد یا گیرافتادگی در شانه هنگام پرس سرشانه هالتر، بهترین جایگزین در صفحه اسکپولار (Scaption) چیست؟ حرکت را در [EXERCISES] درج کن.'
      },
      {
        id: 'p_bio_4',
        title: 'لت دست‌باز یا مچ‌برعکس؛ کدام فیبرهای زیربغل را می‌سازد؟',
        question: 'مقایسه بیومکانیک لت دست باز با لت مچ برعکس (Underhand): کدام فیبرهای لت (بالایی یا پایینی) در هر کدام بیشتر درگیرند؟ در ۳ بولت کوتاه.'
      }
    ]
  },
  {
    id: 'overload_intensity',
    title: 'اضافه‌بار، مقیاس RIR و دیسلود',
    subtitle: 'مدیریت خستگی CNS، ست‌های ناتوانی و شکستن استپ وزنه',
    icon: 'chartLine',
    accentColor: '#10b981',
    gradient: 'from-emerald-500 to-teal-600',
    bg: 'bg-emerald-50 dark:bg-emerald-950/60',
    text: 'text-emerald-600 dark:text-emerald-400',
    prompts: [
      {
        id: 'p_ovl_1',
        title: 'چطور تفاوت RIR 1 و ناتوانی واقعی را در ست‌ها بفهمم؟',
        question: 'نحوه اندازه‌گیری دقیق RIR (تکرارهای ذخیره) در ست‌های سنگین: چطور تفاوت RIR 1 و ناتوانی واقعی را تشخیص دهم؟ پاسخ در ۳ بولت اجرایی.'
      },
      {
        id: 'p_ovl_2',
        title: 'پروتکل استاندارد یک هفته دیسلود برای ریکاوری چیست؟',
        question: 'پروتکل استاندارد یک هفته دیسلود (Deload): حجم ست‌ها و وزنه را دقیقاً چند درصد کاهش دهم تا خستگی تخلیه شود؟ در ۲ بولت عددی.'
      },
      {
        id: 'p_ovl_3',
        title: '۳ استراتژی علمی برای شکستن استپ وزنه در پرس و اسکوات',
        question: '۳ استراتژی علمی برای شکستن استپ وزنه (Plateau) در پرس سینه یا اسکوات (تغییر بازه تکرار، مکث، دراپ‌ست) را در ۳ بولت بگو.'
      },
      {
        id: 'p_ovl_4',
        title: 'زمان استراحت علمی بین ست‌های سنگین برای بازیابی ATP-CP',
        question: 'مدت زمان علمی استراحت بین ست‌های سنگین چندمفصلی (۲ تا ۳ دقیقه) در مقایسه با تک‌مفصلی‌ها برای بازیافت ATP-CP چیست؟ در ۲ بولت فشرده.'
      }
    ]
  },
  {
    id: 'activation_warmup',
    title: 'گرم‌کردن، رمپ‌آپ و موبیلیتی',
    subtitle: 'آماده‌سازی مفاصل و پیشگیری از افت قدرت',
    icon: 'flame',
    accentColor: '#f59e0b',
    gradient: 'from-amber-500 to-orange-600',
    bg: 'bg-amber-50 dark:bg-amber-950/60',
    text: 'text-amber-600 dark:text-amber-400',
    prompts: [
      {
        id: 'p_act_1',
        title: 'جدول درصدی دقیق ست‌های رمپ‌آپ قبل از وزنه سنگین',
        question: 'فرمول درصدی دقیق ست‌های رمپ‌آپ صعودی (مثلاً ۴۰٪، ۶۰٪، ۸۰٪) با تعداد تکرار قبل از اولین ست کاری سنگین چیست؟ در قالب جدول درصدی کوتاه.'
      },
      {
        id: 'p_act_2',
        title: 'روتین ۲ دقیقه‌ای موبیلیتی مچ پا و لگن قبل از اسکوات',
        question: 'روتین موبیلیتی ۲ دقیقه‌ای برای افزایش دورسی‌فلکشن مچ پا و چرخش داخلی/خارجی لگن قبل از اسکوات و ددلیفت در ۳ بولت کوتاه.'
      },
      {
        id: 'p_act_3',
        title: 'چرا کشش ایستا قبل تمرین توان انفجاری عضله را کم می‌کند؟',
        question: 'چرا کشش ایستای طولانی قبل تمرین قدرت را کاهش می‌دهد و چرا باید کشش پویا (Dynamic Stretching) جایگزین شود؟ در ۲ نکته علمی.'
      }
    ]
  }
];
