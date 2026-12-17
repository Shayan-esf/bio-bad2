import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

/**
 * Builds sample timeline events for presenter/sample dev mode (filtered up to `now`).
 */
export function buildSampleTimelineEvents(now = Date.now()) {
  const d = new Date(now)
  const at = (h, m, dayOffset = 0) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate() + dayOffset, h, m, 0, 0).getTime()

  const candidates = [
    {
      id: 'sample-sleep',
      kind: 'sleep',
      titleFa: 'پایان خواب شبانه',
      titleEn: 'Sleep Completed',
      at: at(7, 30, d.getHours() < 8 ? -1 : 0),
      factsFa: ['۷ ساعت و ۴۵ دقیقه', 'امتیاز ۸۸٪'],
      factsEn: ['7h 45m', 'Score 88%'],
    },
    {
      id: 'sample-walk',
      kind: 'walk',
      titleFa: 'پیاده‌روی صبحگاهی',
      titleEn: 'Morning Walk',
      at: at(8, 40),
      factsFa: ['۱٬۸۴۰ قدم', '۱٫۳ کیلومتر'],
      factsEn: ['1,840 steps', '1.3 km'],
    },
    {
      id: 'sample-meal-1',
      kind: 'calories',
      titleFa: 'صبحانه ثبت شد',
      titleEn: 'Breakfast Logged',
      at: at(9, 20),
      factsFa: ['۴۲۰ کیلوکالری', 'پروتئین ۲۴ گرم'],
      factsEn: ['420 kcal', '24g protein'],
    },
    {
      id: 'sample-workout-1',
      kind: 'workout',
      titleFa: 'تمرین بدنسازی — بالاتنه',
      titleEn: 'Upper Body Strength',
      at: at(11, 15),
      factsFa: ['۴۲ دقیقه', '۳۱۰ کیلوکالری'],
      factsEn: ['42 min', '310 kcal'],
    },
    {
      id: 'sample-meal-2',
      kind: 'calories',
      titleFa: 'ناهار ثبت شد',
      titleEn: 'Lunch Logged',
      at: at(13, 15),
      factsFa: ['۶۸۰ کیلوکالری', 'پروتئین ۴۵ گرم'],
      factsEn: ['680 kcal', '45g protein'],
    },
    {
      id: 'sample-hr-peak',
      kind: 'heart',
      titleFa: 'اوج ضربان قلب امروز',
      titleEn: 'Peak Heart Rate',
      at: at(16, 40),
      factsFa: ['۱۴۲ bpm', 'فعالیت قلبی'],
      factsEn: ['142 bpm', 'Cardio zone'],
    },
  ]

  return candidates.filter((ev) => ev.at <= now).sort((a, b) => b.at - a.at)
}

/**
 * Merges backend timeline events with local store (S) & live telemetry events
 * for `today` without fabricating missing data.
 */
