import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { workoutAt } from '../../workout/lib/history/history.js'

export const MASCOT_STATES = [
  {
    id: 'energetic',
    labelFa: 'پرانرژی',
    labelEn: 'Energetic',
    icon: 'bolt',
    mood: 'celebrating',
    pose: 'holding_card',
    tone: 'blue',
  },
  {
    id: 'focused',
    labelFa: 'تمرکز علمی',
    labelEn: 'Focused',
    icon: 'sparkles',
    mood: 'thinking',
    pose: 'wearing_glasses',
    tone: 'violet',
  },
  {
    id: 'recovery',
    labelFa: 'ریکاوری و تعادل',
    labelEn: 'Recovery',
    icon: 'heart',
    mood: 'idle',
    pose: 'coach_meditation',
    tone: 'emerald',
  },
]

export const ACTIVITY_STAT_KEYS = ['total', 'month', 'adherence', 'weight']

export function getActivityStatInsight({
  statKey = 'total',
  workouts = [],
  monthW = 0,
  adherence = {},
  streak = 0,
  bwDelta30 = null,
  unit = 'kg',
  mascotState = 'energetic',
  isFa = true,
}) {
  const toNum = (n) => (isFa ? toPersianDigits(n) : String(n))
  const totalCount = workouts?.length || 0
  const monthCount = monthW || 0
  const adherenceScore = adherence?.score ?? 0
  const weeklyAvg = adherence?.weeklyAvg ?? 0
  const targetMonthly = adherence?.target ?? 12

  switch (statKey) {
    case 'total': {
      const statusText =
        totalCount < 10
          ? (t("Building foundational habit"))
          : totalCount <= 50
            ? (t("Solid neuromuscular adaptation"))
            : (t("Advanced training maturity"))

      const quotes = {
        energetic: isFa
          ? '«هر جلسه ثبت‌شده یعنی یک گام محکم‌تر به سمت بدن ایده‌آلت!»'
          : '"Every logged workout pushes you closer to your peak physique!"',
        focused: isFa
          ? '«ثبت پیوسته جلسات، بنیان اصلی اصل اضافه‌بار فزاینده (Overload) است.»'
          : '"Systematic logging provides the concrete data for progressive overload."',
        recovery: isFa
          ? '«استمرار ماه‌ها و سال‌هاست که تغییرات ماندگار ایجاد می‌کند.»'
          : '"Long-term consistency over months and years creates lasting transformation."',
      }

      return {
        key: 'total',
        icon: 'dumbbell',
        color: 'blue',
        title: t("Total Workouts"),
        badge: t("Training History"),
        value: toNum(totalCount),
        unit: t("workouts"),
        status: statusText,
        summary: isFa
          ? 'مجموع جلسات تمرینی نشان‌دهنده میزان تعهد و استمرار شما از زمان شروع برنامه است. انباشت این جلسات، محرک اصلی هایپرتروفی و افزایش تراکم استخوانی و مفصلی است.'
          : 'Total logged sessions represent your cumulative training volume and commitment. Long-term accumulation drives sustained hypertrophy and skeletal strength.',
        chips: [
          {
            label: t("Recent weekly avg"),
            value: t('~{0} / wk', toNum(weeklyAvg)),
          },
          {
            label: t("Focus area"),
            value: t("Consistent weight & rep logging"),
          },
        ],
        quote: quotes[mascotState] || quotes.energetic,
      }
    }

    case 'month': {
      const statusText =
        monthCount < 4
          ? (t("Month ramp-up or reset"))
          : monthCount <= 12
            ? (t("Optimal monthly consistency"))
            : (t("High monthly training density"))

      const quotes = {
        energetic: isFa
          ? '«شتاب این ماه عالیه، با همین قدرت تا پایان ماه ادامه بده!»'
          : '"Great monthly momentum, keep pushing strong through the end!"',
        focused: isFa
          ? '«توزیع متعادل تمرینات در ۴ هفته، مانع از افت انرژی آخر ماه می‌شه.»'
          : '"Balancing sessions evenly prevents late-month fatigue and burnout."',
        recovery: isFa
          ? '«در کنار روزهای تمرین، خواب کافی شبانه رو در اولویت قرار بده.»'
          : '"Alongside active days, prioritize restorative 7-9h sleep cycles."',
      }

      return {
        key: 'month',
        icon: 'calendar',
        color: 'emerald',
        title: t("This Month Workouts"),
        badge: t("Current Velocity"),
        value: toNum(monthCount),
        unit: t("this month"),
        status: statusText,
        summary: isFa
          ? 'جلسات ماه جاری، ضرب‌آهنگ کنونی برنامه شما را بازتاب می‌دهند. رسیدن به ۱۰ الی ۱۶ جلسه در ماه، محدوده طلایی برای حفظ اوج آمادگی بدنی و پیشگیری از پسرفت است.'
          : 'Monthly sessions reflect your current training velocity. Achieving 10-16 sessions monthly maintains peak anabolic signaling and avoids detraining.',
        chips: [
          {
            label: t("Monthly target"),
            value: t('{0} target', toNum(targetMonthly)),
          },
          {
            label: t("Progress"),
            value: t('{0} of {1}', toNum(monthCount), toNum(targetMonthly)),
          },
        ],
        quote: quotes[mascotState] || quotes.energetic,
      }
    }

    case 'adherence': {
      const statusText =
        adherenceScore < 50
          ? (t("Needs realistic frequency tuning"))
          : adherenceScore <= 80
            ? (t("Good discipline & progressing"))
            : (t("Exceptional split adherence"))

      const quotes = {
        energetic: isFa
          ? '«زنجیره پیوستگی رو محکم نگه دار؛ انضباط یعنی پیروزی قطعی!»'
          : '"Protect your streak at all costs; discipline guarantees results!"',
        focused: isFa
          ? '«پایبندی به تقسیم‌بندی عضلات (Split) ریکاوری بهینه رو فراهم می‌کنه.»'
          : '"Strict split adherence ensures adequate recovery between muscle groups."',
        recovery: isFa
          ? '«اگر روزی فرصت تمرین نشد، استرس نگیر و ریتم بعدی رو شروع کن.»'
          : '"A missed session happens; maintain composure and resume rhythm."',
      }

      return {
        key: 'adherence',
        icon: 'flame',
        color: 'amber',
        title: t("Streak & Split Adherence"),
        badge: t("Commitment Index"),
        value: `${toNum(streak)} ${t("wks")} · ${toNum(adherenceScore)}٪`,
        unit: t("adherence"),
        status: statusText,
        summary: isFa
          ? 'این شاخص، میزان تطابق تمرینات انجام‌شده با روزهای تعیین‌شده در برنامه هفتگی شما در ۲۸ روز گذشته را می‌سنجد. حفظ زنجیره هفتگی، موثرترین عامل در ماندگاری انگیزه است.'
          : 'This score evaluates how closely your completed sessions match your planned schedule across the past 28 days. Maintaining week-over-week streaks locks in long-term habit.',
        chips: [
          {
            label: t("Weekly streak"),
            value: t('{0} consecutive wks', toNum(streak)),
          },
          {
            label: t("Split adherence"),
            value: `${toNum(adherenceScore)}٪`,
          },
        ],
        quote: quotes[mascotState] || quotes.energetic,
      }
    }

    case 'weight':
    default: {
      const deltaVal = bwDelta30 !== null ? Math.round(bwDelta30 * 10) / 10 : null
      const deltaFormatted =
        deltaVal !== null
          ? `${deltaVal > 0 ? '+' : ''}${isFa ? toPersianDigits(fmtNum(deltaVal)) : fmtNum(deltaVal)}`
          : '–'

      const statusText =
        deltaVal === null
          ? (t("No weigh-ins in 30 days"))
          : Math.abs(deltaVal) <= 0.6
            ? (t("Weight maintenance stability"))
            : deltaVal > 0.6
              ? (t("Surplus trend (bulking/growth)"))
              : (t("Deficit trend (cutting/fat loss)"))

      const quotes = {
        energetic: isFa
          ? '«تغییر وزن یک نشانه است؛ انگیزه و قدرتت در تمرینات معیار اصلیه!»'
          : '"Scale weight is just one metric; performance and energy are king!"',
        focused: isFa
          ? '«نوسانات روزانه ۱ تا ۲ کیلوگرم طبیعیه و به ذخایر گلیکوژن و آب برمی‌گرده.»'
          : '"Daily 1-2kg fluctuations are normal water and glycogen shifts."',
        recovery: isFa
          ? '«توزین منظم هفتگی در شرایط یکسان (صبح ناشتا) دقیق‌ترین ملاک است.»'
          : '"Weighing in once weekly under identical morning conditions yields truth."',
      }

      return {
        key: 'weight',
        icon: 'scale',
        color: 'purple',
        title: t("Weight 30-Day Trend"),
        badge: t("Body Composition"),
        value: deltaFormatted,
        unit: `${unit} ${t("in 30d")}`,
        status: statusText,
        summary: isFa
          ? 'تغییرات وزن ۳۰ روزه بیانگر جهت کلی تعادل انرژی (کالری دریافتی در برابر مصرفی) است. برای ارزیابی دقیق، این شاخص را در کنار درصد چربی و اندازه‌گیری دور عضلات بررسی کنید.'
          : '30-day bodyweight delta indicates net energy balance (intake vs expenditure). Evaluate alongside waist and circumference measurements for true body composition trends.',
        chips: [
          {
            label: t("Target monthly delta"),
            value: t("0.5 - 1.5 kg / month"),
          },
          {
            label: t("Weigh-in protocol"),
            value: t("Mornings, fasted & post-void"),
          },
        ],
        quote: quotes[mascotState] || quotes.energetic,
      }
    }
  }
}

