// Eating Pattern, Eating Safety (SCOFF), and Well-Being (WHO-5) Evaluation Model

export const EATING_PATTERN_QUESTIONS = [
  {
    id: 'anxious_resist',
    title: 'وقتی مضطرب یا عصبی هستم، می‌توانم در برابر غذا خوردن مقاومت کنم.',
    category: 'emotional',
    icon: 'activity',
  },
  {
    id: 'depressed_resist',
    title: 'وقتی افسرده یا گرفته هستم، می‌توانم در برابر غذا خوردن مقاومت کنم.',
    category: 'emotional',
    icon: 'heart',
  },
  {
    id: 'angry_resist',
    title: 'وقتی عصبانی یا تحریک‌پذیر هستم، می‌توانم در برابر غذا خوردن مقاومت کنم.',
    category: 'emotional',
    icon: 'flame',
  },
  {
    id: 'weekend_control',
    title: 'می‌توانم در روزهای آخر هفته غذا خوردن خود را کنترل کنم.',
    category: 'situational',
    icon: 'calendar',
  },
  {
    id: 'party_resist',
    title: 'حتی وقتی در یک مهمانی هستم، می‌توانم در برابر غذا خوردن مقاومت کنم.',
    category: 'situational',
    icon: 'users',
  },
  {
    id: 'social_pressure_resist',
    title: 'حتی وقتی دیگران مرا برای غذا خوردن تحت فشار قرار می‌دهند، می‌توانم در برابر آن مقاومت کنم.',
    category: 'social',
    icon: 'shield',
  },
  {
    id: 'fatigued_resist',
    title: 'وقتی از نظر جسمی خسته و بی‌حال هستم، می‌توانم در برابر غذا خوردن مقاومت کنم.',
    category: 'physiological',
    icon: 'batteryCharging',
  },
  {
    id: 'tv_resist',
    title: 'وقتی تلویزیون تماشا می‌کنم، می‌توانم در برابر غذا خوردن مقاومت کنم.',
    category: 'habitual',
    icon: 'tv',
  },
]

export const EATING_SAFETY_QUESTIONS = [
  {
    id: 'vomit_after_full',
    title: 'آیا خودتان را عمداً به دلیل اینکه احساس می‌کنید بیش از حد سیر شده‌اید، وادار به استفراغ می‌کنید؟',
    description: 'پاک‌سازی عمدی پس از وعده غذایی',
  },
  {
    id: 'lost_control',
    title: 'آیا نگران هستید که کنترل خود را بر میزان غذا خوردن از دست داده‌اید؟',
    description: 'نگرانی شدید درباره کنترل تکانه‌ها',
  },
  {
    id: 'body_dysmorphia',
    title: 'آیا خودتان را چاق می‌دانید، در حالی که دیگران می‌گویند بیش از حد لاغر هستید؟',
    description: 'تفاوت درک ذهنی با واقعیت ظاهری',
  },
  {
    id: 'food_dominates_life',
    title: 'آیا احساس می‌کنید غذا بر جنبه‌های مختلف زندگی شما مسلط شده یا همه جنبه‌های زندگی شما را تحت تأثیر قرار می‌دهد؟',
    description: 'اشتغال ذهنی مداوم با غذا و وزن',
  },
]

export const WELLBEING_QUESTIONS = [
  {
    id: 'cheerful',
    title: 'در دو هفته اخیر احساس شادابی و روحیه خوب داشته‌ام.',
  },
  {
    id: 'calm',
    title: 'احساس آرامش و آسودگی خیال داشته‌ام.',
  },
  {
    id: 'active',
    title: 'احساس سرزندگی و پرانرژی بودن داشته‌ام.',
  },
  {
    id: 'rested',
    title: 'با احساس تازگی و رفع خستگی از خواب بیدار شده‌ام.',
  },
  {
    id: 'interested',
    title: 'زندگی روزمره‌ام سرشار از چیزهای جالب و مورد علاقه‌ام بوده است.',
  },
]

