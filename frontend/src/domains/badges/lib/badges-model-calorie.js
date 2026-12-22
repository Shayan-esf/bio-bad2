import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { todayISO } from '@shared/lib/i18n/format.js'

// -----------------------------------------------------------------------------
// Calorie Counter & Nutrition Achievement Badges
// -----------------------------------------------------------------------------
export function evaluateCalorieBadges(S, dateIso = todayISO()) {
  const calorieState = S?.calories || {}
  const goals = calorieState.goals || {
    targetKcal: 2000,
    proteinGrams: 100,
    carbsGrams: 250,
    fatGrams: 67,
  }
  const targetKcal = Number(goals.targetKcal) || 2000
  const targetProtein = Number(goals.proteinGrams) || 100

  const dayLogs = calorieState.days?.[dateIso] || {}
  const slots = ['breakfast', 'lunch', 'dinner', 'snack']

  let totalKcal = 0
  let totalProtein = 0
  let totalCarbs = 0
  let totalFat = 0
  let loggedSlotsCount = 0

  slots.forEach(slot => {
    const items = dayLogs[slot] || []
    if (items.length > 0) loggedSlotsCount++
    items.forEach(it => {
      totalKcal += Number(it.kcal) || 0
      totalProtein += Number(it.protein) || 0
      totalCarbs += Number(it.carbs) || 0
      totalFat += Number(it.fat) || 0
    })
  })

  const waterGlasses = Number(calorieState.waterGlassesByDate?.[dateIso]) || 0

  const allDays = Object.keys(calorieState.days || {})
  const totalDaysWithLogs = Math.max(
    1,
    allDays.filter(d => {
      const dLog = calorieState.days[d]
      return slots.some(s => (dLog?.[s] || []).length > 0)
    }).length
  )

  const isBalancedKcal = totalKcal >= targetKcal * 0.85 && totalKcal <= targetKcal * 1.15
  const isProteinMet = totalProtein >= targetProtein

  const todayBadges = [
    {
      id: 'cal_protein_hero',
      title: 'قهرمان پروتئین',
      requirement: `تأمین ۱۰۰٪ نیاز پروتئین (${toPersianDigits(targetProtein)} گرم)`,
      detail: 'تحریک حداکثری سنتز پروتئین عضلانی (MPS) و حفظ توده عضلانی بدون چربی.',
      icon: 'dumbbell',
      color: '#0284C7',
      progress: Math.min(1, Math.round(totalProtein) / targetProtein),
      earned: isProteinMet,
      earnedAt: isProteinMet ? `${toPersianDigits(Math.round(totalProtein))}g` : null,
      currentValue: Math.round(totalProtein),
      targetValue: targetProtein,
      unit: 'g',
    },
    {
      id: 'cal_budget_balance',
      title: 'انضباط تراز انرژی',
      requirement: `رعایت محدوده بودجه کالری (${toPersianDigits(targetKcal)} کالری)`,
      detail: 'پایبندی به سقف کالری تعیین‌شده متناسب با نرخ بهینه متابولیسم و اهداف بدنی.',
      icon: 'flame',
      color: '#F59E0B',
      progress: targetKcal > 0 ? Math.min(1, Math.round(totalKcal) / targetKcal) : 0,
      earned: isBalancedKcal,
      earnedAt: isBalancedKcal ? `${toPersianDigits(Math.round(totalKcal))} kcal` : null,
      currentValue: Math.round(totalKcal),
      targetValue: targetKcal,
      unit: 'kcal',
    },
    {
      id: 'cal_all_slots',
      title: 'ثبت جامع وعده‌ها',
      requirement: 'ثبت حداقل ۳ وعده غذایی در طول روز',
      detail: 'پایش پیوسته وعده‌های غذایی برای درک دقیق‌تر ریتم انرژی و گوارش.',
      icon: 'clipboard',
      color: '#10B981',
      progress: Math.min(1, loggedSlotsCount / 3),
      earned: loggedSlotsCount >= 3,
      earnedAt: loggedSlotsCount >= 3 ? 'کامل شد' : null,
      currentValue: loggedSlotsCount,
      targetValue: 3,
      unit: 'وعده',
    },
    {
      id: 'cal_macro_master',
      title: 'استاد تعادل ماکروها',
      requirement: 'تعادل مطلوب میان پروتئین، کربوهیدرات و چربی',
      detail: 'حفظ توازن مثلث درشت‌مغذی‌ها برای تأمین گلیکوژن و اسیدهای چرب ضروری.',
      icon: 'sparkles',
      color: '#8B5CF6',
      progress: (totalProtein > 0 && totalCarbs > 0 && totalFat > 0) ? 1 : 0.4,
      earned: totalProtein >= targetProtein * 0.8 && totalCarbs > 40 && totalFat > 15,
      earnedAt: (totalProtein >= targetProtein * 0.8 && totalCarbs > 40 && totalFat > 15) ? 'متعادل' : null,
    },
    {
      id: 'cal_carb_balance',
      title: 'شارژ بهینه گلیکوژن',
      requirement: 'دریافت متعادل حداقل ۵۰ گرم کربوهیدرات در روز',
      detail: 'تأمین سوخت اولیه برای انقباضات پرشدت عضلانی و جلوگیری از خستگی زودرس.',
      icon: 'apple',
      color: '#06B6D4',
      progress: Math.min(1, totalCarbs / 50),
      earned: totalCarbs >= 50,
      earnedAt: totalCarbs >= 50 ? `${toPersianDigits(Math.round(totalCarbs))}g` : null,
      currentValue: Math.round(totalCarbs),
      targetValue: 50,
      unit: 'g',
    },
    {
      id: 'cal_clean_nutrition',
      title: 'شاهکار انضباط غذایی روز',
      requirement: 'رعایت تراز بودجه انرژی همراه با ثبت کامل وعده‌ها',
      detail: 'کنترل بی‌نقص مصرف بدون پرخوری عصبی و ارتقای چشمگیر سلامت دستگاه گوارش.',
      icon: 'trophy',
      color: '#EC4899',
      progress: (isBalancedKcal && loggedSlotsCount >= 3) ? 1 : (loggedSlotsCount >= 2 ? 0.6 : 0.3),
      earned: isBalancedKcal && loggedSlotsCount >= 3,
      earnedAt: (isBalancedKcal && loggedSlotsCount >= 3) ? 'عالی' : null,
    },
  ]

  const streakBadges = [
    {
      id: 'cal_water_champ',
      title: 'هیدراتاسیون هوشمند',
      requirement: 'مصرف حداقل ۸ لیوان آب در کنار تغذیه',
      detail: 'بهینه‌سازی متابولیسم درشت‌مغذی‌ها، فیلتراسیون کلیوی و ریکاوری بافتی.',
      icon: 'droplet',
      color: '#06B6D4',
      progress: Math.min(1, waterGlasses / 8),
      earned: waterGlasses >= 8,
      earnedAt: waterGlasses >= 8 ? `${toPersianDigits(waterGlasses)} لیوان` : null,
      currentValue: waterGlasses,
      targetValue: 8,
      unit: 'لیوان',
    },
    {
      id: 'cal_streak_3d',
      title: 'انضباط ۳ روزه کالری',
      requirement: '۳ روز متوالی ثبت مستمر وعده‌ها',
      detail: 'پایه‌گذاری عادت روزانه ثبت مواد غذایی برای کنترل ناخودآگاه وزن.',
      icon: 'shield',
      color: '#3B82F6',
      progress: Math.min(1, totalDaysWithLogs / 3),
      earned: totalDaysWithLogs >= 3,
      earnedAt: totalDaysWithLogs >= 3 ? 'کسب شد' : null,
      currentValue: totalDaysWithLogs,
      targetValue: 3,
      unit: 'روز',
    },
    {
      id: 'cal_streak_7d',
      title: 'هفته طلایی تغذیه',
      requirement: '۷ روز انضباط کامل در ثبت کالری',
      detail: 'تحلیل هفتگی دقیق از انرژی دریافتی و ایجاد سازگاری عصبی-رفتاری پایدار.',
      icon: 'trophy',
      color: '#EC4899',
      progress: Math.min(1, totalDaysWithLogs / 7),
      earned: totalDaysWithLogs >= 7,
      earnedAt: totalDaysWithLogs >= 7 ? 'کسب شد' : null,
      currentValue: totalDaysWithLogs,
      targetValue: 7,
      unit: 'روز',
    },
    {
      id: 'cal_streak_30d',
      title: 'استاد دگرگونی متابولیک (۳۰ روز)',
      requirement: '۳۰ روز پایش بی‌وقفه رژیم و انرژی',
      detail: 'تغییر پایدار ترکیب بدنی، تسلط بر نشانه‌های گرسنگی کاذب و سلامت بلندمدت.',
      icon: 'crown',
      color: '#EAB308',
      progress: Math.min(1, totalDaysWithLogs / 30),
      earned: totalDaysWithLogs >= 30,
      earnedAt: totalDaysWithLogs >= 30 ? 'کسب شد' : null,
      currentValue: totalDaysWithLogs,
      targetValue: 30,
      unit: 'روز',
    },
    {
      id: 'cal_streak_14d',
      title: 'دو هفته تسلط بر رژیم (۱۴ روز)',
      requirement: '۱۴ روز انضباط پیوسته در ثبت کالری و وعده‌ها',
      detail: 'سازگاری رفتار تغذیه‌ای و تثبیت نرخ متابولیسم پایه در مسیر هدف فیتنس.',
      icon: 'calendar',
      color: '#10B981',
      progress: Math.min(1, totalDaysWithLogs / 14),
      earned: totalDaysWithLogs >= 14,
      earnedAt: totalDaysWithLogs >= 14 ? 'کسب شد' : null,
      currentValue: totalDaysWithLogs,
      targetValue: 14,
      unit: 'روز',
    },
    {
      id: 'cal_titan_60d',
      title: 'اسطوره دگرگونی فیزیک بدنی (۶۰ روز)',
      requirement: '۶۰ روز پایش دقیق و مداوم درشت‌مغذی‌ها',
      detail: 'بالاترین رتبه تسلط تغذیه‌ای، عضله‌سازی بدون چربی و سلامت ماندگار.',
      icon: 'sparkles',
      color: '#F43F5E',
      progress: Math.min(1, totalDaysWithLogs / 60),
      earned: totalDaysWithLogs >= 60,
      earnedAt: totalDaysWithLogs >= 60 ? 'کسب شد' : null,
      currentValue: totalDaysWithLogs,
      targetValue: 60,
      unit: 'روز',
    },
  ]

  return [
    { label: 'کالری و ماکروها', badges: todayBadges },
    { label: 'انضباط و زنجیره‌ها', badges: streakBadges },
  ]
}