/**
 * Computes a data-driven, single-sentence insight for the ActivityHeatmapCard
 * using real workout timestamps, 14-day momentum, weekly progress, streak, and 28-day adherence.
 * Returns `{ id, icon, tone, parts: Array<{ text: string, bold?: boolean }> }`.
 */
export function getConsistencyCardInsight({
  workouts = [],
  adherence = {},
  streakData = {},
  weeklyTarget = 4,
  nowMs = Date.now(),
  isFa = true,
} = {}) {
  const list = Array.isArray(workouts) ? workouts : []
  const totalWorkouts = list.length
  const targetWeekly = Math.max(1, Number(weeklyTarget) || Number(streakData?.target) || 4)
  const done28 = Number(adherence?.done) || 0
  const target28 = Math.max(1, Number(adherence?.target) || targetWeekly * 4)
  const adherenceScore = Number.isFinite(adherence?.score)
    ? Math.max(0, Math.min(100, Math.round(adherence.score)))
    : Math.min(100, Math.round((done28 / target28) * 100))
  const weeklyAvg = Number.isFinite(adherence?.weeklyAvg)
    ? adherence.weeklyAvg
    : Math.round((done28 / 4) * 10) / 10

  const streakWeeks = Number(streakData?.streakWeeks) || 0
  const doneThisWeek = Number(streakData?.doneThisWeek) || 0
  const remainingThisWeek = Math.max(0, targetWeekly - doneThisWeek)
  const isThisWeekDone = Boolean(streakData?.isThisWeekDone) || doneThisWeek >= targetWeekly
  const daysSinceLast = Number.isFinite(streakData?.daysSinceLastWorkout)
    ? streakData.daysSinceLastWorkout
    : null

  // Compare last 14 days vs prior 14 days for real training momentum
  const DAY_MS = 86400000
  const cutoff14 = nowMs - 14 * DAY_MS
  const cutoff28 = nowMs - 28 * DAY_MS
  let recent14 = 0
  let prev14 = 0
  for (const w of list) {
    const ts = workoutAt(w)
    if (!Number.isFinite(ts) || ts > nowMs + DAY_MS) continue
    if (ts >= cutoff14) recent14 += 1
    else if (ts >= cutoff28) prev14 += 1
  }

  const n = (v) => (isFa ? toPersianDigits(v) : String(v))
  const p = (text, bold = false) => (bold ? { text, bold: true } : { text })

  // 1. Empty state
  if (totalWorkouts === 0) {
    return {
      id: 'empty',
      icon: 'lightbulb',
      tone: 'amber',
      parts: isFa
        ? [p('با ثبت '), p('اولین تمرین', true), p('، الگوی پیوستگی هفتگی و روند پیشرفتت اینجا ساخته می‌شود.')]
        : [p('Log your '), p('first workout', true), p(' to start tracking your weekly consistency and momentum.')],
    }
  }

  // 2. Extended inactivity (>= 14 days)
  if (daysSinceLast !== null && daysSinceLast >= 14) {
    return {
      id: 'long_gap',
      icon: 'bolt',
      tone: 'amber',
      parts: isFa
        ? [p(`${n(daysSinceLast)} روز`, true), p(' از آخرین تمرین گذشته؛ یک جلسهٔ کوتاه '), p('۲۰ دقیقه‌ای', true), p(' بهترین راه برگشت به ریتم است.')]
        : [p(`${n(daysSinceLast)} days`, true), p(' since your last workout — a quick '), p('20-min session', true), p(' is the easiest restart.')],
    }
  }

  // 3. Moderate gap (>= 5 days) with unfinished weekly target
  if (daysSinceLast !== null && daysSinceLast >= 5 && !isThisWeekDone) {
    if (streakWeeks > 0) {
      return {
        id: 'streak_at_risk',
        icon: 'flame',
        tone: 'amber',
        parts: isFa
          ? [
              p(`${n(daysSinceLast)} روز`, true),
              p(' بدون تمرین؛ برای حفظ پیوستگی '),
              p(`${n(streakWeeks)} هفته‌ای`, true),
              p(`، ${remainingThisWeek === 1 ? 'فقط ۱ جلسه' : `${n(remainingThisWeek)} جلسه`} دیگر این هفته لازم است.`),
            ]
          : [
              p(`${n(daysSinceLast)} days`, true),
              p(' since your last session — '),
              p(`${n(remainingThisWeek)} more ${remainingThisWeek === 1 ? 'workout' : 'workouts'}`, true),
              p(` this week protects your ${n(streakWeeks)}-week streak.`),
            ],
      }
    }
    return {
      id: 'moderate_gap',
      icon: 'bolt',
      tone: 'amber',
      parts: isFa
        ? [p(`${n(daysSinceLast)} روز`, true), p(' از آخرین تمرین گذشته؛ با '), p('۱ جلسه این هفته', true), p(' دوباره ریتم تمرینی‌ات را فعال کن.')]
        : [p(`${n(daysSinceLast)} days`, true), p(' since your last session — '), p('1 workout this week', true), p(' gets your rhythm back.')],
    }
  }

  // 4. Strong sustained streak + high adherence
  if (streakWeeks >= 3 && adherenceScore >= 75) {
    return {
      id: 'strong_streak',
      icon: 'flame',
      tone: 'emerald',
      parts: isFa
        ? [
            p(`${n(streakWeeks)} هفته پیوستگی`, true),
            p(' با '),
            p(`${n(adherenceScore)}٪ پایبندی`, true),
            p(`؛ ریتم ${n(weeklyAvg)} جلسه در هفته پایه‌ای عالی برای پیشرفت پایدار است.`),
          ]
        : [
            p(`${n(streakWeeks)}-week streak`, true),
            p(' at '),
            p(`${n(adherenceScore)}% adherence`, true),
            p(` — averaging ${n(weeklyAvg)}/wk builds lasting progress.`),
          ],
    }
  }

  // 5. Weekly target completed
  if (isThisWeekDone) {
    return {
      id: 'week_complete',
      icon: 'checkCircle',
      tone: 'emerald',
      parts: isFa
        ? [
            p('هدف این هفته ('),
            p(`${n(doneThisWeek)} از ${n(targetWeekly)} جلسه`, true),
            p(') کامل شد؛ '),
            p('ریکاوری خوب', true),
            p(' کیفیت هفتهٔ بعد را تضمین می‌کند.'),
          ]
        : [
            p('Weekly target ('),
            p(`${n(doneThisWeek)}/${n(targetWeekly)} sessions`, true),
            p(') complete — '),
            p('solid recovery', true),
            p(' sets up next week.'),
          ],
    }
  }

  // 6. One session away from completing this week's target
  if (remainingThisWeek === 1 && doneThisWeek > 0) {
    return {
      id: 'one_left_this_week',
      icon: 'target',
      tone: 'blue',
      parts: isFa
        ? [
            p('فقط '),
            p('۱ جلسه دیگر', true),
            p(' تا تکمیل هدف این هفته ('),
            p(`${n(doneThisWeek)} از ${n(targetWeekly)}`, true),
            p(') باقی مانده.'),
          ]
        : [
            p('Just '),
            p('1 more session', true),
            p(' to complete this week’s goal ('),
            p(`${n(doneThisWeek)}/${n(targetWeekly)}`, true),
            p(').'),
          ],
    }
  }

  // 7. Strong upward 14-day momentum
  if (recent14 >= 3 && recent14 >= prev14 + 2) {
    const diff = recent14 - prev14
    return {
      id: 'momentum_up',
      icon: 'trendingUp',
      tone: 'emerald',
      parts: isFa
        ? [
            p('روندت صعودی است: '),
            p(`${n(recent14)} تمرین در ۲ هفته اخیر`, true),
            p(` در مقایسه با ${n(prev14)} تمرین ۲ هفته قبل (`),
            p(`+${n(diff)}`, true),
            p(').'),
          ]
        : [
            p('Momentum is up: '),
            p(`${n(recent14)} sessions in the last 14d`, true),
            p(` vs ${n(prev14)} in the prior 14d (`),
            p(`+${n(diff)}`, true),
            p(').'),
          ],
    }
  }

  // 8. Noticeable downward 14-day dip
  if (prev14 >= 4 && recent14 <= prev14 - 2) {
    return {
      id: 'momentum_down',
      icon: 'trendingDown',
      tone: 'amber',
      parts: isFa
        ? [
            p('ریتم ۲ هفته اخیر به '),
            p(`${n(recent14)} جلسه`, true),
            p(` رسیده (۲ هفته قبل ${n(prev14)} جلسه)؛ هدف را روی `),
            p(`${n(targetWeekly)} جلسه منظم`, true),
            p(' نگه دار.'),
          ]
        : [
            p('14-day pace dipped to '),
            p(`${n(recent14)} sessions`, true),
            p(` (down from ${n(prev14)}); aim for `),
            p(`${n(targetWeekly)} steady sessions`, true),
            p(' this week.'),
          ],
    }
  }

  // 9. Low 28-day adherence (< 50%)
  if (adherenceScore < 50) {
    return {
      id: 'low_adherence',
      icon: 'lightbulb',
      tone: 'amber',
      parts: isFa
        ? [
            p('در ۲۸ روز اخیر '),
            p(`${n(done28)} از ${n(target28)} جلسه`, true),
            p(` (${n(adherenceScore)}٪) ثبت شده؛ `),
            p(`میانگین ${n(weeklyAvg)} جلسه در هفته`, true),
            p(` با هدف ${n(targetWeekly)} فاصله دارد.`),
          ]
        : [
            p(`${n(done28)} of ${n(target28)} sessions`, true),
            p(` (${n(adherenceScore)}%) logged in 28d — averaging `),
            p(`${n(weeklyAvg)}/wk`, true),
            p(` vs your ${n(targetWeekly)}/wk target.`),
          ],
    }
  }

  // 10. Solid building consistency (50% - 100%)
  return {
    id: 'steady_build',
    icon: 'bolt',
    tone: 'blue',
    parts: isFa
      ? [
          p('پایبندی ۲۸ روزه روی '),
          p(`${n(adherenceScore)}٪`, true),
          p(` (${n(done28)} از ${n(target28)} جلسه) است؛ با حفظ `),
          p(`${n(targetWeekly)} جلسه در هفته`, true),
          p(' زنجیره‌ات پایدار می‌شود.'),
        ]
      : [
          p('28d adherence is at '),
          p(`${n(adherenceScore)}%`, true),
          p(` (${n(done28)}/${n(target28)} sessions) — keeping `),
          p(`${n(targetWeekly)} sessions/wk`, true),
          p(' locks in your streak.'),
        ],
  }
}
