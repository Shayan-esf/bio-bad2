/**
 * Trainee Nutrition Monitoring & Custom Recipes Pure Domain Model
 * Logic for daily meal execution, adherence calculations, recovery protocols, and recipe math.
 */

export function calculateRecipeTotals(ingredients) {
  if (!Array.isArray(ingredients) || ingredients.length === 0) {
    return { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  }

  return ingredients.reduce(
    (acc, item) => ({
      kcal: acc.kcal + (Math.round(Number(item.kcal)) || 0),
      protein: acc.protein + (Math.round(Number(item.protein)) || 0),
      carbs: acc.carbs + (Math.round(Number(item.carbs)) || 0),
      fat: acc.fat + (Math.round(Number(item.fat)) || 0),
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  )
}

export function computeDailyMealExecution(dayLogs, prescribedDay) {
  if (!dayLogs || !dayLogs.isLogged) {
    return {
      logged: false,
      completionScore: 0,
      status: 'unlogged',
      consumedKcal: 0,
      targetKcal: prescribedDay?.targetKcal || 0,
      kcalDelta: 0,
      isSurplus: false,
      mealsStatus: {
        breakfast: false,
        lunch: false,
        dinner: false,
        snack: false,
      },
    }
  }

  const prescribedMeals = prescribedDay?.meals || {}
  const activeMealKeys = ['breakfast', 'lunch', 'dinner', 'snack'].filter(
    k => Array.isArray(prescribedMeals[k]) && prescribedMeals[k].length > 0
  )

  const mealsCompleted = dayLogs.mealsCompleted || {}
  let completedCount = 0

  if (activeMealKeys.length > 0) {
    activeMealKeys.forEach(k => {
      if (mealsCompleted[k]) completedCount += 1
    })
  } else {
    // If no prescribed meals listed, check any completed
    Object.keys(mealsCompleted).forEach(k => {
      if (mealsCompleted[k]) completedCount += 1
    })
  }

  const totalPossible = Math.max(1, activeMealKeys.length || 4)
  const completionScore = Math.min(100, Math.round((completedCount / totalPossible) * 100))

  const targetKcal = Number(prescribedDay?.targetKcal) || 0
  const consumedKcal = Number(dayLogs.consumedKcal) || 0
  const kcalDelta = consumedKcal - targetKcal
  const isSurplus = targetKcal > 0 && kcalDelta > 200

  let status = 'on_track'
  if (isSurplus) {
    status = 'surplus'
  } else if (targetKcal > 0 && kcalDelta < -350) {
    status = 'under'
  } else if (completionScore < 70) {
    status = 'minor_deviation'
  }

  return {
    logged: true,
    completionScore,
    status,
    consumedKcal,
    targetKcal,
    kcalDelta,
    isSurplus,
    consumedProtein: Number(dayLogs.consumedProtein) || 0,
    consumedCarbs: Number(dayLogs.consumedCarbs) || 0,
    consumedFat: Number(dayLogs.consumedFat) || 0,
    mealsStatus: {
      breakfast: Boolean(mealsCompleted.breakfast),
      lunch: Boolean(mealsCompleted.lunch),
      dinner: Boolean(mealsCompleted.dinner),
      snack: Boolean(mealsCompleted.snack),
    },
    notes: dayLogs.notes || '',
  }
}

export function computeWeeklyNutritionAdherence(traineeLogs, prescribedTargets) {
  const logs = traineeLogs || {}
  const pAvg = Number(logs.proteinAvg)
  const kAvg = Number(logs.kcalAvg)
  const loggedProtein = Number.isFinite(pAvg) && pAvg > 0 ? pAvg : null
  const loggedKcal = Number.isFinite(kAvg) && kAvg > 0 ? kAvg : null
  const loggedDays = Number.isFinite(Number(logs.loggedDaysCount)) ? Number(logs.loggedDaysCount) : null

  const targetProtein = Number(prescribedTargets?.proteinGrams) || null
  const targetKcal = Number(prescribedTargets?.targetKcal) || null

  const pRatio =
    loggedProtein != null && targetProtein != null
      ? Math.min(100, Math.round((loggedProtein / targetProtein) * 100))
      : null

  const kRatio =
    loggedKcal != null && targetKcal != null
      ? Math.min(100, Math.round((loggedKcal / targetKcal) * 100))
      : null

  const overallScore =
    pRatio != null && kRatio != null ? Math.round(pRatio * 0.6 + kRatio * 0.4) : null

  let rating = 'ثبت نشده'
  let colorTone = 'neutral'

  if (overallScore != null) {
    if (overallScore >= 85) {
      rating = 'عالی و پیوسته'
      colorTone = 'emerald'
    } else if (overallScore >= 70) {
      rating = 'مطلوب با نوسان'
      colorTone = 'amber'
    } else {
      rating = 'نیاز به پیگیری مربی'
      colorTone = 'rose'
    }
  }

  return {
    loggedProtein,
    loggedKcal,
    loggedDays,
    pRatio,
    kRatio,
    overallScore,
    rating,
    colorTone,
  }
}

export function buildUTurnRecoveryPlan({ surplusKcal = 500, missedMeals = [], notes = '' } = {}) {
  const sNum = Math.max(0, Number(surplusKcal) || 0)
  const dailyOffset = Math.min(300, Math.round(sNum / 2))

  return {
    surplusKcal: sNum,
    waterRecommendationLiters: 3.5,
    caloricOffsetAdvice: `کسر ملایم ${dailyOffset} کیلوکالری از کربوهیدرات در ۲ روز آینده بدون گرسنگی افراطی`,
    steps: [
      {
        id: 'no_starve',
        title: 'هرگز وعده غذایی را حذف نکنید',
        desc: 'گرسنگی کشیدن بعد از پرخوری باعث افت شدید قند خون و دور باطل پرخوری عصبی در شب بعد می‌شود.',
      },
      {
        id: 'hydration_flush',
        title: 'افزایش آبرسانی و کاهش سدیم',
        desc: 'نوشیدن حداقل ۳.۵ لیتر آب به همراه لیموترش جهت دفع احتباس آب ناشی از کربوهیدرات و نمک اضافی.',
      },
      {
        id: 'protein_anchor',
        title: 'ثابت نگه داشتن سقف پروتئین',
        desc: 'دریافت پروتئین بالا در وعده صبحانه و ناهار جهت ایجاد سیری پایدار و محافظت از بافت عضلانی.',
      },
      {
        id: 'light_movement',
        title: 'پیاده‌روی ریکاوری ۴۵ دقیقه‌ای',
        desc: 'فعالیت هوازی سبک و غیرفرسایشی برای افزایش حساسیت به انسولین و تخلیه گلیکوژن اضافی.',
      },
    ],
    motivationalNudge:
      'یک روز خارج از برنامه پیشرفت تو رو از بین نمی‌بره، به شرطی که امروز بلافاصله طبق پلن مربی برگردی!',
  }
}

export const CRAVING_SMART_SWAPS = [
  {
    id: 'sweet_chocolate',
    title: 'هوس شکلات و نوتلا',
    craving: 'نوتلا، شکلات شیری و شیرینی‌جات خامه‌ای',
    healthySwap: 'ماست یونانی پرپروتئین + پودر کاکائو تلخ خالص + چند قطره استویا یا نصف قاشق عسل',
    savedKcal: '۳۵۰ kcal',
    proteinBoost: '+۱۵g پروتئین',
    tip: 'منیزیم موجود در کاکائو تلخ نیاز فیزیولوژیک مغز به شکلات را فورا برطرف می‌کند.',
  },
  {
    id: 'salty_chips',
    title: 'هوس چیپس و تنقلات ترد نمکی',
    craving: 'چیپس روغنی، پفک و آجیل‌های بوداده پرنمک',
    healthySwap: 'پاپ‌کورن بدون روغن خانگی با ادویه پاپریکا و آویشن، یا خلال خیار و هویج با حمص',
    savedKcal: '۲۸۰ kcal',
    proteinBoost: 'سیرکننده و فیبردار',
    tip: 'بافت ترد و ادویه‌جات طبیعی مغز را فریب می‌دهند و کالری را زیر ۱۰۰ نگه می‌دارند.',
  },
  {
    id: 'fastfood_pizza',
    title: 'هوس پیتزا و فست‌فود',
    craving: 'پیتزای پپرونی تجاری یا همبرگر چرب با سس مایونز',
    healthySwap: 'پیتزا با نان تافتون سبوس‌دار، سینه مرغ گریل، پنیر موزارلا کم‌چرب و قارچ فراوان',
    savedKcal: '۵۰۰ kcal',
    proteinBoost: '+۳۸g پروتئین خالص',
    tip: 'از سس خردل و پوره گوجه‌فرنگی خانگی به جای مایونز استفاده کنید.',
  },
  {
    id: 'crispy_fries',
    title: 'هوس سیب‌زمینی سرخ‌کرده',
    craving: 'سیب‌زمینی سرخ‌شده غوطه‌ور در روغن رستورانی',
    healthySwap: 'سیب‌زمینی خلالی برشته در ایرفرایر با ۱ قاشق چای‌خوری روغن زیتون و رزماری',
    savedKcal: '۲۴۰ kcal',
    proteinBoost: 'حفظ پتاسیم طبیعی',
    tip: 'نشاسته مقاوم سیب‌زمینی تنوری شاخص گلیسمی بسیار پایین‌تری دارد.',
  },
  {
    id: 'sugary_drinks',
    title: 'هوس نوشابه و شیک‌های شکری',
    craving: 'نوشابه گازدار قندی، آبمیوه‌های صنعتی پاکتی',
    healthySwap: 'آب گازدار (سودا) سرد با تکه‌های لیموترش تازه، چند برگ نعناع و یخ فراوان',
    savedKcal: '۱۸۰ kcal',
    proteinBoost: 'صفر قند افزوده',
    tip: 'گاز کربنیک حس رضایت نوشابه را القا می‌کند بدون اینکه حتی یک گرم قند وارد بدن کند.',
  },
]

export const DEFAULT_HEALTHY_RECIPES = [
  {
    id: 'rec_protein_oats',
    title: 'اوتمیل پروتئینی کره بادام‌زمینی و موز',
    mealCategory: 'breakfast',
    prepTime: '۱۰ دقیقه',
    cookTime: '۵ دقیقه',
    difficulty: 'ساده',
    kcal: 420,
    protein: 34,
    carbs: 52,
    fat: 9,
    ingredients: [
      { name: 'جو دوسر پرک', amount: '۶۰ گرم', kcal: 220, protein: 8, carbs: 40, fat: 3 },
      { name: 'پودر پروتئین وی', amount: '۱ اسکوپ (۳۰ گرم)', kcal: 120, protein: 24, carbs: 2, fat: 1 },
      { name: 'شیر کم‌چرب یا شیر بادام', amount: '۱ لیوان', kcal: 80, protein: 2, carbs: 10, fat: 5 },
    ],
    instructions: [
      'جو دوسر را با شیر روی حرارت ملایم به مدت ۵ دقیقه بجوشانید تا لعاب بیندازد.',
      'حرارت را خاموش کنید و اجازه دهید کمی خنک شود (داغ بودن وی پروتئین را لخته می‌کند).',
      'پودر وی را اضافه کرده و کاملاً مخلوط کنید و با برش‌های موز و دارچین تزئین کنید.',
    ],
    coachTip: 'یک صبحانه عالی برای روزهای تمرینی با آزادسازی پیوسته گلیکوژن در طول تمرین.',
  },
  {
    id: 'rec_grilled_chicken_bowl',
    title: 'بول فیله مرغ رژیمی با کینوا و سبزیجات بخارپز',
    mealCategory: 'lunch',
    prepTime: '۱۵ دقیقه',
    cookTime: '۲۰ دقیقه',
    difficulty: 'متوسط',
    kcal: 510,
    protein: 52,
    carbs: 48,
    fat: 10,
    ingredients: [
      { name: 'فیله سینه مرغ', amount: '۲۰۰ گرم', kcal: 260, protein: 46, carbs: 0, fat: 4 },
      { name: 'کینوا پخته شده', amount: '۱۵۰ گرم', kcal: 180, protein: 6, carbs: 32, fat: 3 },
      { name: 'کلم بروکلی و قارچ', amount: '۱۵۰ گرم', kcal: 70, protein: 4, carbs: 16, fat: 3 },
    ],
    instructions: [
      'فیله‌های مرغ را با آبلیمو، فلفل سیاه، پاپریکا و زعفران به مدت نیم ساعت مزه‌دار کنید.',
      'روی گریل چدنی بدون روغن با حرارت متوسط هر طرف را ۶ دقیقه بپزید.',
      'کینوا را در کنار بروکلی و قارچ بخارپز در ظرف بچینید و مرغ گریل را روی آن اسلایس کنید.',
    ],
    coachTip: 'نسبت عالی پروتئین به کالری برای فاز کات و حفظ حجم خالص عضلانی.',
  },
  {
    id: 'rec_salmon_sweet_potato',
    title: 'سالمون تنوری معطر با سیب‌زمینی شیرین',
    mealCategory: 'dinner',
    prepTime: '۱۰ دقیقه',
    cookTime: '۲۵ دقیقه',
    difficulty: 'ساده',
    kcal: 460,
    protein: 40,
    carbs: 35,
    fat: 16,
    ingredients: [
      { name: 'فیله سالمون تازه', amount: '۱۸۰ گرم', kcal: 320, protein: 36, carbs: 0, fat: 15 },
      { name: 'سیب‌زمینی شیرین یا پخته', amount: '۱۵۰ گرم', kcal: 140, protein: 4, carbs: 35, fat: 1 },
    ],
    instructions: [
      'فر را روی دمای ۱۹۰ درجه سانتی‌گراد گرم کنید.',
      'روی فیله سالمون کمی نمک دریایی، سیر رنده شده و شوید خشک بپاشید.',
      'به همراه برش‌های سیب‌زمینی به مدت ۲۰ تا ۲۵ دقیقه در فر بپزید.',
    ],
    coachTip: 'منبع بی‌نظیر اسیدهای چرب امگا ۳ برای ریکاوری عضلانی و کاهش التهاب مفصلی.',
  },
]

export const MOTIVATION_NUDGE_TEMPLATES = [
  {
    id: 'log_reminder',
    category: 'یادآوری لاگ',
    title: 'یادآوری ثبت وعده ناهار و میان‌وعده',
    text: 'سلام قهرمان! ثبت دقیق وعده‌های امروزت رو فراموش نکن؛ اعداد دقیق کلید رسیدن به هدف بدنی‌ته.',
  },
  {
    id: 'consistency_praise',
    category: 'پیام انگیزشی',
    title: 'تشویق استمرار و ثبت پیوسته',
    text: 'پایبندی عالی به برنامه این هفته‌ت رو دیدم، عالی پیش رفتی! حفظ همین نظم تو رو از ۹۰٪ بقیه جلو می‌ندازه.',
  },
  {
    id: 'hydration_nudge',
    category: 'آبرسانی',
    title: 'تلنگر نوشیدن آب روزانه',
    text: 'یادآوری مربی: آب کافی سوخت چربی‌سوزی و ریکاوریته. همین الان یک لیوان آب خنک بنوش!',
  },
  {
    id: 'slip_recovery',
    category: 'دوربرگردون',
    title: 'آرامش بعد از خارج شدن از رژیم',
    text: 'اصلا نگران اضافه کالری دیروز نباش! مسیر بدنسازی یک ماراتنه؛ از همین وعده برگرد روی رژیم اصلیت.',
  },
]
