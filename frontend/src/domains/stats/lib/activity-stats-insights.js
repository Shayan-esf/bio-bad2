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
          ? (isFa ? 'شروع و پایه‌ریزی عادت ورزشی' : 'Building foundational habit')
          : totalCount <= 50
            ? (isFa ? 'سازگاری عصبی-عضلانی مستحکم' : 'Solid neuromuscular adaptation')
            : (isFa ? 'سابقه عالی و انباشت عمیق تمرین' : 'Advanced training maturity')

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
        title: isFa ? 'کل جلسات تمرین' : t('Total Workouts'),
        badge: isFa ? 'انباشت سابقه ورزشی' : t('Training History'),
        value: toNum(totalCount),
        unit: isFa ? 'جلسه کامل‌شده' : t('workouts'),
        status: statusText,
        summary: isFa
          ? 'مجموع جلسات تمرینی نشان‌دهنده میزان تعهد و استمرار شما از زمان شروع برنامه است. انباشت این جلسات، محرک اصلی هایپرتروفی و افزایش تراکم استخوانی و مفصلی است.'
          : 'Total logged sessions represent your cumulative training volume and commitment. Long-term accumulation drives sustained hypertrophy and skeletal strength.',
        chips: [
          {
            label: isFa ? 'میانگین هفتگی اخیر' : t('Recent weekly avg'),
            value: isFa ? `~${toNum(weeklyAvg)} جلسه / هفته` : `~${weeklyAvg} / wk`,
          },
          {
            label: isFa ? 'رویکرد پیشنهادی' : t('Focus area'),
            value: isFa ? 'ثبت منظم وزنه‌ها و تکرارها' : 'Consistent weight & rep logging',
          },
        ],
        quote: quotes[mascotState] || quotes.energetic,
      }
    }

    case 'month': {
      const statusText =
        monthCount < 4
          ? (isFa ? 'شروع ماه یا فاز آماده‌سازی مجدد' : 'Month ramp-up or reset')
          : monthCount <= 12
            ? (isFa ? 'ریتم استاندارد و پایدار' : 'Optimal monthly consistency')
            : (isFa ? 'چگالی بالا و تعهد کم‌نظیر' : 'High monthly training density')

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
        title: isFa ? 'جلسات ماه جاری' : t('This Month Workouts'),
        badge: isFa ? 'ریتم و شتاب کنونی' : t('Current Velocity'),
        value: toNum(monthCount),
        unit: isFa ? 'جلسه در این ماه' : t('this month'),
        status: statusText,
        summary: isFa
          ? 'جلسات ماه جاری، ضرب‌آهنگ کنونی برنامه شما را بازتاب می‌دهند. رسیدن به ۱۰ الی ۱۶ جلسه در ماه، محدوده طلایی برای حفظ اوج آمادگی بدنی و پیشگیری از پسرفت است.'
          : 'Monthly sessions reflect your current training velocity. Achieving 10-16 sessions monthly maintains peak anabolic signaling and avoids detraining.',
        chips: [
          {
            label: isFa ? 'هدف‌گذاری ماهانه' : t('Monthly target'),
            value: isFa ? `${toNum(targetMonthly)} جلسه هدف` : `${targetMonthly} target`,
          },
          {
            label: isFa ? 'پیشرفت هدف ماه' : t('Progress'),
            value: isFa ? `${toNum(monthCount)} از ${toNum(targetMonthly)} جلسه` : `${monthCount} of ${targetMonthly}`,
          },
        ],
        quote: quotes[mascotState] || quotes.energetic,
      }
    }

    case 'adherence': {
      const statusText =
        adherenceScore < 50
          ? (isFa ? 'نیاز به تنظیم واقع‌بینانه‌تر روزها' : 'Needs realistic frequency tuning')
          : adherenceScore <= 80
            ? (isFa ? 'انضباط مناسب و در حال ارتقا' : 'Good discipline & progressing')
            : (isFa ? 'پایبندی عالی و وفاداری به اسپلیت' : 'Exceptional split adherence')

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
        title: isFa ? 'پیوستگی و وفاداری به اسپلیت' : t('Streak & Split Adherence'),
        badge: isFa ? 'شاخص تعهد و انضباط' : t('Commitment Index'),
        value: `${toNum(streak)} ${isFa ? 'هفته' : 'wks'} · ${toNum(adherenceScore)}٪`,
        unit: isFa ? 'وفاداری' : 'adherence',
        status: statusText,
        summary: isFa
          ? 'این شاخص، میزان تطابق تمرینات انجام‌شده با روزهای تعیین‌شده در برنامه هفتگی شما در ۲۸ روز گذشته را می‌سنجد. حفظ زنجیره هفتگی، موثرترین عامل در ماندگاری انگیزه است.'
          : 'This score evaluates how closely your completed sessions match your planned schedule across the past 28 days. Maintaining week-over-week streaks locks in long-term habit.',
        chips: [
          {
            label: isFa ? 'زنجیره متوالی (Streak)' : t('Weekly streak'),
            value: isFa ? `${toNum(streak)} هفته مداوم` : `${streak} consecutive wks`,
          },
          {
            label: isFa ? 'وفاداری به اسپلیت' : t('Split adherence'),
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
          ? (isFa ? 'بدون توزین در ۳۰ روز اخیر' : 'No weigh-ins in 30 days')
          : Math.abs(deltaVal) <= 0.6
            ? (isFa ? 'تثبیت وزن و ثبات ترکیب بدنی' : 'Weight maintenance stability')
            : deltaVal > 0.6
              ? (isFa ? 'روند افزایشی (هایپرتروفی / کالری مازاد)' : 'Surplus trend (bulking/growth)')
              : (isFa ? 'روند کاهشی (چربی‌سوزی / کالری منفی)' : 'Deficit trend (cutting/fat loss)')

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
        title: isFa ? 'تغییرات وزن ۳۰ روز گذشته' : t('Weight 30-Day Trend'),
        badge: isFa ? 'ترکیب بدنی' : t('Body Composition'),
        value: deltaFormatted,
        unit: `${unit} ${isFa ? 'در ۳۰ روز' : 'in 30d'}`,
        status: statusText,
        summary: isFa
          ? 'تغییرات وزن ۳۰ روزه بیانگر جهت کلی تعادل انرژی (کالری دریافتی در برابر مصرفی) است. برای ارزیابی دقیق، این شاخص را در کنار درصد چربی و اندازه‌گیری دور عضلات بررسی کنید.'
          : '30-day bodyweight delta indicates net energy balance (intake vs expenditure). Evaluate alongside waist and circumference measurements for true body composition trends.',
        chips: [
          {
            label: isFa ? 'دامنه تغییر بهینه' : t('Target monthly delta'),
            value: isFa ? '۰.۵ تا ۱.۵ کیلوگرم در ماه' : '0.5 - 1.5 kg / month',
          },
          {
            label: isFa ? 'شرایط استاندارد' : t('Weigh-in protocol'),
            value: isFa ? 'صبح‌ها، ناشتا و پس از تخلیه' : 'Mornings, fasted & post-void',
          },
        ],
        quote: quotes[mascotState] || quotes.energetic,
      }
    }
  }
}
