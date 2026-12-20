import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'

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
          : '—'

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
