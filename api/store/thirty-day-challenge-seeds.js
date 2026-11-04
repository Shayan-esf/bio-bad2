/* 30-day challenge seeds: the ready-made transformation catalog the Today screen shows,
   stored in db.thirtyDayChallenges so the admin console can edit it. A fresh instance starts
   from these five; after that the store is the admin's, and only the console's reset button
   rewrites the seeded ids. */

const SEED_CHALLENGES = [
  {
    id: 'ch30_shred_burn',
    title: 'چالش ۳۰ روزه کات و چربی‌سوزی پیشرفته',
    subtitle: 'تمرینات پرفشار HIIT و تمرکزی جهت کاهش حداکثری چربی و نمایان‌سازی خطوط عضلانی',
    badge: 'محبوب‌ترین چالش',
    badgeTone: 'amber',
    category: 'fat_loss',
    categoryLabel: 'چربی‌سوزی و کات',
    level: 'متوسط تا پیشرفته',
    durationDays: 30,
    daysPerWeek: 4,
    sessionMinutes: 35,
    equipment: 'دمبل و وزن بدن',
    participantsCount: 1840,
    image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
    accentColor: '#f59e0b',
    gradient: 'from-amber-500/30 via-orange-600/20 to-transparent',
    tags: ['HIIT', 'چربی‌سوزی', 'شکم و پهلو', 'کات عضلانی'],
    highlights: [
      '۴ جلسه در هفته، جلسات ۳۵ دقیقه‌ای',
      'ترکیب حرکات قدرتی چندمفصلی با فواصل استراحت کوتاه',
      'افزایش نرخ متابولیسم پایه (EPOC) تا ۲۴ ساعت پس از تمرین',
    ],
    active: true,
  },
  {
    id: 'ch30_sixpack_core',
    title: 'چالش ۳۰ روزه ساخت عضلات شکم و سیکس‌پک',
    subtitle: 'برنامه اختصاصی تقویت عضلات عمقی راست و مورب شکمی و سفت کردن دیواره میان‌تنه',
    badge: 'شروع سریع',
    badgeTone: 'emerald',
    category: 'core',
    categoryLabel: 'فرم‌دهی شکم و پهلو',
    level: 'تمام سطوح',
    durationDays: 30,
    daysPerWeek: 5,
    sessionMinutes: 20,
    equipment: 'فقط مت و وزن بدن',
    participantsCount: 2420,
    image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=800&q=80',
    accentColor: '#10b981',
    gradient: 'from-emerald-500/30 via-teal-600/20 to-transparent',
    tags: ['سیکس‌پک', 'میان‌تنه', 'بدون وسیله', 'خانگی'],
    highlights: [
      '۵ جلسه فشرده در هفته، تنها ۲۰ دقیقه در روز',
      'بدون نیاز به هیچ تجهیزاتی، قابل اجرا در منزل',
      'تمرکز روی تمام زوایای شکم: بالایی، پایینی، مورب و فیله کمر',
    ],
    active: true,
  },
  {
    id: 'ch30_muscle_hypertrophy',
    title: 'چالش ۳۰ روزه هایپرتروفی و حجم عضلانی',
    subtitle: 'برنامه سنگین و اصولی با اضافه بار پیش‌رونده جهت افزایش سایز و قدرت عضلانی خالص',
    badge: 'پیشنهاد مربیان',
    badgeTone: 'cyan',
    category: 'hypertrophy',
    categoryLabel: 'حجم و هایپرتروفی',
    level: 'متوسط',
    durationDays: 30,
    daysPerWeek: 4,
    sessionMinutes: 45,
    equipment: 'تجهیزات کامل باشگاه / هالتر و دمبل',
    participantsCount: 1650,
    image: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=800&q=80',
    accentColor: '#06b6d4',
    gradient: 'from-cyan-500/30 via-blue-600/20 to-transparent',
    tags: ['هایپرتروفی', 'حجم خالص', 'پرس سینه', 'اسکوات'],
    highlights: [
      '۴ جلسه در هفته (اسپلیت بالاتنه / پایین‌تنه قدرتی)',
      'دامنه تکرار ۸ الی ۱۲ تایی ایده‌آل رشد فیبرهای عضلانی',
      'تمرکز بر حرکات پایه هالتر و دمبل با راهنمای پیشرفت وزنه',
    ],
    active: true,
  },
  {
    id: 'ch30_glute_legs',
    title: 'چالش ۳۰ روزه فرم‌دهی و لیفت پایین‌تنه',
    subtitle: 'تمرکز ویژه بر عضلات سرینی، چهارسر و همسترینگ با تمرینات ایزوله و ترکیبی',
    badge: 'پرتکرار',
    badgeTone: 'purple',
    category: 'lower_body',
    categoryLabel: 'پایین‌تنه و سرینی',
    level: 'مبتدی تا متوسط',
    durationDays: 30,
    daysPerWeek: 3,
    sessionMinutes: 40,
    equipment: 'دمبل و کش ورزشی / دستگاه‌های باشگاه',
    participantsCount: 1980,
    image: 'https://images.unsplash.com/photo-1574680096145-d05b474e2155?auto=format&fit=crop&w=800&q=80',
    accentColor: '#a855f7',
    gradient: 'from-purple-500/30 via-pink-600/20 to-transparent',
    tags: ['سرینی', 'اسکوات و هیپ‌ترست', 'فرم‌دهی باسن', 'پا'],
    highlights: [
      '۳ جلسه تخصصی در هفته با ریکاوری هدفمند',
      'ترکیب هیپ‌ترست، لانج و حرکات فعال‌سازی با کش',
      'ایده‌آل برای فرم‌دهی و سفتی عضلات پا و باسن',
    ],
    active: true,
  },
  {
    id: 'ch30_calisthenics_power',
    title: 'چالش ۳۰ روزه قدرت و تسلط بر وزن بدن',
    subtitle: 'تسلط بر حرکات کالیستنیکس، شنا، بارفیکس و دیپ با ساخت عضلات تفکیک‌شده و چابک',
    badge: 'بدون وزنه',
    badgeTone: 'rose',
    category: 'calisthenics',
    categoryLabel: 'کالیستنیکس و وزن بدن',
    level: 'متوسط تا پیشرفته',
    durationDays: 30,
    daysPerWeek: 4,
    sessionMinutes: 35,
    equipment: 'میله بارفیکس یا وزن بدن',
    participantsCount: 1120,
    image: 'https://images.unsplash.com/photo-1598971639058-fab3c3109a00?auto=format&fit=crop&w=800&q=80',
    accentColor: '#f43f5e',
    gradient: 'from-rose-500/30 via-red-600/20 to-transparent',
    tags: ['کالیستنیکس', 'بارفیکس', 'شنا سوئدی', 'استقامت'],
    highlights: [
      '۴ جلسه در هفته با الگوهای حرکتی ژیمناستیک و خیابانی',
      'افزایش چشمگیر قدرت نسبی (نسبت به وزن بدن) و استقامت عضلانی',
      'ارتقای تعادل، هماهنگی عصب-عضله و سلامت مفاصل',
    ],
    active: true,
  },
];

export const SEED_THIRTY_DAY_IDS = SEED_CHALLENGES.map(c => c.id);

/* Building this fills the catalog only while it is empty. Appending the missing ids on every
   boot would undo an admin's deletion at the next restart, and the dashboard has the explicit
   «بازسازی کاتالوگ استاندارد» button for the one case that genuinely wants the seeds back. */
export function createThirtyDayChallengeSeeds({ db, saveDb }) {
  function seedDefaultThirtyDayChallenges(forceReset = false) {
    db.thirtyDayChallenges = db.thirtyDayChallenges || [];
    if (forceReset) {
      db.thirtyDayChallenges = db.thirtyDayChallenges.filter(c => !SEED_THIRTY_DAY_IDS.includes(c.id));
    } else if (db.thirtyDayChallenges.length > 0) {
      return 0;
    }
    for (const ch of SEED_CHALLENGES) {
      if (!db.thirtyDayChallenges.some(c => c.id === ch.id)) {
        db.thirtyDayChallenges.push({ ...ch });
      }
    }
    saveDb();
    return SEED_CHALLENGES.length;
  }

  seedDefaultThirtyDayChallenges();

  return { seedDefaultThirtyDayChallenges };
}
