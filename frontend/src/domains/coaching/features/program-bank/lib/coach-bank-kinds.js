/* One entry per coach bank. The four sidebar tools, their pages and the shared section all read
 * their copy from here, so renaming a bank or its search hint is a one-line change.
 *
 * `accent` holds literal Tailwind classes (never built from a template string) so the Tailwind
 * v4 scanner can see them. A bank's accent is the only thing that differs visually between the
 * four pages beyond copy and icon. */
export const COACH_BANK_KINDS = {
  workout: {
    page: 'workout_bank',
    title: 'بانک برنامه تمرینی',
    caption: 'روتین‌ها، اسپلیت‌های پایه و الگوهای سفارشی خود مربی',
    icon: 'barbell',
    searchPlaceholder: 'جستجو در روتین‌ها و اسپلیت‌ها...',
    accent: {
      hero: 'from-amber-500 via-orange-500 to-rose-500',
      shadow: 'shadow-amber-500/25',
      soft: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25',
      solid: 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/25',
      chip: 'bg-amber-500 text-white shadow-amber-500/30',
      text: 'text-amber-600 dark:text-amber-400',
      tile: 'bg-amber-500/12 text-amber-600 dark:text-amber-400',
      bar: 'from-amber-400 to-rose-500',
    },
  },
  diet: {
    page: 'diet_bank',
    title: 'بانک رژیم',
    caption: 'الگوهای رژیم ورزشی با ماکروهای هفت‌روزه',
    icon: 'apple',
    searchPlaceholder: 'جستجو در رژیم‌ها و الگوهای تغذیه...',
    accent: {
      hero: 'from-emerald-500 via-teal-500 to-cyan-500',
      shadow: 'shadow-emerald-500/25',
      soft: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
      solid: 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/25',
      chip: 'bg-emerald-600 text-white shadow-emerald-500/30',
      text: 'text-emerald-600 dark:text-emerald-400',
      tile: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
      bar: 'from-emerald-400 to-teal-500',
    },
  },
  supplement: {
    page: 'supplement_bank',
    title: 'بانک مکمل',
    caption: 'استک‌های تخصصی و کاتالوگ مکمل‌های ورزشی',
    icon: 'pill',
    searchPlaceholder: 'جستجو در استک‌ها و مکمل‌ها...',
    accent: {
      hero: 'from-violet-500 via-purple-500 to-fuchsia-500',
      shadow: 'shadow-violet-500/25',
      soft: 'bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/25',
      solid: 'bg-violet-600 hover:bg-violet-500 shadow-violet-600/25',
      chip: 'bg-violet-600 text-white shadow-violet-500/30',
      text: 'text-violet-600 dark:text-violet-400',
      tile: 'bg-violet-500/12 text-violet-600 dark:text-violet-400',
      bar: 'from-violet-400 to-fuchsia-500',
    },
  },
  bundle: {
    page: 'bundles_compare',
    title: 'پکیج ۳۶۰ درجه و مقایسه',
    caption: 'باندل آمادهٔ تمرین + رژیم + مکمل، و مقایسهٔ برنامهٔ شاگردان',
    icon: 'layers',
    searchPlaceholder: 'جستجو در پکیج‌های ۳۶۰ درجه...',
    accent: {
      hero: 'from-indigo-500 via-blue-500 to-violet-500',
      shadow: 'shadow-indigo-500/25',
      soft: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/25',
      solid: 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/25',
      chip: 'bg-indigo-600 text-white shadow-indigo-500/30',
      text: 'text-indigo-600 dark:text-indigo-400',
      tile: 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-400',
      bar: 'from-indigo-400 to-violet-500',
    },
  },
}

export const COACH_BANK_BADGE = 'بیوپاد کوچ پرو'
