import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { lastBW } from '../../../workout/lib/history/history.js'
import { calculateDayTotals } from '../../../nutrition/features/calories/calorie-model.js'
import { calculateMembershipStats } from '../../../membership/lib/membership-model.js'
import { hydrationOf } from '../../../nutrition/lib/hydration/hydration-model.js'
import { isAddonActive } from '../../../addons/lib/addon-store.js'
import { solarSessionReminder } from '../../../solar/lib/solar-model.js'

/**
 * Helper to get rule override if defined in rules array
 */
function getRule(rules = [], id) {
  return rules.find(r => r.id === id) || null
}

function interpolateText(str = '', vars = {}) {
  return str.replace(/\{(\w+)\}/g, (_, key) => vars[key] !== undefined ? vars[key] : `{${key}}`)
}

/**
 * Evaluates full state S and returns contextual real-time notifications for Today view.
 * Ordered by priority (lower number = higher importance).
 */
export function detectTodayEvents({
  S,
  today = todayISO(),
  currentHour = new Date().getHours(),
  todayRoutines = [],
  doneToday = null,
  todayName = '',
  rules = [],
}) {
  if (!S) return []

  const events = []

  /* -------------------------------------------------------------
   * 1. WORKOUT TODAY REMINDERS (Morning Motivation & Evening Golden Hour)
   * ------------------------------------------------------------- */
  const morningRule = getRule(rules, 'workout_today_morning')
  const eveningRule = getRule(rules, 'workout_today_evening')

  const hasMorning = morningRule ? morningRule.enabled : true
  const morningTriggerHour = morningRule?.triggerHour ?? 7

  const hasEvening = eveningRule ? eveningRule.enabled : true
  const eveningTriggerHour = eveningRule?.triggerHour ?? 17

  if (todayRoutines.length > 0 && !doneToday && !S?.active) {
    if (hasEvening && currentHour >= eveningTriggerHour) {
      events.push({
        id: 'workout_today_evening',
        category: 'workout',
        priority: 2,
        tone: eveningRule?.tone || 'purple',
        icon: eveningRule?.icon || 'bolt',
        titleFa: eveningRule?.titleFa || 'یادآوری تمرین امروز',
        titleEn: 'Today Workout Reminder',
        descFa: interpolateText(
          eveningRule?.descFa || `جلسه «{routineName}» هنوز انجام نشده؛ تمرین را تکمیل کنید.`,
          { routineName: todayName || 'برنامه امروز' }
        ),
        descEn: `Workout session "${todayName || 'Today Plan'}" is pending. Finish your workout before the day ends!`,
        actionLabelFa: eveningRule?.actionLabelFa || 'ورود به تمرین',
        actionLabelEn: 'Start Workout',
        actionType: 'workout',
      })
    } else if (hasMorning && currentHour >= morningTriggerHour && currentHour < 17) {
      events.push({
        id: 'workout_today_morning',
        category: 'workout',
        priority: 3,
        tone: morningRule?.tone || 'blue',
        icon: morningRule?.icon || 'figureStrength',
        titleFa: morningRule?.titleFa || 'برنامه تمرینی امروز',
        titleEn: 'Today Workout Ready',
        descFa: interpolateText(
          morningRule?.descFa || `نوبت اجرای جلسه «{routineName}» فرا رسیده است.`,
          { routineName: todayName || 'برنامه امروز' }
        ),
        descEn: `Today's session "${todayName || 'Today Plan'}" is scheduled and ready to crush.`,
        actionLabelFa: morningRule?.actionLabelFa || 'مشاهده برنامه',
        actionLabelEn: 'View Routine',
        actionType: 'workout',
      })
    }
  }

  /* -------------------------------------------------------------
   * 2. WORKOUT STREAK RISK & INACTIVITY RE-ENGAGEMENT
   * ------------------------------------------------------------- */
  const streakRule = getRule(rules, 'workout_streak_risk')
  const inactivityRule = getRule(rules, 'inactivity_reengagement')

  const allWorkouts = (S?.workouts || []).filter(w => w?.d && w.d <= today)
  if (allWorkouts.length > 0) {
    const lastWk = allWorkouts[allWorkouts.length - 1]
    const daysSinceWorkout = Math.floor(
      (new Date(today + 'T12:00:00') - new Date(lastWk.d + 'T12:00:00')) / (1000 * 60 * 60 * 24)
    )

    // Streak protection: if user worked out yesterday and hasn't worked out today after 18:00
    const hasStreak = streakRule ? streakRule.enabled : true
    const streakHour = streakRule?.triggerHour ?? 18
    if (hasStreak && daysSinceWorkout === 1 && !doneToday && currentHour >= streakHour) {
      events.push({
        id: 'workout_streak_risk',
        category: 'workout',
        priority: 2,
        tone: streakRule?.tone || 'amber',
        icon: streakRule?.icon || 'flame',
        titleFa: streakRule?.titleFa || 'خطر قطع استریک تمرین!',
        titleEn: 'Workout Streak at Risk!',
        descFa: streakRule?.descFa || 'برای حفظ رکورد استریک، جلسه امروز را قبل از پایان شب ثبت کنید.',
        descEn: 'Log today workout to protect your training streak from breaking.',
        actionLabelFa: streakRule?.actionLabelFa || 'ورود به تمرین',
        actionLabelEn: 'Save Streak',
        actionType: 'workout',
      })
    }

    // Inactivity churn prevention: user inactive for >= thresholdDays
    const hasInactivity = inactivityRule ? inactivityRule.enabled : true
    const thresholdDays = inactivityRule?.thresholdDays ?? 3
    if (hasInactivity && daysSinceWorkout >= thresholdDays && !doneToday) {
      events.push({
        id: 'inactivity_reengagement',
        category: 'workout',
        priority: 3,
        tone: inactivityRule?.tone || 'red',
        icon: inactivityRule?.icon || 'repeat',
        titleFa: inactivityRule?.titleFa || 'دلتنگ تمرینت شدیم!',
        titleEn: 'Come Back Strong!',
        descFa: interpolateText(
          inactivityRule?.descFa || `{days} روز از آخرین تمرین گذشته؛ با یک جلسه سبک دوباره شروع کنید.`,
          { days: toPersianDigits(daysSinceWorkout) }
        ),
        descEn: `It has been ${daysSinceWorkout} days since your last workout. A light session gets you right back on track.`,
        actionLabelFa: inactivityRule?.actionLabelFa || 'انتخاب تمرین سبک',
        actionLabelEn: 'Choose Routine',
        route: inactivityRule?.route || '/plan',
        actionType: 'route',
      })
    }
  }

  /* -------------------------------------------------------------
   * 3. SUBSCRIPTION REMARKETING & CONVERSION
   * ------------------------------------------------------------- */
  const subExpRule = getRule(rules, 'sub_expiring_soon')
  const hasSubExp = subExpRule ? subExpRule.enabled : true
  const subDaysLeft = S?.subscription?.daysLeft ?? 0
  const subTier = S?.subscription?.tier || 'basic'

  if (hasSubExp && (subTier === 'plus' || subTier === 'premium') && subDaysLeft > 0 && subDaysLeft <= (subExpRule?.thresholdDays ?? 4)) {
    const discountCode = subExpRule?.discountCode || 'BIO-PLUS-30'
    events.push({
      id: 'sub_expiring_soon',
      category: 'remarketing',
      priority: 1,
      tone: subExpRule?.tone || 'amber',
      icon: subExpRule?.icon || 'star',
      titleFa: subExpRule?.titleFa || 'انقضای اشتراک بیوپاد پلاس',
      titleEn: 'Subscription Expiring Soon',
      descFa: interpolateText(
        subExpRule?.descFa || `فقط {days} روز تا پایان اشتراک؛ تمدید با کد تخفیف {discountCode}.`,
        { days: toPersianDigits(subDaysLeft), discountCode }
      ),
      descEn: `Only ${subDaysLeft} days left on your plan. Renew with code ${discountCode} for continuous access.`,
      actionLabelFa: subExpRule?.actionLabelFa || 'تمدید اشتراک',
      actionLabelEn: 'Renew Subscription',
      route: subExpRule?.route || '/settings/subscription',
      actionType: 'route',
      discountCode,
    })
  }

  // Free Tier to Plus Conversion Hook
  const paywallRule = getRule(rules, 'free_tier_paywall')
  const hasPaywall = paywallRule ? paywallRule.enabled : true
  const minWorkouts = paywallRule?.thresholdWorkouts ?? 3
  if (hasPaywall && (subTier === 'basic' || subTier === 'free') && allWorkouts.length >= minWorkouts) {
    const discountCode = paywallRule?.discountCode || 'BIO-PLUS-30'
    events.push({
      id: 'free_tier_paywall',
      category: 'remarketing',
      priority: 4,
      tone: paywallRule?.tone || 'purple',
      icon: paywallRule?.icon || 'crown',
      titleFa: paywallRule?.titleFa || 'آنالیز حرفه‌ای عضلات با پلاس',
      titleEn: 'Unlock Muscle Intelligence',
      descFa: interpolateText(
        paywallRule?.descFa || `۳+ جلسه تمرین ثبت شد! برای آنالیز هوش مصنوعی و هیت‌مپ عضلات ارتقا دهید.`,
        { discountCode }
      ),
      descEn: `You have completed multiple sessions! Upgrade to Plus to unlock AI Muscle Balance & recovery analytics.`,
      actionLabelFa: paywallRule?.actionLabelFa || 'ارتقا به پلاس',
      actionLabelEn: 'Upgrade Plan',
      route: paywallRule?.route || '/settings/subscription',
      actionType: 'route',
      discountCode,
    })
  }

  /* -------------------------------------------------------------
   * 4. WEIGHT LOGGING: Overdue / Missing Weight Check
   * ------------------------------------------------------------- */
  const weightRule = getRule(rules, 'weight_overdue')
  const hasWeight = weightRule ? weightRule.enabled : true
  const weightThreshold = weightRule?.thresholdDays ?? 5

  const latestBw = lastBW(S)
  if (hasWeight) {
    if (latestBw?.d) {
      const daysSinceWeight = Math.floor(
        (new Date(today + 'T12:00:00') - new Date(latestBw.d + 'T12:00:00')) / (1000 * 60 * 60 * 24)
      )
      if (daysSinceWeight >= weightThreshold) {
        events.push({
          id: 'weight_overdue',
          category: 'weight',
          priority: daysSinceWeight >= 7 ? 1 : 3,
          tone: weightRule?.tone || 'blue',
          icon: weightRule?.icon || 'scale',
          titleFa: weightRule?.titleFa || 'یادآوری ثبت وزن ناشتا',
          titleEn: 'Weight Log Reminder',
          descFa: interpolateText(
            weightRule?.descFa || `{days} روز از آخرین ثبت وزن گذشته؛ ثبت وزن برای دقت نمودار پیشرفت.`,
            { days: toPersianDigits(daysSinceWeight) }
          ),
          descEn: `No weight logged for ${daysSinceWeight} days. Regular weighing improves progress tracking accuracy.`,
          actionLabelFa: weightRule?.actionLabelFa || 'ثبت وزن جدید',
          actionLabelEn: 'Log Weight',
          route: weightRule?.route || '/weight-trend',
          actionType: 'weight',
        })
      }
    } else if ((S?.workouts || []).length >= 2) {
      events.push({
        id: 'weight_initial',
        category: 'weight',
        priority: 3,
        tone: 'blue',
        icon: 'scale',
        titleFa: 'ثبت وزن اولیه',
        titleEn: 'Log Your Initial Bodyweight',
        descFa: 'برای محاسبه دقیق کالری و پیشرفت، وزن اولیه خود را وارد کنید.',
        descEn: 'Log your baseline bodyweight for precise calorie expenditure and analytics.',
        actionLabelFa: 'ثبت وزن',
        actionLabelEn: 'Log Weight',
        route: '/weight-trend',
        actionType: 'weight',
      })
    }
  }

  /* -------------------------------------------------------------
   * 5. CALORIES: Surplus or Severe Deficit Alert
   * ------------------------------------------------------------- */
  const caloriesState = S?.calories || {}
  const dayLogs = caloriesState.days?.[today] || {}
  const totals = calculateDayTotals(dayLogs)
  const targetKcal = Number(caloriesState.goals?.targetKcal) || 2000
  const eatenKcal = totals.kcal || 0

  if (eatenKcal > targetKcal + 80) {
    const surplus = eatenKcal - targetKcal
    events.push({
      id: 'calorie_surplus',
      category: 'calorie',
      priority: 2,
      tone: 'red',
      icon: 'flame',
      titleFa: 'هشدار افزایش کالری مصرفی',
      titleEn: 'Calorie Surplus Alert',
      descFa: `دریافتی امروز ${toPersianDigits(surplus)} کالری بیش از هدف تعیین‌شده است.`,
      descEn: `Today's intake (${eatenKcal} of ${targetKcal} kcal) is ${surplus} kcal over daily budget.`,
      actionLabelFa: 'بررسی کالری',
      actionLabelEn: 'View Calories',
      route: '/calories',
      actionType: 'route',
    })
  } else if (currentHour >= 19 && eatenKcal > 0 && eatenKcal < targetKcal * 0.45) {
    events.push({
      id: 'calorie_deficit',
      category: 'calorie',
      priority: 4,
      tone: 'amber',
      icon: 'flame',
      titleFa: 'کسری کالری دریافتی امروز',
      titleEn: 'Low Daily Calorie Intake',
      descFa: `تنها ${toPersianDigits(eatenKcal)} کالری ثبت شده؛ برای ریکاوری انرژی کافی دریافت کنید.`,
      descEn: `Only ${eatenKcal} kcal logged so far. Adequate fueling is essential for recovery.`,
      actionLabelFa: 'ثبت وعده غذایی',
      actionLabelEn: 'Log Meal',
      route: '/calories',
      actionType: 'route',
    })
  }

  /* -------------------------------------------------------------
   * 6. GYM MEMBERSHIP & PASS REMINDER
   * ------------------------------------------------------------- */
  const membershipStats = calculateMembershipStats(S, null, today, false)
  if (membershipStats.hasMembership) {
    if (membershipStats.isExpired) {
      events.push({
        id: 'gym_expired',
        category: 'gym',
        priority: 1,
        tone: 'red',
        icon: 'trophy',
        titleFa: 'انقضای اشتراک باشگاه',
        titleEn: 'Gym Membership Expired',
        descFa: `اشتراک ${membershipStats.membership.gymName || 'باشگاه'} منقضی شد؛ برای ثبت تردد تمدید کنید.`,
        descEn: `Your pass at ${membershipStats.membership.gymName || 'the gym'} has expired. Renew to access.`,
        actionLabelFa: 'تمدید اشتراک باشگاه',
        actionLabelEn: 'Renew Pass',
        route: '/membership',
        actionType: 'route',
      })
    } else if (membershipStats.isExpiringSoon) {
      events.push({
        id: 'gym_expiring',
        category: 'gym',
        priority: 2,
        tone: 'purple',
        icon: 'trophy',
        titleFa: 'یادآوری انقضای اشتراک باشگاه',
        titleEn: 'Gym Pass Expiring Soon',
        descFa: `${toPersianDigits(membershipStats.daysRemaining)} روز (${membershipStats.isUnlimited ? 'نامحدود' : `${toPersianDigits(membershipStats.remainingSessions)} جلسه`}) تا پایان اعتبار کارت باشگاه.`,
        descEn: `Only ${membershipStats.daysRemaining} days and ${membershipStats.remainingSessions} sessions left on your pass.`,
        actionLabelFa: 'کارت باشگاه',
        actionLabelEn: 'Gym Pass',
        route: '/membership',
        actionType: 'route',
      })
    }
  }

  /* -------------------------------------------------------------
   * 7. WATER & HYDRATION REMINDER
   * ------------------------------------------------------------- */
  const waterRule = getRule(rules, 'hydration_low')
  const hasWater = waterRule ? waterRule.enabled : true
  const waterHour = waterRule?.triggerHour ?? 17
  if (hasWater) {
    try {
      const hyd = hydrationOf(S, today)
      if (currentHour >= waterHour && hyd.total < Math.min(1000, (hyd.target || 2500) * 0.4)) {
        events.push({
          id: 'water_low',
          category: 'water',
          priority: 5,
          tone: waterRule?.tone || 'cyan',
          icon: waterRule?.icon || 'drop',
          titleFa: waterRule?.titleFa || 'یادآور مصرف آب',
          titleEn: 'Hydration Intake Alert',
          descFa: waterRule?.descFa || `تنها ${toPersianDigits(hyd.total)} میلی‌لیتر آب ثبت شده؛ آبرسانی مانع افت توان عضلات است.`,
          descEn: `Only ${hyd.total} ml of water logged today. Hydration prevents muscle cramping and fatigue.`,
          actionLabelFa: waterRule?.actionLabelFa || 'ثبت سریع آب',
          actionLabelEn: 'Log Water',
          route: waterRule?.route || '/hydration',
          actionType: 'route',
        })
      }
    } catch {}
  }

  /* -------------------------------------------------------------
   * 8. CAFFEINE CUTOFF & SLEEP ARCHITECTURE
   * ------------------------------------------------------------- */
  const caffeineRule = getRule(rules, 'caffeine_cutoff')
  const hasCaffeine = caffeineRule ? caffeineRule.enabled : true
  const caffeineHour = caffeineRule?.triggerHour ?? 16
  if (hasCaffeine && currentHour >= caffeineHour) {
    const caffeineEntries = S?.caffeine?.[today] || []
    if (Array.isArray(caffeineEntries) && caffeineEntries.length > 0) {
      events.push({
        id: 'caffeine_cutoff',
        category: 'health',
        priority: 5,
        tone: caffeineRule?.tone || 'amber',
        icon: caffeineRule?.icon || 'coffee',
        titleFa: caffeineRule?.titleFa || 'پایان بازه مصرف کافئین',
        titleEn: 'Caffeine Cutoff Window',
        descFa: caffeineRule?.descFa || 'برای حفظ کیفیت خواب عمیق و ریکاوری، مصرف کافئین را متوقف کنید.',
        descEn: 'Avoid late caffeine to protect slow-wave deep sleep and muscular recovery.',
        actionLabelFa: caffeineRule?.actionLabelFa || 'پایش کافئین',
        actionLabelEn: 'View Caffeine',
        route: caffeineRule?.route || '/caffeine',
        actionType: 'route',
      })
    }
  }

  /* -------------------------------------------------------------
   * 9. CUSTOM USER REMINDERS (یادآورهای اختصاصی کاربر)
   * ------------------------------------------------------------- */
  if (Array.isArray(S?.customReminders) && S.customReminders.length > 0) {
    const todayDate = new Date(today + 'T12:00:00')
    const todayDay = todayDate.getDay() // 0=Sun, 6=Sat

    for (const rem of S.customReminders) {
      if (rem.on === false) continue
      const days = Array.isArray(rem.days) ? rem.days : [0, 1, 2, 3, 4, 5, 6]
      if (!days.includes(todayDay)) continue

      const [rHour = 10] = (rem.time || '10:00').split(':').map(Number)
      if (Math.abs(currentHour - rHour) <= 2 || currentHour === rHour) {
        const catIcons = {
          supplement: 'pill',
          water: 'drop',
          meal: 'apple',
          workout: 'bolt',
          sleep: 'moon',
          custom: 'bell',
        }
        const catTones = {
          supplement: 'purple',
          water: 'cyan',
          meal: 'green',
          workout: 'amber',
          sleep: 'indigo',
          custom: 'blue',
        }

        events.push({
          id: `custom_rem_${rem.id}`,
          category: rem.category || 'health',
          priority: 3,
          tone: catTones[rem.category] || 'blue',
          icon: catIcons[rem.category] || 'bell',
          titleFa: rem.title,
          titleEn: rem.title,
          descFa: rem.note || `یادآور زمان‌بندی‌شده برای ساعت ${toPersianDigits(rem.time || '')}`,
          descEn: rem.note || `Scheduled reminder for ${rem.time || ''}`,
          actionLabelFa: 'انجام شد',
          actionLabelEn: 'Done',
          actionType: 'dismiss',
        })
      }
    }
  }

  /* -------------------------------------------------------------
   * 10. SOLAR SESSION REMINDER (add-on)
   * ------------------------------------------------------------- */
  const solarEvent = solarSessionReminder(S, {
    today,
    currentHour,
    active: isAddonActive(S, 'solar_lotion'),
  })
  if (solarEvent) events.push(solarEvent)

  // Sort by priority ascending (1 = most urgent)
  return events.sort((a, b) => a.priority - b.priority)
}
