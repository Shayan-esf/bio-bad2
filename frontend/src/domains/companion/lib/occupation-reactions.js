// Reaction copy + companion pose per occupation, shared by the onboarding reaction step
// (StepOccupationReaction) and the mascot pose resolver (onboarding-steps).
export const OCCUPATION_REACTIONS = {
  student: {
    tag: 'سرت با درس گرمه',
    title: 'هم درس،',
    subtitle: 'هم تمرین.',
    desc: 'جلسه‌های کوتاه و بدون وسیله؛ توی هر فاصله‌ای جا می‌شن.',
    pose: 'wearing_glasses',
  },
  desk_job: {
    tag: 'نشستن طولانی',
    title: 'رفع خستگی،',
    subtitle: 'رهایی گردن و کمر.',
    desc: 'حرکات اصلاحی و کششی ضدقوز برای بازگرداندن طراوت به ستون فقراتت.',
    pose: 'standing',
  },
  physical_job: {
    tag: 'فشار مداوم روی پاها',
    title: 'ریکاوری عضلات،',
    subtitle: 'انرژی پایدار.',
    desc: 'کاهش خستگی مفاصل با تمرینات بدون فشار سنگین برای راحتی کار روزانه‌ات.',
    pose: 'standing',
  },
  business_owner: {
    tag: 'ذهن پرمشغله',
    title: 'بیشترین بازدهی،',
    subtitle: 'در کمترین زمان.',
    desc: 'تمرین‌های فوق‌سریع و باکیفیت هماهنگ با مشغله‌های مهم مدیریتت.',
    pose: 'shy_thinking',
  },
  homemaker: {
    tag: 'تلاش بی‌وقفه در خانه',
    title: 'وقت طلایی،',
    subtitle: 'فقط برای خودت.',
    desc: 'جلسات دلنشین و شاداب خانگی بدون نیاز به وسایل باشگاهی.',
    pose: 'holding_heart',
  },
  shift_worker: {
    tag: 'ساعات خواب متغیر',
    title: 'برنامه شناور،',
    subtitle: 'سازگار با ریتمت.',
    desc: 'هر موقع از ۲۴ ساعت که فرصت داشتی، مربی با برنامه حاضر منتظرته.',
    pose: 'standing',
  },
  retired: {
    tag: 'روزگار تجربه و آرامش',
    title: 'سلامت مفاصل،',
    subtitle: 'سرزندگی مداوم.',
    desc: 'تمرینات سبک، اصولی و کنترل‌شده برای حفظ تعادل و شادابی کامل بدن.',
    pose: 'standing',
  },
  job_seeker: {
    tag: 'شروع یک تحول نو',
    title: 'انرژی مثبت،',
    subtitle: 'نظم ذهن و بدن.',
    desc: 'ورزش روزانه بهترین محرک برای ساخت اعتمادبه‌نفس و آمادگی کامل فرصت‌هاست.',
    pose: 'standing',
  },
  life_transition: {
    tag: 'فصل نوین زندگی',
    title: 'قدم‌های آرام،',
    subtitle: 'پیشرفت مطمئن.',
    desc: 'برنامه‌ای صبورانه و انعطاف‌پذیر که دقیقاً در چارچوب روزهای جدیدت می‌نشیند.',
    pose: 'holding_heart',
  },
  other: {
    tag: 'ریتم شخصی تو',
    title: 'طراحی اختصاصی،',
    subtitle: 'برای روزهای تو.',
    desc: 'برنامه‌ای منعطف که خودش را مو‌به‌مو با شیوه و سبک کار تو تطبیق می‌دهد.',
    pose: 'standing',
  },
}
