// Pure derived shortcuts, biometrics snapshot, proactive cards, and weekly brief for useAiAssistant.
import { t } from '@shared/lib/i18n/i18n.js'
import { AI_SHORTCUTS } from './assistant-prompt-bank.js'
import { extractUserBiometricContext } from './assistant-engine.js'

export const ENGINE_FEATURES = [
  {
    icon: 'sparkles',
    title: 'تحلیل برنامه تمرینی و روند پیشرفت',
    desc: 'مقایسهٔ حجم ست‌ها، وزنهٔ هر حرکت و روند پیشرفت شما در هفته‌های اخیر.',
  },
  {
    icon: 'utensils',
    title: 'راهنمای تغذیه هم‌راستا با کالری روز',
    desc: 'بررسی وعده‌های ثبت‌شده، پروتئین روزانه و پیشنهاد جانشین برای باقی روز.',
  },
  {
    icon: 'shield',
    title: 'نکات فرم و پیشگیری از آسیب',
    desc: 'ریتم تنفس، زاویهٔ مفاصل و حرکت جایگزین وقتی دستگاه باشگاه اشغال است.',
  },
  {
    icon: 'clock',
    title: 'همگام با تایمر استراحت و یادداشت روز',
    desc: 'پاسخ کوتاه وسط ست، ذخیرهٔ نکته در یادداشت روز و پین آن بالای صفحه.',
  },
]

export function buildPrimaryShortcuts() {
  return ['exercise_swap', 'workout_plan', 'calorie_report', 'current_program_analysis'].map(id => {
    const sc = AI_SHORTCUTS.find(shortcut => shortcut.id === id)
    return {
      ...sc,
      titleFa: sc.label,
      descFa: sc.desc,
      promptFa: sc.prompt,
    }
  })
}

export function buildLiveWorkoutShortcuts(currentExName) {
  return [
    {
      id: 'swaps_now',
      icon: 'swap',
      badge: 'تعویض فوری',
      titleFa: 'حرکت جایگزین فوری',
      descFa: 'دمبل و دستگاه آزاد هم‌عضله',
      promptFa: currentExName ? `دستگاه ${currentExName} در باشگاه اشغال است، جایگزین سریع با دمبل یا هالتر پیشنهاد بده.` : 'دستگاه فعلی اشغال است، حرکت جایگزین پیشنهاد بده.'
    },
    {
      id: 'form_cue',
      icon: 'bolt',
      badge: 'نکات فرم',
      titleFa: 'نکات تنفس و فرم اجرا',
      descFa: 'ریتم تنفس و زاویه مفاصل',
      promptFa: currentExName ? `بهترین ریتم تنفس و نکات طلایی فرم برای اجرای ${currentExName} چیست؟` : 'نکات ریتم تنفس و فرم اجرای حرکت فعلی را بگو.'
    },
    {
      id: 'joint_pain',
      icon: 'shield',
      badge: 'ضد آسیب',
      titleFa: 'احساس درد یا ناراحتی در مفصل',
      descFa: 'اصلاح زاویه حرکت و ایمنی',
      promptFa: currentExName ? `حین زدن ${currentExName} در مفاصل احساس درد دارم، علت و تعدیل زاویه را توضیح بده.` : 'حین زدن حرکت در مفصل احساس درد دارم، علت چیست؟'
    },
    {
      id: 'drop_set',
      icon: 'flame',
      badge: 'ست آخر',
      titleFa: 'راهنمای ست دراپ یا کاهش وزن',
      descFa: 'تخلیه فیبر عضلانی و پمپاژ',
      promptFa: 'چطور ست آخر حرکت را به روش دراپ‌ست با حداکثر پمپاژ عضلانی اجرا کنم؟'
    }
  ]
}

export function buildLiveBiometrics(S) {
  try {
    const bio = extractUserBiometricContext(S) || {}
    const workouts = Array.isArray(S?.workouts) ? S.workouts : []
    let daysSinceLastWorkout = null
    let lastWorkoutTitle = null
    if (workouts.length > 0) {
      const sorted = [...workouts]
        .filter(w => w?.date || w?.ts)
        .sort((a, b) => (Date.parse(b.date || '') || b.ts || 0) - (Date.parse(a.date || '') || a.ts || 0))
      if (sorted.length > 0) {
        const latestMs = Date.parse(sorted[0].date || '') || sorted[0].ts
        if (Number.isFinite(latestMs)) {
          daysSinceLastWorkout = Math.max(0, Math.floor((Date.now() - latestMs) / 86400000))
        }
        lastWorkoutTitle = sorted[0].name || sorted[0].title || null
      }
    }
    return {
      battery: bio.battery ?? null,
      sleepHours: bio.sleepHours ?? null,
      stress: bio.stress ?? null,
      hrv: bio.hrv ?? null,
      steps: bio.steps ?? null,
      daysSinceLastWorkout,
      lastWorkoutTitle,
    }
  } catch {
    return { battery: null, sleepHours: null, stress: null, hrv: null, steps: null, daysSinceLastWorkout: null, lastWorkoutTitle: null }
  }
}

