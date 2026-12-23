import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function buildSleepMetricConfigs({
  isFa,
  hasData,
  durationMinutes,
  sleepEfficiency,
  restingBpm,
  hrvMs,
  deepMinutes,
  remMinutes,
  lightMinutes,
  awakeMinutes,
  targetMinutes,
  consistencyScore,
  needMinutes,
}) {
  return {
    duration: {
      title: t("Sleep Duration"),
      icon: 'sleepTelemetry',
      color: '#10B981',
      scoreText: hasData && durationMinutes != null ? `${toPersianDigits(Math.min(100, Math.round((durationMinutes / targetMinutes) * 100)))}٪` : '--',
      statusLabel: hasData ? t("Optimal & On Target") : t("No Data"),
      heroReading: hasData && durationMinutes != null
        ? (isFa
            ? `${toPersianDigits(Math.floor(durationMinutes / 60))} ساعت و ${toPersianDigits(durationMinutes % 60)} دقیقه`
            : `${Math.floor(durationMinutes / 60)}h ${durationMinutes % 60}m`)
        : '--',
      heroSub: hasData && durationMinutes != null
        ? (isFa
            ? `هدف شبانه: ${toPersianDigits(Math.floor(targetMinutes / 60))} ساعت · ۱۵ دقیقه کسری خواب`
            : `Target: ${Math.floor(targetMinutes / 60)}h · 15m sleep deficit`)
        : t("No recorded sleep duration"),
      assistantHeadline: isFa ? 'کمبود خواب در شب‌های کاری بیشتر دیده می‌شود' : 'Workday sleep deficit detected',
      assistantDescription: isFa
        ? 'کمبود دیشب زیاد نیست، اما در ۴ شب از ۷ شب گذشته تکرار شده است. مسئله اصلی کوتاه بودن آخر شب نیست؛ شروع خواب در روزهای کاری دیرتر از الگوی معمول شماست.'
        : 'Deficit is minor but consistent. Shifting bedtime 30m earlier restores hormonal balance.',
      assistantAction: t("Set catch-up bedtime reminder"),
      scienceHeadline: t("Why Sleep Duration Matters"),
      scienceDescription: isFa
        ? 'مدت خواب ثبت‌شده با نیاز بیولوژیک مقایسه می‌شود. ترشح هورمون رشد (GH)، ریکاوری بافت‌های همبند و بازسازی ذخایر کراتین فسفات عضلات در طول مدت زمان کافی خواب تکمیل می‌گردد.'
        : 'Measures total time asleep against target for physiological cellular restoration and GH secretion.',
    },
    continuity: {
      title: t("Sleep Continuity"),
      icon: 'activity',
      color: '#06B6D4',
      scoreText: hasData && sleepEfficiency != null ? `${toPersianDigits(Math.round(sleepEfficiency))}٪` : '--',
      statusLabel: hasData ? t("High Sleep Efficiency") : t("No Data"),
      heroReading: hasData && sleepEfficiency != null
        ? (isFa ? `راندمان خواب ${toPersianDigits(Math.round(sleepEfficiency))}٪` : `${Math.round(sleepEfficiency)}% Efficiency`)
        : '--',
      heroSub: hasData ? t("WASO: 18m · 2 micro-awakenings") : t("No sleep continuity recorded"),
      assistantHeadline: isFa ? 'ساختار چرخه‌های خواب پیوسته و بدون قطعی است' : 'Uninterrupted 90-minute sleep cycles',
      assistantDescription: isFa
        ? 'وقفه طولانی در طول شب ثبت نشده و ورود به فازهای عمیق و REM بدون قطعی پیش رفته است. بازدهی بالای ۹۰٪ نشان‌دهنده محیط خواب مطلوب و آرامش عضلانی است.'
        : 'Sleep fragmentation was low, ensuring smooth ultradian cycles without REM disruption.',
      assistantAction: t("View sleep hygiene score"),
      scienceHeadline: t("Understanding Sleep Architecture"),
      scienceDescription: isFa
        ? 'پیوستگی خواب نشان می‌دهد که آیا چرخه‌های ۹۰ دقیقه‌ای به‌طور کامل سپری می‌شوند یا بیداری‌های مکرر تخلیه آدنوزین را مختل می‌کنند. وقفه در خواب عمیق احساس خستگی صبحگاهی را تشدید می‌کند.'
        : 'Preserved continuity enables full ultradian cycles and glymphatic waste clearance from brain tissue.',
    },
    timing: {
      title: t("Sleep Timing"),
      icon: 'clock',
      color: '#6366F1',
      scoreText: hasData ? `${toPersianDigits(consistencyScore)}٪` : '--',
      statusLabel: hasData ? t("Circadian Alignment") : t("No Data"),
      heroReading: hasData ? t("94% Schedule Consistency") : '--',
      heroSub: hasData ? t("Bedtime: 23:30 · Wake: 07:15 (Variance: ±10m)") : t("No sleep schedule logged"),
      assistantHeadline: isFa ? 'همگرایی دقیق با پنجره ترشح ملاتونین' : 'Perfect circadian melatonin synchronization',
      assistantDescription: isFa
        ? 'ثبات ساعت خواب در روزهای هفته باعث شده ساعت بیولوژیکی بدن (هسته سوپراکیاسماتیک) در هماهنگ‌ترین وضعیت با ریتم شبانه‌روزی باشد و بیداری طبیعی و باانرژی رخ دهد.'
        : 'Regular sleep schedule maintains master circadian pacemaker alignment.',
      assistantAction: t("Lock bedtime anchor"),
      scienceHeadline: t("Circadian Rhythm Biology"),
      scienceDescription: isFa
        ? 'حتی با مدت زمان کافی، نوسان زیاد در ساعت خوابیدن باعث جت‌لگ اجتماعی (Social Jetlag)، کاهش حساسیت به انسولین و افت عملکرد شناختی و سیستم ایمنی می‌شود.'
        : 'Bedtime consistency stabilizes cortisol and body temperature cycles for sustained daytime energy.',
    },
    need: {
      title: t("Sleep Need"),
      icon: 'dumbbell',
      color: '#F59E0B',
      scoreText: isFa
        ? `${toPersianDigits(Math.floor(needMinutes / 60))}:${toPersianDigits(String(needMinutes % 60).padStart(2, '0'))}`
        : `${Math.floor(needMinutes / 60)}h ${needMinutes % 60}m`,
      statusLabel: t("Strain-Calibrated Need"),
      heroReading: isFa
        ? `${toPersianDigits(Math.floor(needMinutes / 60))} ساعت و ${toPersianDigits(needMinutes % 60)} دقیقه`
        : `${Math.floor(needMinutes / 60)}h ${needMinutes % 60}m`,
      heroSub: isFa ? 'خواب پایه ۷:۳۰ ساعت + ۴۵ دقیقه اضافه جهت ترمیم فیبرهای عضلانی' : 'Baseline 7h 30m + 45m athletic strain surcharge',
      assistantHeadline: isFa ? 'بار تمرینی سنگین امروز نیاز به استراحت را افزایش داده است' : 'High workout strain increases restorative sleep need',
      assistantDescription: isFa
        ? 'با توجه به حجم تمرینات و استرس عضلانی، نیاز فیزیولوژیک امشب شما ۴۵ دقیقه بیشتر از شب‌های عادی است تا ذخایر گلیکوژن و بافت‌های عضلانی کاملاً ترمیم شوند.'
        : 'Muscular strain elevated tonight’s restorative sleep threshold for optimal protein synthesis.',
      assistantAction: t("Schedule 20m power nap"),
      scienceHeadline: t("Athletic Sleep Need Formula"),
      scienceDescription: isFa
        ? 'نیاز به خواب بر اساس سه فاکتور محاسبه می‌شود: پایه ژنتیکی فرد، کسری خواب انباشته شب‌های اخیر، و بار مکانیکی/قلبی-عروقی تمرینات روزانه.'
        : 'Integrates strain telemetry, sleep debt accumulation, and metabolic demand for precision recovery.',
    },
    stress: {
      title: t("Night Stress"),
      icon: 'heart',
      color: '#8B5CF6',
      scoreText: hasData && hrvMs != null ? `${toPersianDigits(Math.min(100, Math.round((hrvMs / 70) * 100)))}٪` : '--',
      statusLabel: hasData ? t("Deep Parasympathetic Rest") : t("No Data"),
      heroReading: hasData && hrvMs != null ? t('HRV: {0} ms', isFa ? toPersianDigits(hrvMs) : hrvMs) : '--',
      heroSub: hasData ? t("Night Stress: 18% · Vagal nerve dominance") : t("No night stress telemetry logged"),
      assistantHeadline: isFa ? 'تعادل ایده‌آل سیستم عصبی خودمختار در طول شب' : 'Optimal autonomic nervous recovery',
      assistantDescription: isFa
        ? 'تغییرپذیری ضربان قلب (HRV) در طول ساعات نیمه‌شب به اوج خود رسیده که نشانه کاهش هورمون کورتیزول، افت فشار خون و آرامش کامل روانی و فیزیکی است.'
        : 'High parasympathetic tone indicates full adaptation to daytime cognitive and physical stressors.',
      assistantAction: t("Start bedtime box breathing"),
      scienceHeadline: t("HRV & Autonomic Tone"),
      scienceDescription: isFa
        ? 'تغییرپذیری ضربان قلب (HRV RMSSD) دقیق‌ترین شاخص سنجش ریکاوری سیستم عصبی خودمختار است. HRV بالاتر در خواب نشانگر انعطاف‌پذیری قلبی و بازگشت سریع به حالت آرامش است.'
        : 'HRV measures beat-to-beat variability dictated by the vagus nerve during non-REM sleep.',
    },
    recovery: {
      title: t("Night Recovery"),
      icon: 'bolt',
      color: '#3B82F6',
      scoreText: hasData && durationMinutes != null
        ? `${toPersianDigits(Math.min(100, Math.max(50, Math.round(((deepMinutes + remMinutes) / durationMinutes) * 200))))}٪`
        : '--',
      statusLabel: hasData ? t("CNS Fully Restored") : t("No Data"),
      heroReading: hasData && durationMinutes != null
        ? (isFa ? `${toPersianDigits(Math.min(100, Math.max(50, Math.round(((deepMinutes + remMinutes) / durationMinutes) * 200))))}٪ ریکاوری` : '91% CNS Recovery')
        : '--',
      heroSub: isFa ? `خواب عمیق: ${toPersianDigits(deepMinutes)} دقیقه · نبض استراحت: ${toPersianDigits(restingBpm)} BPM` : `Deep: ${deepMinutes}m · Resting HR: ${restingBpm} bpm`,
      assistantHeadline: isFa ? 'سیستم عصبی مرکزی آماده برای جلسه تمرین فردا' : 'CNS fully primed for tomorrow’s heavy session',
      assistantDescription: isFa
        ? 'ترکیب مطلوب خواب عمیق (ترمیم جسمی) و فاز REM (تثبیت مهارت‌های حرکتی و عصبی) باعث شده آمادگی شما برای تمرینات فردا در بالاترین سطح قرار گیرد.'
        : 'High slow-wave sleep volume and deep sleeping heart rate dip enable maximum training load tolerance.',
      assistantAction: t("View Readiness recommendation"),
      scienceHeadline: t("Physiological Restoration"),
      scienceDescription: isFa
        ? 'در طول خواب عمیق، جریان خون به عضلات هدایت شده و میکروتروماهای فیبرهای عضلانی ترمیم می‌شوند. فاز REM نیز حافظه عصبی حرکات ورزشی و چابکی عصبی را احیا می‌کند.'
        : 'Slow-wave sleep drives anabolic repair while REM consolidates motor patterns and neuromuscular speed.',
    },
    deep: {
      title: t("Deep Sleep Stage"),
      icon: 'bolt',
      color: '#8B5CF6',
      scoreText: hasData && deepMinutes != null ? `${toPersianDigits(deepMinutes)} د` : '--',
      statusLabel: hasData
        ? (durationMinutes > 0 && Math.round((deepMinutes / durationMinutes) * 100) >= 18 ? t("Optimal Slow-Wave") : t("Sub-optimal Slow-Wave"))
        : t("No Data"),
      heroReading: hasData && deepMinutes != null ? t('{0}m Deep Sleep', isFa ? toPersianDigits(deepMinutes) : deepMinutes) : '--',
      heroSub: hasData && deepMinutes != null && durationMinutes > 0
        ? (isFa ? `${toPersianDigits(Math.round((deepMinutes / durationMinutes) * 100))}٪ از کل خواب · ترشح هورمون رشد و ترمیم بافت‌های عضلانی` : `${Math.round((deepMinutes / durationMinutes) * 100)}% of total sleep · Cellular repair & GH secretion`)
        : t("No deep sleep recorded"),
      assistantHeadline: isFa ? 'بازتولید سلولی و ترمیم فیبرهای عضلانی' : 'Anabolic hormone & cellular repair',
      assistantDescription: isFa
        ? 'خواب امواج آهسته (N3 Slow-Wave) در ساعات ابتدایی شب متمرکز است. در این مرحله فشار خون کاهش یافته و حداکثر ترشح هورمون رشد انسانی (HGH) برای ریکاوری فیزیکی رخ می‌دهد.'
        : 'Slow-wave sleep drives systemic protein synthesis, tissue repair, and musculoskeletal restoration.',
      assistantAction: t("Deep sleep hygiene guide"),
      scienceHeadline: t("Slow-Wave Sleep Mechanics"),
      scienceDescription: isFa
        ? 'خواب عمیق امواج دلتا را در مغز فعال می‌کند، تخلیه مواد زائد متابولیک از سیستم لنفاوی را به حداکثر رسانده و آسیب‌های ریز ناشی از تمرینات سنگین را بازسازی می‌نماید.'
        : 'Deep N3 sleep enables glymphatic clearance of neurotoxic metabolic byproducts and restores systemic ATP reserves.',
    },
    rem: {
      title: t("REM Sleep Stage"),
      icon: 'sparkles',
      color: '#EC4899',
      scoreText: hasData && remMinutes != null ? `${toPersianDigits(remMinutes)} د` : '--',
      statusLabel: hasData
        ? (durationMinutes > 0 && Math.round((remMinutes / durationMinutes) * 100) >= 20 ? t("Optimal Cognitive REM") : t("Moderate Cognitive REM"))
        : t("No Data"),
      heroReading: hasData && remMinutes != null ? t('{0}m REM Sleep', isFa ? toPersianDigits(remMinutes) : remMinutes) : '--',
      heroSub: hasData && remMinutes != null && durationMinutes > 0
        ? (isFa ? `${toPersianDigits(Math.round((remMinutes / durationMinutes) * 100))}٪ از کل خواب · تثبیت مسیرهای عصبی و پردازش احساسی` : `${Math.round((remMinutes / durationMinutes) * 100)}% of total sleep · Neural motor consolidation`)
        : t("No REM sleep recorded"),
      assistantHeadline: isFa ? 'تثبیت الگوهای مهارتی و حافظه حرکتی' : 'Neuromuscular pattern consolidation',
      assistantDescription: isFa
        ? 'مرحله حرکات سریع چشم (REM) مغز را در وضعیت شبیه به بیداری فعال می‌کند، تجربیات و تکنیک‌های ورزشی آموخته‌شده را در قشر حرکتی مغز تثبیت کرده و تمرکز شناختی فردا را تضمین می‌نماید.'
        : 'REM sleep consolidates procedural motor memories and resets cognitive neurotransmitters.',
      assistantAction: t("Optimize morning REM cycle"),
      scienceHeadline: t("Cognitive & Neuroplasticity Role"),
      scienceDescription: isFa
        ? 'بخش عمده خواب REM در ثلث آخر خواب رخ می‌دهد؛ بنابراین بیدار شدن ناگهانی زودهنگام مستقیماً این فاز حیاتی را کوتاه کرده و بازسازی عصبی-روانی را مختل می‌کند.'
        : 'Occurring predominantly in late sleep cycles, REM is essential for neuroplasticity and emotional regulation.',
    },
    light: {
      title: t("Light Sleep Stage"),
      icon: 'clock',
      color: '#6366F1',
      scoreText: hasData && lightMinutes != null ? `${toPersianDigits(lightMinutes)} د` : '--',
      statusLabel: hasData ? t("Baseline Transition") : t("No Data"),
      heroReading: hasData && lightMinutes != null ? t('{0}m Light Sleep', isFa ? toPersianDigits(lightMinutes) : lightMinutes) : '--',
      heroSub: hasData && lightMinutes != null && durationMinutes > 0
        ? (isFa ? `${toPersianDigits(Math.round((lightMinutes / durationMinutes) * 100))}٪ از کل خواب · انتقال ملایم میان چرخه‌های خواب` : `${Math.round((lightMinutes / durationMinutes) * 100)}% of total sleep · Sleep cycle buffer`)
        : t("No light sleep recorded"),
      assistantHeadline: isFa ? 'انتقال فیزیولوژیک و تثبیت چرخه‌ها' : 'Physiological transition & buffering',
      assistantDescription: isFa
        ? 'خواب سبک (مراحل N1 و N2) بیش از نیمی از خواب طبیعی انسان را تشکیل می‌دهد و با دوک‌های خواب (Sleep Spindles) به سازماندهی اطلاعات روزانه کمک می‌کند.'
        : 'Encompassing N1 and N2 stages, light sleep prepares the central nervous system for deep restorative phases.',
      assistantAction: t("Review overall sleep hygiene"),
      scienceHeadline: t("N1/N2 Sleep Architecture"),
      scienceDescription: isFa
        ? 'دوک‌های خواب در مرحله N2 نقش مهمی در انتقال حافظه کوتاه‌مدت به بلندمدت و حفظ ثبات خواب در برابر محرک‌های صوتی ضعیف ایفا می‌کنند.'
        : 'Sleep spindles and K-complexes protect cortical stability and mediate synaptic plasticity.',
    },
    awake: {
      title: t("Awake Duration (WASO)"),
      icon: 'sun',
      color: '#F59E0B',
      scoreText: hasData && awakeMinutes != null ? `${toPersianDigits(awakeMinutes)} د` : '--',
      statusLabel: hasData ? (awakeMinutes <= 30 ? t("Minimal Interruption") : t("Fragmented Sleep")) : t("No Data"),
      heroReading: hasData && awakeMinutes != null ? t('{0}m Awake Time', isFa ? toPersianDigits(awakeMinutes) : awakeMinutes) : '--',
      heroSub: hasData && awakeMinutes != null
        ? (isFa ? (awakeMinutes <= 30 ? 'بازه بیداری در محدوده استاندارد سلامت' : 'وقفه و گسستگی خواب نیازمند بازبینی شرایط اتاق') : (awakeMinutes <= 30 ? 'Normal physiologic wakefulness' : 'Elevated WASO indicates micro-arousals'))
        : t("No awake duration recorded"),
      assistantHeadline: isFa ? 'کاهش وقفه‌های شبانه و ثبات خواب' : 'Minimizing sleep fragmentation',
      assistantDescription: isFa
        ? 'بیداری‌های کوتاه چندثانیه‌ای طبیعی هستند اما وقفه‌های طولانی ناشی از دمای نامناسب اتاق، نور ناخواسته یا استرس روزانه مانع از تکمیل فازهای عمیق می‌شوند.'
        : 'Brief micro-awakenings are physiological, but prolonged awakenings disrupt slow-wave sleep consolidation.',
      assistantAction: t("Optimize bedroom environment"),
      scienceHeadline: t("WASO Clinical Parameter"),
      scienceDescription: isFa
        ? 'شاخص WASO (Wake After Sleep Onset) زمان کل بیداری پس از شروع خواب اولیه را می‌سنجد. مقادیر زیر ۳۰ دقیقه نشان‌دهنده یکپارچگی بالای ساختار خواب است.'
        : 'WASO quantifies nocturnal wakefulness post sleep-onset; values under 30 minutes indicate intact sleep consolidation.',
    },
  }
}
