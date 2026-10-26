/**
 * Dietary Restrictions & Allergies Catalog for Trainees & Athletes
 * Sourced for coach diet prescription with conflict detection
 */

export const DIETARY_RESTRICTIONS = [
  {
    id: 'none',
    label: 'بدون محدودیت',
    icon: '🍽️',
    color: 'emerald',
    badgeClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    description: 'رژیم آزاد بدون هرگونه محدودیت حساسیتی یا گوارشی.',
    avoidKeywords: [],
  },
  {
    id: 'vegetarian',
    label: 'گیاهخواری',
    icon: '🥗',
    color: 'green',
    badgeClass: 'bg-green-500/15 text-green-700 dark:text-green-300 border-green-500/30',
    description: 'پرهیز کامل از انواع گوشت قرمز، مرغ، بوقلمون و آبزیان.',
    avoidKeywords: ['گوشت', 'مرغ', 'ماهی', 'میگو', 'کباب', 'استیک', 'تن ماهی', 'فیله', 'بوقلمون', 'سوسیس', 'کالباس', 'برگر', 'شنیسل', 'شینسل'],
  },
  {
    id: 'vegan',
    label: 'وگان',
    icon: '🌱',
    color: 'emerald',
    badgeClass: 'bg-emerald-600/15 text-emerald-800 dark:text-emerald-200 border-emerald-600/30',
    description: 'رژیم ۱۰۰٪ گیاهی، پرهیز از تمام فرآورده‌های حیوانی، تخم‌مرغ و لبنیات.',
    avoidKeywords: ['گوشت', 'مرغ', 'ماهی', 'میگو', 'کباب', 'تخم‌مرغ', 'تخم مرغ', 'نیمرو', 'املت', 'شیر', 'ماست', 'پنیر', 'کره', 'خامه', 'کشک', 'دوغ', 'وی', 'سفیده'],
  },
  {
    id: 'celiac',
    label: 'سلیاک',
    icon: '🌾',
    color: 'amber',
    badgeClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
    description: 'بیماری سلیاک و حساسیت شدید به پروتئین گلوتن (گندم، جو، چاودار).',
    avoidKeywords: ['نان', 'گندم', 'جو', 'ماکارونی', 'پاستا', 'رشته', 'آرد', 'بیسکویت', 'کیک', 'شیرینی', 'سنگک', 'بربری', 'لواش', 'تفتون', 'لازانیا'],
  },
  {
    id: 'lactose',
    label: 'حساسیت به لاکتوز',
    icon: '🥛',
    color: 'blue',
    badgeClass: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30',
    description: 'عدم تحمل قند لاکتوز؛ پرهیز از شیر گاو و لبنیات غیرتخمیری سنتی.',
    avoidKeywords: ['شیر', 'ماست', 'پنیر', 'دوغ', 'خامه', 'کره', 'سرشیر', 'کشک', 'بستنی'],
  },
  {
    id: 'gout',
    label: 'نقرس',
    icon: '🥩',
    color: 'rose',
    badgeClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
    description: 'افزایش اسید اوریک و نقرس؛ پرهیز از غذاهای سرشار از پورین (گوشت قرمز، جگر، میگو).',
    avoidKeywords: ['گوشت قرمز', 'جگر', 'دل', 'قلوه', 'کله پاچه', 'سیرابی', 'میگو', 'تن ماهی', 'قورمه', 'آبگوشت'],
  },
  {
    id: 'low_carb',
    label: 'لوکرب',
    icon: '🥑',
    color: 'teal',
    badgeClass: 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30',
    description: 'کاهش کربوهیدرات‌های تصفیه‌شده، قندهای ساده و نشاسته سنگین.',
    avoidKeywords: ['شکر', 'قند', 'شیرینی', 'نوشابه', 'بستنی', 'مربا', 'عسل', 'خرما زیاد', 'حلوا'],
  },
  {
    id: 'keto',
    label: 'کتوژنیک',
    icon: '🧈',
    color: 'indigo',
    badgeClass: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
    description: 'رژیم کتوژنیک شدید با کربوهیدرات بسیار پایین (زیر ۵٪) و چربی بالا.',
    avoidKeywords: ['برنج', 'نان', 'سیب‌زمینی', 'سیب زمینی', 'ماکارونی', 'پاستا', 'موز', 'شکر', 'قند', 'کیک', 'شیرینی', 'عدس', 'لوبیا', 'نخود'],
  },
  {
    id: 'fasting',
    label: 'فستینگ',
    icon: '⏱️',
    color: 'purple',
    badgeClass: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30',
    description: 'پروتکل روزه‌داری متناوب (IF) با پنجره دریافت غذایی معین و فستینگ آب.',
    avoidKeywords: [],
  },
  {
    id: 'pro_athlete',
    label: 'حرفه‌ای',
    icon: '⚡',
    color: 'orange',
    badgeClass: 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30',
    description: 'ورزشکار حرفه‌ای قدرتی/استقامتی با چگالی غذایی و پروتئین هدفمند.',
    avoidKeywords: ['فست فود', 'سوسیس', 'کالباس', 'روغن هیدروژنه', 'چیپس', 'پفک', 'نوشابه'],
  },
  {
    id: 'contest_prep',
    label: 'مسابقه ای',
    icon: '🏆',
    color: 'red',
    badgeClass: 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30',
    description: 'دوره کات مسابقه‌ای استیج؛ کنترل میلی‌متری سدیم، آب زیرپوستی و کربو.',
    avoidKeywords: ['نمک زیاد', 'سس مایونز', 'پنیر پیتزا', 'قند', 'شکر', 'فست فود', 'غذای چرب'],
  },
]

/**
 * Checks if a food item conflicts with active dietary restrictions.
 * Returns array of conflict warning strings.
 */
export function checkFoodConflicts(foodItem, activeRestrictionIds = []) {
  if (!foodItem || !Array.isArray(activeRestrictionIds) || activeRestrictionIds.length === 0) {
    return []
  }

  // If only "none", no conflicts
  if (activeRestrictionIds.length === 1 && activeRestrictionIds[0] === 'none') {
    return []
  }

  const warnings = []
  const foodName = (foodItem.nameFa || foodItem.name || '').toLowerCase()
  const category = (foodItem.categoryFa || foodItem.category || '').toLowerCase()
  const textToCheck = `${foodName} ${category}`

  activeRestrictionIds.forEach(id => {
    if (id === 'none') return
    const restriction = DIETARY_RESTRICTIONS.find(r => r.id === id)
    if (!restriction) return

    // Keyword match
    const matchedKeyword = restriction.avoidKeywords.find(kw => textToCheck.includes(kw.toLowerCase()))
    if (matchedKeyword) {
      warnings.push({
        restrictionId: id,
        restrictionLabel: restriction.label,
        matchedKeyword,
        message: `تداخل احتمالی با «${restriction.label}» (${matchedKeyword})`,
      })
      return
    }

    // Macro-based check for Keto
    if (id === 'keto' && Number(foodItem.carbsPer100g || foodItem.carbs || 0) > 15) {
      warnings.push({
        restrictionId: id,
        restrictionLabel: restriction.label,
        matchedKeyword: 'کربوهیدرات بالا',
        message: `کربوهیدرات بالا (${foodItem.carbsPer100g || foodItem.carbs}g) مغایر با رژیم کتوژنیک`,
      })
    }
  })

  return warnings
}