export function buildProactiveCards(liveBiometrics, isFa, formatDigits) {
  const cards = []
  if (liveBiometrics.battery !== null && liveBiometrics.battery < 50) {
    cards.push({
      id: 'proactive_low_battery',
      tone: 'amber',
      title: isFa ? `آمادگی امروز پایین است (${formatDigits(liveBiometrics.battery)}٪)` : `Low readiness today (${liveBiometrics.battery}%)`,
      subtitle: t("Want me to dial back today’s training volume?"),
      prompt: isFa ? `باتری ریکاوری من امروز ${liveBiometrics.battery} درصد است. چطور تمرین امروز را سبک‌تر و بهینه تنظیم کنم؟` : `My readiness is ${liveBiometrics.battery}% today. How should I adjust my workout?`,
    })
  } else if (liveBiometrics.sleepHours !== null && liveBiometrics.sleepHours < 6.5) {
    cards.push({
      id: 'proactive_low_sleep',
      tone: 'indigo',
      title: isFa ? `خواب دیشب کوتاه بود (${formatDigits(liveBiometrics.sleepHours)} ساعت)` : `Short sleep last night (${liveBiometrics.sleepHours}h)`,
      subtitle: t("Adjust training intensity and caffeine timing"),
      prompt: isFa ? `دیشب فقط ${liveBiometrics.sleepHours} ساعت خوابیدم. امروز با چه شدتی تمرین کنم و کافئین چطور مصرف کنم؟` : `I only slept ${liveBiometrics.sleepHours}h last night. How should I adjust training and caffeine today?`,
    })
  }
  if (liveBiometrics.stress !== null && Number(liveBiometrics.stress) >= 4) {
    cards.push({
      id: 'proactive_high_stress',
      tone: 'rose',
      title: isFa ? `استرس امروز بالا ثبت شده (${formatDigits(liveBiometrics.stress)} از ۵)` : `High stress logged today (${liveBiometrics.stress}/5)`,
      subtitle: t("CNS-friendly workout & stress recovery plan"),
      prompt: isFa ? `سطح استرس من امروز ${liveBiometrics.stress} از ۵ است. چطور تمرین و ریکاوری امروز را تنظیم کنم که به سیستم عصبی فشار نیاید؟` : `My stress today is ${liveBiometrics.stress}/5. How should I adapt today's training and recovery to protect my CNS?`,
    })
  }
  if (liveBiometrics.daysSinceLastWorkout !== null && liveBiometrics.daysSinceLastWorkout >= 4) {
    cards.push({
      id: 'proactive_comeback',
      tone: 'emerald',
      title: isFa ? `${formatDigits(liveBiometrics.daysSinceLastWorkout)} روز از آخرین تمرین گذشته` : `${liveBiometrics.daysSinceLastWorkout} days since last workout`,
      subtitle: t("Low-DOMS return-to-training session"),
      prompt: isFa ? `${liveBiometrics.daysSinceLastWorkout} روز است تمرین نکرده‌ام. یک جلسه بازگشت هوشمند با حجم کنترل‌شده و بدون کوفتگی شدید برایم بچین.` : `It has been ${liveBiometrics.daysSinceLastWorkout} days since my last workout. Build a smart low-DOMS comeback session.`,
    })
  }
  return cards.slice(0, 2)
}

export function buildWeeklyBrief(S, isFa) {
  const workouts = Array.isArray(S?.workouts) ? S.workouts : []
  const now = Date.now()
  const recent = workouts.filter(w => {
    const ms = Date.parse(w?.date || '') || w?.ts
    return Number.isFinite(ms) && now - ms >= 0 && now - ms <= 7 * 86400000
  })
  if (recent.length === 0) return null
  let totalSets = 0
  for (const w of recent) {
    const exs = Array.isArray(w?.exercises) ? w.exercises : []
    for (const ex of exs) {
      const sets = Array.isArray(ex?.sets) ? ex.sets : []
      totalSets += sets.filter(s => s && s.done !== false && (Number(s.reps) > 0 || Number(s.w) > 0)).length
    }
  }
  return {
    sessions: recent.length,
    totalSets,
    prompt: isFa
      ? `گزارش هفتگی مربی برای من بساز: در ۷ روز اخیر ${recent.length} جلسه تمرین (${totalSets} ست کاری) ثبت کرده‌ام. نقاط قوت، ریسک خستگی و تمرکز هفته آینده‌ام را دقیق بگو.`
      : `Give me my weekly coach brief: I logged ${recent.length} sessions (${totalSets} working sets) in the last 7 days. Summarize strengths, fatigue risk, and next week's focus.`,
  }
}
