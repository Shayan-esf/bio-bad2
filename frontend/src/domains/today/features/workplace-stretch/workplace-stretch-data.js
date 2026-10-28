// Curated Workplace & Daily Routine Stretches based strictly on official BioPad Exercise Catalogue (EXIDX)
// All movements are 100% bodyweight, zero heavy equipment, office & desk friendly.

export const WORKPLACE_STRETCH_ROUTINES = [
  {
    id: 'desk-stretch',
    title: 'کشش پشت میز',
    subtitle: 'رفع خستگی و گرفتگی ناشی از نشستن',
    durationMin: 7,
    avatarType: 'desk',
    accentColor: '#38BDF8',
    suitableTimeLabel: 'ساعات کاری و پشت میز',
    desc: 'تمرینات کششی فیلترشده از کاتالوگ بدون نیاز به هیچ وسیله ورزشی؛ رفع خستگی گردن، شانه، ستون فقرات و مچ دست پشت صندلی کار.',
    exercises: [
      {
        exerciseId: '1403', // neck side stretch (کشش گردن به پهلو)
        durationSec: 45,
        repsText: '۲۲ ثانیه هر طرف',
        customTipFa: 'شانه را پایین نگه دارید و سر را به آرامی به سمت شانه متمایل کنید تا کشش ملایم در عضلات گردن حس شود.',
      },
      {
        exerciseId: '1777', // above head chest stretch (کشش سینه بالای سر)
        durationSec: 45,
        repsText: '۴۵ ثانیه کشش ممتد',
        customTipFa: 'دست‌ها را بالای سر بکشید و قفسه سینه را رو به جلو باز کنید تا افتادگی شانه و قوز پشت میز رفع شود.',
      },
      {
        exerciseId: '1980', // across chest shoulder stretch (کشش سرشانه دست در سینه)
        durationSec: 40,
        repsText: '۲۰ ثانیه هر دست',
        customTipFa: 'یک دست را روی سینه بیاورید و با دست دیگر بازو را آرام به سمت بدن فشار دهید تا پشت سرشانه آزاد شود.',
      },
      {
        exerciseId: '2098', // adduction hand with elbow extended stretch (کشش مچ دست و ساعد)
        durationSec: 40,
        repsText: '۲۰ ثانیه هر دست',
        customTipFa: 'آرنج را صاف نگه دارید و مچ دست را برای رفع خستگی ناشی از کار با موس و کیبورد به عقب بکشید.',
      },
      {
        exerciseId: '6540', // big turn back stretch (چرخش و کشش بزرگ بالاتنه)
        durationSec: 45,
        repsText: '۲۲ ثانیه هر جهت',
        customTipFa: 'پشت را صاف نگه دارید و بالاتنه را آرام روی صندلی بچرخانید تا فشار مهره‌های کمری آزاد شود.',
      },
      {
        exerciseId: '1548', // chair leg extended stretch (کشش پا با صندلی)
        durationSec: 45,
        repsText: '۲۲ ثانیه هر پا',
        customTipFa: 'پا را روی صندلی کشیده نگه دارید تا خشکی عضلات پشت پا و ران ناشی از نشستن طولانی رها شود.',
      },
    ],
  },
  {
    id: 'morning-stretch',
    title: 'کشش صبحگاهی',
    subtitle: 'فعال‌سازی ستون فقرات و بیدارباش آرام بدن',
    durationMin: 6,
    avatarType: 'morning',
    accentColor: '#818CF8',
    suitableTimeLabel: 'شروع روز و بیدارباش',
    desc: 'مجموعه حرکات کششی کاتالوگ برای فعال‌سازی ستون فقرات، باز شدن قفسه سینه و خون‌رسانی کامل بعد از بیداری.',
    exercises: [
      {
        exerciseId: '0250', // ceiling look stretch (نگاه به سقف و کشش گردن)
        durationSec: 45,
        repsText: '۴۵ ثانیه تنفس عمیق',
        customTipFa: 'به آرامی چانه را بالا برده و به سقف نگاه کنید تا عضلات جلوی گردن و قفسه سینه کشیده شوند.',
      },
      {
        exerciseId: '1271', // chest and front of shoulder stretch (کشش سینه و جلو سرشانه)
        durationSec: 45,
        repsText: '۴۵ ثانیه رهاسازی',
        customTipFa: 'دست‌ها را در پشت مهار کرده و شانه را به عقب بدهید تا تنفس عمیق باز و سینه گشاده شود.',
      },
      {
        exerciseId: '1051', // cat stretch (کشش گربه)
        durationSec: 45,
        repsText: '۸ چرخه دم و بازدم',
        customTipFa: 'ستون فقرات را با ریتم تنفس قوس دهید تا مایع بین مفصلی مهره‌ها بعد از خواب شبانه روان شود.',
      },
      {
        exerciseId: '1363', // spine stretch (کشش ستون فقرات)
        durationSec: 45,
        repsText: '۴۵ ثانیه کشش ممتد',
        customTipFa: 'خم شدن ملایم به جلو با حفظ انحنای طبیعی کمر برای کشش همزمان مهره‌ها و همسترینگ.',
      },
      {
        exerciseId: '4875', // bodyweight standing back stretch (کشش بالاتنه و پشت ایستاده)
        durationSec: 45,
        repsText: '۴۵ ثانیه بیدارباش کل بدن',
        customTipFa: 'ایستاده، دست‌ها کشیده به بالا و تنفس پرحجم برای بازگرداندن انرژی و طراوت به کل اندام‌ها.',
      },
    ],
  },
]

/**
 * Returns which routine is most suitable "right now" based on current local hour:
 * - 05:00 to 10:59 -> morning-stretch
 * - 11:00 to 19:59 -> desk-stretch
 * - 20:00 to 04:59 -> desk-stretch (relax after work)
 */
export function getRecommendedRoutineId() {
  const hour = new Date().getHours()
  if (hour >= 5 && hour < 11) {
    return 'morning-stretch'
  }
  return 'desk-stretch'
}
