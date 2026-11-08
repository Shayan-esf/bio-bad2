/* One entry per coach bank. The four sidebar tools, their pages and the shared section all read
 * their copy from here, so renaming a bank or its search hint is a one-line change. */
export const COACH_BANK_KINDS = {
  workout: {
    page: 'workout_bank',
    title: 'بانک برنامه تمرینی',
    caption: 'روتین‌ها، اسپلیت‌های پایه و الگوهای سفارشی خود مربی',
    icon: 'barbell',
    searchPlaceholder: 'جستجو در روتین‌ها و اسپلیت‌ها...',
  },
  diet: {
    page: 'diet_bank',
    title: 'بانک رژیم',
    caption: 'الگوهای رژیم ورزشی با ماکروهای هفت‌روزه',
    icon: 'apple',
    searchPlaceholder: 'جستجو در رژیم‌ها و الگوهای تغذیه...',
  },
  supplement: {
    page: 'supplement_bank',
    title: 'بانک مکمل',
    caption: 'استک‌های تخصصی و کاتالوگ مکمل‌های ورزشی',
    icon: 'pill',
    searchPlaceholder: 'جستجو در استک‌ها و مکمل‌ها...',
  },
  bundle: {
    page: 'bundles_compare',
    title: 'پکیج ۳۶۰ درجه و مقایسه',
    caption: 'باندل آمادهٔ تمرین + رژیم + مکمل، و مقایسهٔ برنامهٔ شاگردان',
    icon: 'layers',
    searchPlaceholder: 'جستجو در پکیج‌های ۳۶۰ درجه...',
  },
}

export const COACH_BANK_BADGE = 'بیوپاد کوچ پرو'