export function getEatingPatternTier(percentage) {
  if (percentage >= 70) {
    return {
      tier: 'strong',
      labelFa: 'کنترل قوی و پایدار',
      color: 'emerald',
      descriptionFa: 'شما در مهار تکانه‌ها و پرخوری در شرایط مختلف مهارت بالایی دارید.',
    }
  }
  if (percentage >= 40) {
    return {
      tier: 'moderate',
      labelFa: 'متوسط و قابل بهبود',
      color: 'amber',
      descriptionFa: 'در برخی موقعیت‌ها کنترل دارید، اما در مواجهه با هیجانات ممکن است لغزش داشته باشید.',
    }
  }
  return {
    tier: 'vulnerable',
    labelFa: 'نیاز به توجه و تمرین',
    color: 'rose',
    descriptionFa: 'غذا خوردن هیجانی و موقعیتی روی برنامه شما اثر قابل توجهی می‌گذارد.',
  }
}

export function getWellbeingTier(percentage) {
  if (percentage >= 70) {
    return {
      tier: 'high',
      labelFa: 'بهزیستی عالی و پرانرژی',
      color: 'emerald',
    }
  }
  if (percentage >= 45) {
    return {
      tier: 'moderate',
      labelFa: 'بهزیستی مطلوب و متعادل',
      color: 'amber',
    }
  }
  return {
    tier: 'low',
    labelFa: 'خستگی و افت انرژی روحی',
    color: 'rose',
  }
}

export function calculateEatingPatternScore(answers = {}) {
  const values = EATING_PATTERN_QUESTIONS.map(q => {
    const val = Number(answers[q.id])
    return isNaN(val) ? 0 : Math.min(10, Math.max(0, val))
  })

  const total = values.reduce((sum, v) => sum + v, 0)
  const maxPossible = EATING_PATTERN_QUESTIONS.length * 10
  const percentage = Math.round((total / maxPossible) * 100)
  const average = Number((total / EATING_PATTERN_QUESTIONS.length).toFixed(1))
  const tierInfo = getEatingPatternTier(percentage)

  return {
    percentage,
    average,
    total,
    maxPossible,
    ...tierInfo,
  }
}

export function calculateEatingSafetyScore(answers = {}) {
  const yesCount = EATING_SAFETY_QUESTIONS.reduce((count, q) => {
    return answers[q.id] === true ? count + 1 : count
  }, 0)

  const isRisk = yesCount >= 2
  return {
    yesCount,
    isRisk,
    labelFa: isRisk ? 'نیاز به ارزیابی تخصصی‌تر' : 'ایمن و بدون علامت پرخطر',
    color: isRisk ? 'rose' : 'emerald',
    descriptionFa: isRisk
      ? 'نشانه‌هایی از رفتار هیجانی با غذا دیده می‌شود. همراهی مشاور تغذیه برای شما مفید است.'
      : 'نشانه‌ای از رفتارهای مخاطره‌آمیز در کنترل غذا گزارش نشده است.',
  }
}

export function calculateWellbeingScore(answers = {}) {
  const values = WELLBEING_QUESTIONS.map(q => {
    const val = Number(answers[q.id])
    return isNaN(val) ? 0 : Math.min(10, Math.max(0, val))
  })

  const total = values.reduce((sum, v) => sum + v, 0)
  const maxPossible = WELLBEING_QUESTIONS.length * 10
  const percentage = Math.round((total / maxPossible) * 100)
  const tierInfo = getWellbeingTier(percentage)

  return {
    percentage,
    total,
    maxPossible,
    ...tierInfo,
  }
}

export function isAssessmentComplete(data = {}) {
  if (!data) return false
  const { pattern = {}, safety = {}, wellbeing = {} } = data

  const patternDone = EATING_PATTERN_QUESTIONS.every(q => pattern[q.id] !== undefined && pattern[q.id] !== null)
  const safetyDone = EATING_SAFETY_QUESTIONS.every(q => typeof safety[q.id] === 'boolean')
  const wellbeingDone = WELLBEING_QUESTIONS.every(q => wellbeing[q.id] !== undefined && wellbeing[q.id] !== null)

  return patternDone && safetyDone && wellbeingDone
}