export function mergeHealthTimelineEvents({
  backendEvents = [],
  S = null,
  telemetry = null,
  today = '',
  sampleMode = false,
  now = Date.now(),
}) {
  if (sampleMode && backendEvents.length === 0) {
    return buildSampleTimelineEvents(now)
  }

  const merged = []
  const seen = new Set()

  const push = (ev) => {
    if (!ev || !ev.at || ev.at > now) return
    const key = ev.id || `${ev.kind}:${Math.round(ev.at / 60000)}`
    if (seen.has(key)) return
    seen.add(key)
    merged.push(ev)
  }

  for (const ev of backendEvents) push(ev)

  // Local workouts logged today in S.sessions
  const sessions = Array.isArray(S?.sessions) ? S.sessions : []
  for (const sess of sessions) {
    const rawTs = sess.endedAt ?? sess.completedAt ?? sess.at
    const ts = typeof rawTs === 'number' ? rawTs : Date.parse(rawTs || '')
    if (!Number.isFinite(ts) || ts <= 0) continue
    const d = new Date(ts)
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    if (today && iso !== today) continue
    const mins = Number(sess.durationMinutes ?? sess.minutes) || (sess.durationSec ? Math.round(sess.durationSec / 60) : 0)
    const kcal = Number(sess.kcal ?? sess.calories) || 0
    const factsFa = []
    const factsEn = []
    if (mins > 0) {
      factsFa.push(`${toPersianDigits(Math.round(mins))} دقیقه`)
      factsEn.push(`${Math.round(mins)} min`)
    }
    if (kcal > 0) {
      factsFa.push(`${toPersianDigits(Math.round(kcal))} کیلوکالری`)
      factsEn.push(`${Math.round(kcal)} kcal`)
    }
    const label = sess.routineName || sess.title || sess.name
    push({
      id: sess.id ? `app-ex:${sess.id}` : undefined,
      kind: 'workout',
      titleFa: label ? `تمرین ${label}` : 'تمرین ثبت‌شده',
      titleEn: label ? `Workout: ${label}` : 'Logged Workout',
      at: ts,
      factsFa,
      factsEn,
    })
  }

  // Local meals logged today in S.calorieLogs[today]
  const meals = Array.isArray(S?.calorieLogs?.[today]) ? S.calorieLogs[today] : []
  for (const meal of meals.slice(0, 6)) {
    const rawTs = meal.at ?? meal.createdAt
    const ts = typeof rawTs === 'number' ? rawTs : Date.parse(rawTs || '')
    if (!Number.isFinite(ts) || ts <= 0) continue
    const kcal = Number(meal.kcal ?? meal.calories) || 0
    if (kcal <= 0) continue
    const prot = Number(meal.protein ?? meal.p) || 0
    const factsFa = [`${toPersianDigits(Math.round(kcal))} کیلوکالری`]
    const factsEn = [`${Math.round(kcal)} kcal`]
    if (prot > 0) {
      factsFa.push(`پروتئین ${toPersianDigits(Math.round(prot))} گرم`)
      factsEn.push(`${Math.round(prot)}g protein`)
    }
    push({
      id: meal.id ? `meal:${meal.id}` : undefined,
      kind: 'calories',
      titleFa: meal.nameFa || meal.name || 'وعده ثبت‌شده',
      titleEn: meal.nameEn || meal.name || 'Meal Logged',
      at: ts,
      factsFa,
      factsEn,
    })
  }

  // Notable phone/watch step milestone if not already emitted by backend
  if (telemetry?.steps?.hasData && telemetry.steps.steps >= 5000 && !merged.some((e) => e.kind === 'walk')) {
    const goal = telemetry.steps.goal || 10000
    const hitGoal = telemetry.steps.steps >= goal
    push({
      id: `steps:${today}`,
      kind: 'walk',
      titleFa: hitGoal ? 'تکمیل هدف گام روزانه' : 'تحرک و پیاده‌روی امروز',
      titleEn: hitGoal ? 'Daily Step Goal Reached' : 'Daily Steps Milestone',
      at: now,
      factsFa: [`${toPersianDigits(telemetry.steps.steps.toLocaleString())} گام`],
      factsEn: [`${telemetry.steps.steps.toLocaleString()} steps`],
    })
  }

  return merged.sort((a, b) => b.at - a.at)
}

/**
 * Resolves the deterministic health status brief from backend response + local telemetry fallback.
 * Strictly rule-based (no AI).
 */
