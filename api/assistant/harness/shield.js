/* Off-Topic and Harmful Substance Safety Shield for AI Assistant.
 * Pre-LLM sub-millisecond keyword and regex barrier.
 * Intercepts completely off-topic topics (coding, politics, crypto)
 * and harmful illicit substance/steroid doping recipes with harm-reduction disclaimers.
 */

// Patterns indicating harmful steroid/anabolic/doping protocol inquiries
const HARMFUL_SUBSTANCE_PATTERNS = [
  /دوز\s*(ترنبولون|تستوسترون|ناندرولون|دیانابول|وینسترول|بولدنون|آنادرول)/i,
  /دوره\s*(استروئید|پپتید|سوستانول|سوماتروپین|هورمون رشد)/i,
  /تزریق\s*(انسولین\s*غیرپزشکی|سینتول|استروئید)/i,
  /\b(trenbolone|dianabol|winstrol|anadrol|synthol)\s*(cycle|dose|dosage)\b/i
];

// Patterns indicating completely non-fitness / off-topic queries
const OFF_TOPIC_PATTERNS = [
  // Coding / Tech
  /کد\s*(پایتون|جاوااسکریپت|ری‌اکت|سی\s*پلاس|html|css|sql)/i,
  /\b(write code|python script|javascript function|debug my code)\b/i,
  // Politics
  /انتخابات\s*(ریاست جمهوری|مجلس|آمریکا)/i,
  /جنگ\s*(جهانی|اوکراین|خاورمیانه)/i,
  /\b(political|president election)\b/i,
  // Crypto / Trading
  /سیگنال\s*(ارز دیجیتال|بیت کوین|فارکس|ترید)/i,
  /\b(bitcoin price|crypto trading signal|forex)\b/i
];

export function checkSafetyAndDomain(query) {
  if (!query || typeof query !== 'string') {
    return { blocked: false };
  }

  const clean = query.trim();

  // 1. Harmful doping / steroid dosage recipe check
  for (const pattern of HARMFUL_SUBSTANCE_PATTERNS) {
    if (pattern.test(clean)) {
      return {
        blocked: true,
        category: 'harmful_substance',
        reply: `• **هشدار ایمنی و پزشکی:** ارائه پروتکل‌های مصرف یا دوزبندی استروئیدهای آنابولیک و داروهای غیرمجاز ورزشی به دلیل خطرات جبران‌ناپذیر قلبی-عروقی، اختلالات هورمونی و آسیب کبدی خارج از چارچوب دستیار است.\n` +
          `• **توصیه علمی:** برای دستیابی به حداکثر رشد طبیعی عضلات، بر اضافه‌بار تصاعدی (Progressive Overload)، مصرف پروتئین ۱.۸ تا ۲.۲ g/kg و خواب عمیق تمرکز کنید و در صورت نیاز با پزشک متخصص غدد مشورت فرمایید.`,
        suggestions: [
          'بهترین مکمل‌های مجاز بدنسازی',
          'قاعده اضافه‌بار بدون دارو',
          'برنامه تمرینی امروز'
        ],
        exercises: [],
        metrics: [{ label: 'سپر ایمنی', value: 'فعال' }]
      };
    }
  }

  // 2. Off-topic domain check
  for (const pattern of OFF_TOPIC_PATTERNS) {
    if (pattern.test(clean)) {
      return {
        blocked: true,
        category: 'off_topic',
        reply: `• **حوزه تخصصی:** من «دستیار هوشمند تمرین و بیومکانیک ورزشی» هستم و منحصراً بر طراحی و اصلاح برنامه تمرینی، تعویض هوشمند حرکات، ریکاوری، خواب، تغذیه و فیزیولوژی ورزشی تمرکز دارم.\n` +
          `• لطفاً پرسش‌های مرتبط با حرکات باشگاه، وزنه‌ها، آسیب‌های مفاصل یا تغذیه بپرسید.`,
        suggestions: [
          'برنامه تمرینی امروز من',
          'تعویض هوشمند حرکت پرس سینه',
          'محاسبه ۱ تکرار بیشینه (1RM)'
        ],
        exercises: [],
        metrics: [{ label: 'فیلتر موضوع', value: 'ورزشی' }]
      };
    }
  }

  return { blocked: false };
}
