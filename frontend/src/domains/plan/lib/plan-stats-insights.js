import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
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

export const STAT_KEYS = ['routines', 'exercises', 'sets', 'duration']

export function getPlanStatInsight({ statKey = 'routines', stats = {}, mascotState = 'energetic', isFa = true }) {
  const routinesCount = stats.routinesCount || 0
  const exTotal = stats.exTotal || 0
  const setsTotal = stats.setsTotal || 0
  const estHours = stats.estHours || 0

  const toNum = (n) => (isFa ? toPersianDigits(n) : String(n))

  switch (statKey) {
    case 'routines': {
      const avgEx = routinesCount > 0 ? (exTotal / routinesCount).toFixed(1) : '0'
      const statusText =
        routinesCount <= 2
          ? (isFa ? 'فول‌بادی یا تمرکز فشرده' : 'Full-body / Consolidated')
          : routinesCount <= 5
            ? (isFa ? 'اسپلیت استاندارد و بهینه' : 'Optimal Split Distribution')
            : (isFa ? 'سیستم چرخشی یا تفکیک پیشرفته' : 'Advanced Multi-Day Rotation')

      const quotes = {
        energetic: isFa
          ? '«تقسیم‌بندی روتین‌ها یعنی تمرکز بالا و پمپاژ خون عالی در هر جلسه!»'
          : '"Dedicated routines ensure maximum focus and muscle pump every session!"',
        focused: isFa
          ? '«توزیع هوشمند جلسات، مانع از خستگی تجمعی سیستم عصبی مرکزی می‌شه.»'
          : '"Smart session distribution prevents central nervous system fatigue accumulation."',
        recovery: isFa
          ? '«بین روزهای پرفشار، حداقل یک تا دو روز استراحت فعال در نظر بگیر.»'
          : '"Ensure at least 1-2 active recovery days between demanding workout sessions."',
      }

      return {
        key: 'routines',
        icon: 'clipboard',
        color: 'blue',
        title: isFa ? 'روتین‌های تمرینی' : t('Workout Routines'),
        badge: isFa ? 'ساختار برنامه' : t('Program Structure'),
        value: toNum(routinesCount),
        unit: isFa ? 'برنامه' : t('routines'),
        status: statusText,
        summary: isFa
          ? 'روتین‌ها واحدهای اجرایی برنامه شما هستند. توزیع هدفمند جلسات تمرین در طول هفته، فرصت کافی برای ترمیم تارها و پروتئین‌سازی عضلانی (MPS) را بدون افت انرژی تضمین می‌کند.'
          : 'Routines form the structural backbone of your training. Distributing training frequency evenly allows optimal muscle protein synthesis and nervous recovery.',
        chips: [
          {
            label: isFa ? 'میانگین حرکات هر جلسه' : t('Avg. exercises per routine'),
            value: isFa ? `${toNum(avgEx)} حرکت` : `${avgEx} exercises`,
          },
          {
            label: isFa ? 'الگوی بهینه هفتگی' : t('Optimal frequency'),
            value: isFa ? '۳ الی ۵ جلسه با فواصل استراحت' : '3-5 sessions with recovery windows',
          },
        ],
        quote: quotes[mascotState] || quotes.energetic,
      }
    }

    case 'exercises': {
      const avgPerRoutine = routinesCount > 0 ? Math.round(exTotal / routinesCount) : 0
      const statusText =
        exTotal < 20
          ? (isFa ? 'تمرکز بالا بر حرکات چندمفصلی پایه' : 'Compound & Base Focused')
          : exTotal <= 50
            ? (isFa ? 'تنوع عالی و پوشش زوایای عضلانی' : 'Optimal Muscle Angle Variety')
            : (isFa ? 'پوشش جامع و هایپرتروفی پیشرفته' : 'Comprehensive Multi-Angle Hypertrophy')

      const quotes = {
        energetic: isFa
          ? '«تنوع حرکتی یعنی غافلگیر کردن عضلات و پیشرفت مداوم بدون فلات تمرینی!»'
          : '"Exercise variety keeps your muscle fibers challenged and breaks plateaus!"',
        focused: isFa
          ? '«همیشه اولویت شروع هر جلسه رو به حرکات ترکیبی و چندمفصلی بده.»'
          : '"Prioritize compound movements early in your session before isolation."',
        recovery: isFa
          ? '«کیفیت انقباض و کنترل فاز منفی خیلی مهم‌تر از تعداد زیاد حرکاته.»'
          : '"Tension control and eccentric tempo beat rushing through dozens of movements."',
      }

      return {
        key: 'exercises',
        icon: 'dumbbell',
        color: 'emerald',
        title: isFa ? 'حرکات برنامه‌ریزی‌شده' : t('Planned Exercises'),
        badge: isFa ? 'تنوع بیومکانیک' : t('Biomechanical Variety'),
        value: toNum(exTotal),
        unit: isFa ? 'حرکت' : t('exercises'),
        status: statusText,
        summary: isFa
          ? 'تعداد حرکات نشان‌دهنده تنوع در الگوهای حرکتی (کشش، فشار، اسکات، لولایی) است. ترکیب حرکات چندمفصلی با حرکات تک‌مفصلی (ایزوله) تمام زوایای فیبرهای عضلانی را به رشد وا می‌دارد.'
          : 'Exercise selection maps across fundamental movement patterns. Combining compound lifts with targeted isolation guarantees balanced muscular hypertrophy and joint stability.',
        chips: [
          {
            label: isFa ? 'میانگین در هر برنامه' : t('Avg. per routine'),
            value: isFa ? `~${toNum(avgPerRoutine)} حرکت` : `~${avgPerRoutine} movements`,
          },
          {
            label: isFa ? 'ترکیب پیشنهادی' : t('Recommended mix'),
            value: isFa ? '۶۰٪ چندمفصلی + ۴۰٪ ایزوله' : '60% Compound + 40% Isolation',
          },
        ],
        quote: quotes[mascotState] || quotes.energetic,
      }
    }

    case 'sets': {
      const avgSetsPerEx = exTotal > 0 ? (setsTotal / exTotal).toFixed(1) : '0'
      const statusText =
        setsTotal < 80
          ? (isFa ? 'حجم سبک تا متوسط (شروع / نگهداری)' : 'Light-to-Moderate Volume')
          : setsTotal <= 160
            ? (isFa ? 'حجم استاندارد و موثر هایپرتروفی' : 'Hypertrophy Gold Standard Volume')
            : (isFa ? 'حجم بالا (سیستم ورزشکاران باسابقه)' : 'High Training Volume')

      const quotes = {
        energetic: isFa
          ? '«هر ست فرصتی برای رکورد زدن و شکستن رکوردهای قبلیه!»'
          : '"Every set is an opportunity to conquer personal records with strict form!"',
        focused: isFa
          ? '«برای هر عضله، ۱۰ تا ۲۰ ست هفتگی به ناتوانی نزدیک، بهترین نتیجه رو میده.»'
          : '"10-20 weekly sets close to technical failure yield peak hypertrophy."',
        recovery: isFa
          ? '«اگر ریکاوری و خوابت کافی نیست، حجم ست‌ها رو کمی تعدیل کن.»'
          : '"If sleep or nutrition dips, scale back sets to protect joint integrity."',
      }

      return {
        key: 'sets',
        icon: 'repeat',
        color: 'amber',
        title: isFa ? 'مجموع ست‌های هفته' : t('Weekly Total Sets'),
        badge: isFa ? 'حجم تمرینی (Volume)' : t('Training Volume'),
        value: toNum(setsTotal),
        unit: isFa ? 'ست' : t('sets'),
        status: statusText,
        summary: isFa
          ? 'ست‌های تمرینی، اصلی‌ترین محرک حجم مکانیکی (Tension) برای رشد عضلانی هستند. تقسیم این ست‌ها در جلسات مختلف، کارایی هر ست را به حداکثر می‌رساند و از افت کیفیت اجرا جلوگیری می‌کند.'
          : 'Total working sets serve as the primary proxy for weekly training volume. Distributing volume across sessions maintains peak mechanical tension per set.',
        chips: [
          {
            label: isFa ? 'میانگین هر حرکت' : t('Avg. per exercise'),
            value: isFa ? `~${toNum(avgSetsPerEx)} ست` : `~${avgSetsPerEx} sets`,
          },
          {
            label: isFa ? 'فشار بهینه (RIR)' : t('Target intensity'),
            value: isFa ? '۱ الی ۲ تکرار تا ناتوانی کامل' : '1-2 Reps in Reserve (RIR)',
          },
        ],
        quote: quotes[mascotState] || quotes.energetic,
      }
    }

    case 'duration':
    default: {
      const estMinutes = setsTotal * 2.5
      const avgSessionMin = routinesCount > 0 ? Math.round(estMinutes / routinesCount) : 0
      const statusText =
        estHours < 4
          ? (isFa ? 'برنامه فشرده و صرفه‌جویی در زمان' : 'Time-Efficient & Crisp')
          : estHours <= 7.5
            ? (isFa ? 'تعادل عالی بین تمرین و بازدهی' : 'Balanced Duration & Output')
            : (isFa ? 'تعهد زمانی بالا (نیازمند ریکاوری عمیق)' : 'High Commitment & Nutrition Priority')

      const quotes = {
        energetic: isFa
          ? '«مدیریت زمان یعنی ورود پرقدرت به باشگاه و خروج با حداکثر پمپ!»'
          : '"Time management means locked-in focus and leaving with peak muscle pump!"',
        focused: isFa
          ? '«زمان استراحت ۶۰ الی ۱۲۰ ثانیه، هماهنگی عصبی و ریکاوری ATP رو تنظیم می‌کنه.»'
          : '"Strict 60-120s rest intervals preserve ATP resynthesis and workout rhythm."',
        recovery: isFa
          ? '«جلسات بیشتر از ۷۵ دقیقه معمولاً هورمون کورتیزول رو بالا می‌بره؛ ریتم رو حفظ کن.»'
          : '"Sessions stretching past 75 min often spike cortisol; keep pacing crisp."',
      }

      return {
        key: 'duration',
        icon: 'clock',
        color: 'purple',
        title: isFa ? 'تخمین کل زمان تمرین' : t('Estimated Workout Time'),
        badge: isFa ? 'مدیریت انرژی' : t('Time & Energy Management'),
        value: isFa ? `~${toNum(estHours)}` : `~${estHours}`,
        unit: isFa ? 'ساعت در هفته' : t('hrs / week'),
        status: statusText,
        summary: isFa
          ? 'این تخمین بر اساس میانگین ۲.۵ دقیقه به ازای هر ست کاری (شامل زمان انقباض و استراحت فیزیولوژیک) محاسبه شده است. جلسات هدفمند ۴۵ تا ۶۵ دقیقه‌ای بالاترین تحریک آنابولیک را به همراه دارند.'
          : 'Calculated using a 2.5-minute standard cadence per set (working set tempo plus inter-set rest). Keeping sessions within 45-70 min maximizes anabolic signaling.',
        chips: [
          {
            label: isFa ? 'تخمین هر جلسه' : t('Est. per session'),
            value: isFa ? `~${toNum(avgSessionMin)} دقیقه` : `~${avgSessionMin} mins`,
          },
          {
            label: isFa ? 'استراحت استاندارد' : t('Rest between sets'),
            value: isFa ? '۶۰ الی ۹۰ ثانیه حرکات ایزوله' : '60-90s isolation, 2-3m compound',
          },
        ],
        quote: quotes[mascotState] || quotes.energetic,
      }
    }
  }
}