export function buildHealthAssistantSummary({ backendBrief = null, telemetry, S = null, isWeekly, isFa }) {
  const hasLocalVital = Boolean(
    telemetry?.sleep?.hasData ||
    telemetry?.heartRate?.hasData ||
    telemetry?.steps?.hasData ||
    telemetry?.bloodOxygen?.hasData ||
    telemetry?.skinTemperature?.hasData
  )

  if (backendBrief?.ok && (backendBrief.stateKey !== 'no_data' || !hasLocalVital)) {
    return {
      stateKey: backendBrief.stateKey,
      tone: backendBrief.tone || 'neutral',
      badge: isFa ? backendBrief.badgeFa : backendBrief.badgeEn,
      headline: isFa ? backendBrief.headlineFa : backendBrief.headlineEn,
      description: isFa ? backendBrief.descriptionFa : backendBrief.descriptionEn,
      chips: (backendBrief.chips || []).map((c) => ({
        id: c.id,
        label: isFa ? c.labelFa : c.labelEn,
        tone: c.tone || 'neutral',
      })),
      updatedAt: backendBrief.updatedAt || null,
    }
  }

  if (!hasLocalVital) {
    return {
      stateKey: 'no_data',
      tone: 'neutral',
      badge: isFa ? 'در انتظار داده' : 'Awaiting data',
      headline: isFa ? 'هنوز داده‌ای برای این بازه ثبت نشده است' : 'No readings recorded for this period yet',
      description: isFa
        ? 'با همگام‌سازی ساعت هوشمند یا ثبت فعالیت‌های روزانه، وضعیت آمادگی و شاخص‌های بدنت اینجا محاسبه می‌شود.'
        : 'Sync your wearable or log daily activity to compute your readiness and vital summary here.',
      chips: [],
      updatedAt: null,
    }
  }

  const sleepMinutes = telemetry?.sleep?.hasData ? telemetry.sleep.durationMinutes : null
  const sleepScore = telemetry?.sleep?.hasData ? telemetry.sleep.score : null
  const steps = telemetry?.steps?.hasData ? telemetry.steps.steps : null
  const stepsGoal = telemetry?.steps?.goal || Number(S?.goals?.activity?.steps ?? S?.goals?.steps) || 10000
  const hrv = telemetry?.hrv?.hasData ? telemetry.hrv.hrvMs : null
  const hrvBaseline = telemetry?.hrv?.baselineMs || 58
  const spo2 = telemetry?.bloodOxygen?.hasData ? telemetry.bloodOxygen.spo2 : null
  const tempDelta = telemetry?.skinTemperature?.hasData ? telemetry.skinTemperature.deltaCelsius : null

  const chips = []
  if (sleepMinutes != null) {
    const hrs = Math.floor(sleepMinutes / 60)
    const rem = sleepMinutes % 60
    const tFa = `${toPersianDigits(hrs)}:${toPersianDigits(String(rem).padStart(2, '0'))}`
    const tEn = `${hrs}:${String(rem).padStart(2, '0')}`
    chips.push({
      id: 'sleep',
      label: isFa ? `خواب: ${tFa}` : `Sleep: ${tEn}`,
      tone: sleepMinutes >= 420 ? 'good' : sleepMinutes >= 360 ? 'warning' : 'alert',
    })
  }
  if (steps != null) {
    chips.push({
      id: 'steps',
      label: isFa ? `گام: ${toPersianDigits(steps.toLocaleString())}` : `Steps: ${steps.toLocaleString()}`,
      tone: steps >= stepsGoal ? 'good' : steps >= stepsGoal * 0.6 ? 'info' : 'neutral',
    })
  }
  if (hrv != null) {
    chips.push({
      id: 'hrv',
      label: isFa ? `HRV: ${toPersianDigits(hrv)} ms` : `HRV: ${hrv} ms`,
      tone: hrv >= hrvBaseline ? 'good' : hrv >= hrvBaseline * 0.85 ? 'info' : 'warning',
    })
  }

  const lowSpo2 = spo2 != null && spo2 < 95
  const highTemp = tempDelta != null && Math.abs(tempDelta) >= 0.6
  const veryShortSleep = sleepMinutes != null && sleepMinutes < 330

  if (lowSpo2 || highTemp || veryShortSleep) {
    return {
      stateKey: 'attention',
      tone: 'alert',
      badge: isFa ? 'نیازمند توجه' : 'Needs attention',
      headline: isFa ? 'امروز بدنت به استراحت و ریکاوری بیشتری نیاز دارد' : 'Your body signals a need for extra rest today',
      description: lowSpo2
        ? (isFa ? 'اشباع اکسیژن خون پایین‌تر از ۹۵٪ ثبت شده؛ فشار تمرین امروز را سبک‌تر نگه دار.' : 'Blood oxygen dipped below 95%; keep today’s training light.')
        : highTemp
          ? (isFa ? 'انحراف دمای پوست نسبت به خط پایه افزایش داشته؛ امروز تمرین سبک و آب‌رسانی کافی پیشنهاد می‌شود.' : 'Skin temperature deviated from baseline; prioritize hydration and lighter intensity.')
          : (isFa ? 'مدت خواب کمتر از ۵ ساعت و نیم بوده؛ فشار تمرین امروز را کاهش بده.' : 'Sleep was under 5.5 hours; reduce training load today.'),
      chips,
      updatedAt: telemetry?.syncStatus?.healthConfig?.at || null,
    }
  }

  if ((hrv != null && hrv < hrvBaseline * 0.8) || (sleepMinutes != null && sleepMinutes < 405)) {
    return {
      stateKey: 'recovery_needed',
      tone: 'warning',
      badge: isFa ? 'ریکاوری متوسط' : 'Moderate recovery',
      headline: isFa ? 'آمادگی بدنت متوسط است؛ تمرین با شدت کنترل‌شده مناسب‌تر است' : 'Moderate readiness today — controlled intensity fits best',
      description: isFa
        ? 'مدت خواب یا تعادل HRV کمی پایین‌تر از حد مطلوب است؛ با گرم‌کردن کامل و شدت متوسط پیش برو.'
        : 'Sleep or HRV balance is slightly below target; stick to moderate effort.',
      chips,
      updatedAt: telemetry?.syncStatus?.healthConfig?.at || null,
    }
  }

  if ((sleepMinutes != null && sleepMinutes >= 420) || (sleepScore != null && sleepScore >= 80)) {
    const hrs = sleepMinutes != null ? Math.floor(sleepMinutes / 60) : null
    const mins = sleepMinutes != null ? sleepMinutes % 60 : null
    return {
      stateKey: 'optimal',
      tone: 'good',
      badge: isFa ? 'آماده فعالیت' : 'Ready to train',
      headline: isWeekly
        ? (isFa ? 'این هفته روند خواب و ریکاوری‌ات پایدار و رو به جلو بوده' : 'Strong weekly sleep and recovery consistency')
        : (isFa ? 'امروز بدنت ریکاوری خوبی داشته و آماده تمرین باکیفیت است' : 'Strong overnight recovery — ready for quality training'),
      description: hrs != null
        ? (isFa
            ? `دیشب ${toPersianDigits(hrs)} ساعت و ${toPersianDigits(mins)} دقیقه خواب داشتی و شاخص‌های حیاتی‌ات در تعادل هستند.`
            : `You logged ${hrs}h ${mins}m of sleep with balanced vital signs for today.`)
        : (isFa ? 'شاخص‌های زیستی در وضعیت مطلوب ثبت شده‌اند؛ می‌توانی طبق برنامه تمرین کنی.' : 'Vitals look optimal for your planned session.'),
      chips,
      updatedAt: telemetry?.syncStatus?.healthConfig?.at || null,
    }
  }

  return {
    stateKey: 'on_track',
    tone: 'info',
    badge: steps != null && steps >= stepsGoal ? (isFa ? 'هدف محقق شد' : 'Goal reached') : (isFa ? 'در مسیر خوب' : 'On track'),
    headline: isFa ? 'شاخص‌های ثبت‌شده تا این لحظه در محدوده طبیعی هستند' : 'Recorded metrics so far are within your normal range',
    description: steps != null
      ? (isFa ? `تا اینجا ${toPersianDigits(steps.toLocaleString())} گام ثبت شده است. برای تحلیل دقیق‌تر روی هر کارت ضربه بزن.` : `${steps.toLocaleString()} steps recorded so far. Tap any card for detailed charts.`)
      : (isFa ? 'داده‌های دریافت‌شده پایدارند؛ برای مشاهده جزئیات روی کارت هر شاخص ضربه بزن.' : 'Received vitals look steady; tap any metric card for details.'),
    chips,
    updatedAt: telemetry?.syncStatus?.healthConfig?.at || null,
  }
}
