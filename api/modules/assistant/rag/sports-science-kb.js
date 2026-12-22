/* Compact, evidence-grounded Sports Science Knowledge Base for AI Assistant RAG.
 *
 * Pure in-memory static reference (~24 KB, zero fs/DB/network overhead).
 * Every entry includes: summary, actionable protocol, caution/limitation,
 * evidence level, and real peer-reviewed consensus/meta-analysis citation.
 */

export const SPORTS_SCIENCE_KB = [
  {
    id: 'hypertrophy_volume_frequency',
    category: 'hypertrophy',
    titleFa: 'حجم هفتگی و فرکانس تمرین برای هایپرتروفی',
    keywords: ['حجم', 'ست', 'هفتگی', 'اسپلیت', 'برنامه', 'تقسیم', 'ppl', 'هایپرتروفی', 'عضله سازی', 'عضله‌سازی', 'فرکانس', 'volume', 'split', 'hypertrophy'],
    evidenceLevel: 'strong',
    citation: 'Schoenfeld et al. (2017, 2016) — Journal of Sports Sciences / Sports Medicine',
    summaryFa: 'برای اکثر ورزشکاران، ۱۰ تا ۲۰ ست مؤثر هفتگی به ازای هر گروه عضلانی (تقسیم‌شده در حداقل ۲ جلسه در هفته) تعادل مناسبی میان رشد عضلانی و ریکاوری ایجاد می‌کند.',
    protocolFa: 'ست‌های اصلی هر عضله را بشمارید؛ اگر ریکاوری خوب است ولی پیشرفت متوقف شده، ۲ ست در هفته اضافه کنید و هر جلسه بیش از ۸–۱۰ ست برای یک عضله نگذارید.',
    cautionFa: 'برای مبتدی‌ها ۸ تا ۱۲ ست هفتگی کافی است؛ حجم بالا بدون خواب و تغذیهٔ کافی فقط خستگی انباشته می‌سازد.',
  },
  {
    id: 'progressive_overload_rir',
    category: 'strength',
    titleFa: 'اضافه‌بار تدریجی و مقیاس RIR / RPE',
    keywords: ['اضافه بار', 'اضافه‌بار', 'وزنه', 'rir', 'rpe', 'واماندگی', 'استپ', 'رشد قدرت', 'progressive', 'overload', 'failure'],
    evidenceLevel: 'strong',
    citation: 'Schoenfeld & Grgic (2019); Helms et al. (2016)',
    summaryFa: 'پیشرفت دوگانه (ابتدا تثبیت تکرار در تمام ست‌ها، سپس افزایش ۲.۵ تا ۵ درصدی وزنه) مطمئن‌ترین الگوی اضافه‌بار است و حفظ RIR 1–2 در حرکات چندمفصلی خستگی عصبی را کنترل می‌کند.',
    protocolFa: 'وقتی در همهٔ ست‌های یک حرکت به سقف بازهٔ تکرار رسیدید (مثلاً ۳×۱۰ با فرم سالم)، جلسهٔ بعد وزنه را ۲.۵ کیلو بالا ببرید و از ابتدای بازه (مثلاً ۸ تکرار) ادامه دهید.',
    cautionFa: 'بالا بردن وزنه به قیمت خراب شدن فرم یا کاهش دامنهٔ حرکتی (ROM) اضافه‌بار واقعی نیست و ریسک آسیب را بالا می‌برد.',
  },
  {
    id: 'rep_ranges_tension',
    category: 'hypertrophy',
    titleFa: 'بازهٔ تکرار بهینه (قدرت در برابر هایپرتروفی)',
    keywords: ['تکرار', 'رنج', 'قدرت', 'هایپرتروفی', 'سنگین', 'سبک', 'rep range', 'strength', 'reps'],
    evidenceLevel: 'strong',
    citation: 'Schoenfeld et al. (2017, 2021) — Load & Rep-Range Meta-Analysis',
    summaryFa: 'اگر ست‌ها نزدیک به واماندگی اجرا شوند، هایپرتروفی در بازهٔ ۵ تا ۳۰ تکرار تقریباً مشابه است؛ اما برای بیشینه قدرت (1RM) کار در بازهٔ ۱ تا ۵ تکرار با بار سنگین برتری واضح دارد.',
    protocolFa: 'حرکات اصلی چندمفصلی را در بازهٔ ۵ تا ۸ تکرار و حرکات کمکی/ایزولیشن را در بازهٔ ۸ تا ۱۵ تکرار برنامه‌ریزی کنید تا هم قدرت بالا برود هم فشار مفصلی کنترل شود.',
    cautionFa: 'تکرارهای خیلی بالا (۲۰–۳۰) سوزش و خستگی متابولیک شدیدی دارند و در حرکات سنگین مثل اسکوات ممکن است قبل از خستگی عضله، نفس یا فرم کم بیاورد.',
  },
  {
    id: 'rest_intervals',
    category: 'hypertrophy',
    titleFa: 'زمان استراحت بین ست‌ها',
    keywords: ['استراحت', 'تایمر', 'بین ست', 'ثانیه', 'دقیقه', 'rest', 'interval'],
    evidenceLevel: 'moderate',
    citation: 'Schoenfeld et al. (2016); Grgic et al. (2017)',
    summaryFa: 'در حرکات چندمفصلی سنگین (اسکوات، پرس، ددلیفت)، استراحت ۲ تا ۳ دقیقه حجم کل مؤثر را بالاتر می‌برد؛ در حرکات ایزولیشن ۶۰ تا ۹۰ ثانیه معمولاً کافی است.',
    protocolFa: 'تایمر استراحت را برای حرکات چندمفصلی روی ۲:۳۰ دقیقه و برای حرکات تک‌مفصلی روی ۷۵–۹۰ ثانیه تنظیم کنید تا افت تکرار در ست‌های بعدی شدید نشود.',
    cautionFa: 'استراحت زیر ۶۰ ثانیه در حرکات سنگین شاید حس «پمپ» بدهد اما معمولاً باعث افت وزنه‌برداری و کاهش تنش مکانیکی کل می‌شود.',
  },
  {
    id: 'deload_fatigue',
    category: 'recovery',
    titleFa: 'دی‌لود و مدیریت خستگی سیستماتیک',
    keywords: ['دیلود', 'دی‌لود', 'خستگی', 'بیش تمرینی', 'بیش‌تمرینی', 'افت رکورد', 'ریکاوری', 'deload', 'fatigue', 'overtraining'],
    evidenceLevel: 'moderate',
    citation: 'Bell et al. (2023) — Deloading Practices Consensus',
    summaryFa: 'پس از ۴ تا ۸ هفته تمرین سنگین یا هنگام افت هم‌زمان رکورد، خواب و انگیزه، یک هفته دی‌لود خستگی تجمعی را تخلیه کرده و آمادگی برای چرخهٔ بعد را برمی‌گرداند.',
    protocolFa: 'در هفتهٔ دی‌لود، تعداد ست‌ها را ۴۰ تا ۵۰ درصد کم کنید و وزنه را حدود ۱۰ تا ۲۰ درصد سبک‌تر بزنید (RIR 3–4)؛ تمرین را کامل قطع نکنید تا الگوی حرکتی حفظ شود.',
    cautionFa: 'اگر خستگی فقط به‌خاطر ۱–۲ شب کم‌خوابی است، اصلاح خواب اولویت دارد نه دی‌لود زودهنگام.',
  },
  {
    id: 'protein_intake_distribution',
    category: 'nutrition',
    titleFa: 'نیاز روزانه و توزیع پروتئین',
    keywords: ['پروتئین', 'وی', 'سنتز', 'لوسین', 'وعده', 'protein', 'whey', 'mps', 'leucine'],
    evidenceLevel: 'strong',
    citation: 'Morton et al. (2018) — BJSM Meta-Analysis; ISSN Protein Position Stand (2017)',
    summaryFa: 'برای بیشینه حفظ و ساخت عضله، دریافت ۱.۶ تا ۲.۲ گرم پروتئین به ازای هر کیلوگرم وزن بدن در روز (در ۳ تا ۵ وعده) مؤثرترین بازهٔ علمی است.',
    protocolFa: 'در هر وعدهٔ اصلی حدود ۲۵ تا ۴۵ گرم پروتئین باکیفیت (مرغ، تخم‌مرغ، ماهی، لبنیات، حبوبات ترکیبی یا وی) قرار دهید تا آستانهٔ لوسین برای سنتز پروتئین تأمین شود.',
    cautionFa: 'افزایش پروتئین بالای ۲.۴ گرم/ک‌گ معمولاً سود عضله‌سازی اضافه‌ای ندارد و ممکن است جای کربوهیدرات موردنیاز انرژی تمرین را بگیرد.',
  },
  {
    id: 'creatine_monohydrate',
    category: 'supplements',
    titleFa: 'کراتین مونوهیدرات (دوز و ایمنی)',
    keywords: ['کراتین', 'مونوهیدرات', 'بارگیری', 'کلیه', 'آب', 'مکمل', 'creatine', 'monohydrate'],
    evidenceLevel: 'strong',
    citation: 'Kreider et al. (2017) — ISSN Position Stand on Creatine',
    summaryFa: 'دوز روزانهٔ ۳ تا ۵ گرم کراتین مونوهیدرات بدون نیاز به دورهٔ بارگیری طی ۳ تا ۴ هفته ذخایر عضلانی را اشباع می‌کند و یکی از مستندترین مکمل‌ها برای قدرت است.',
    protocolFa: 'هر روز (حتی روزهای استراحت) ۳ تا ۵ گرم کراتین مونوهیدرات همراه وعدهٔ غذایی یا بعد از تمرین و با آب کافی مصرف کنید؛ تداوم روزانه از ساعت مصرف مهم‌تر است.',
    cautionFa: 'در افراد با سابقهٔ بیماری کلیوی، مصرف کراتین باید با نظر پزشک باشد. افزایش ۱–۲ کیلویی وزن در هفته‌های اول طبیعی و ناشی از آب داخل‌عضلانی است.',
  },
  {
    id: 'caffeine_timing',
    category: 'supplements',
    titleFa: 'کافئین قبل از تمرین و اثر روی خواب',
    keywords: ['کافئین', 'قهوه', 'پری ورک اوت', 'پری‌ورک‌اوت', 'خواب', 'بی خوابی', 'caffeine', 'coffee', 'preworkout'],
    evidenceLevel: 'strong',
    citation: 'Guest et al. (2021) — ISSN Position Stand on Caffeine; Drake et al. (2013)',
    summaryFa: 'دوز ۳ تا ۶ میلی‌گرم به ازای هر کیلوگرم وزن بدن، ۳۰ تا ۶۰ دقیقه پیش از تمرین عملکرد قدرتی و استقامتی را بهبود می‌دهد، اما مصرف دیرهنگام خواب عمیق را تخریب می‌کند.',
    protocolFa: 'مرز قطع کافئین را حداقل ۶ تا ۸ ساعت پیش از زمان خواب بگذارید و برای شروع از دوز کمتر (~۲–۳ میلی‌گرم/ک‌گ، معادل یک تا دو شات اسپرسو) استفاده کنید.',
    cautionFa: 'مجموع کافئین روزانه برای بزرگسالان سالم بهتر است از ۴۰۰ میلی‌گرم فراتر نرود؛ در افراد مستعد اضطراب یا تپش قلب دوز پایین‌تر توصیه می‌شود.',
  },
  {
    id: 'sleep_recovery',
    category: 'recovery',
    titleFa: 'خواب و ترمیم عضلانی',
    keywords: ['خواب', 'کم خوابی', 'کم‌خوابی', 'هورمون رشد', 'تستوسترون', 'ریکاوری', 'sleep', 'insomnia'],
    evidenceLevel: 'strong',
    citation: 'National Sleep Foundation (2015); Knowles et al. (2018)',
    summaryFa: 'اکثر بزرگسالان به ۷ تا ۹ ساعت خواب شبانه نیاز دارند. کم‌خوابی مزمن سنتز پروتئین عضلانی، حساسیت به انسولین و تمرکز عصبی را کاهش داده و خطر آسیب را بالا می‌برد.',
    protocolFa: 'ساعت بیدار شدن را حتی در آخر هفته در بازهٔ ±۴۵ دقیقه ثابت نگه دارید، نور صفحه را ۶۰ دقیقه قبل از خواب کم کنید و دمای اتاق را خنک نگه دارید.',
    cautionFa: 'جبران کامل کم‌خوابی هفته با خواب طولانی آخر هفته معمولاً ریتم شبانه‌روزی (Jetlag اجتماعی) را به هم می‌زند.',
  },
  {
    id: 'fat_loss_muscle_retention',
    category: 'nutrition',
    titleFa: 'کسری کالری و حفظ عضله در دوران کات',
    keywords: ['کات', 'چربی سوزی', 'چربی‌سوزی', 'رژیم', 'کاهش وزن', 'کسری کالری', 'cut', 'deficit', 'fat loss'],
    evidenceLevel: 'strong',
    citation: 'Helms et al. (2014); Garthe et al. (2011)',
    summaryFa: 'نرخ کاهش وزن ۰.۵ تا ۱ درصد وزن بدن در هفته، همراه با تمرین مقاومتی سنگین و پروتئین بالاتر (۱.۸ تا ۲.۴ گرم/ک‌گ)، بیشترین چربی‌سوزی را با کمترین افت عضله می‌دهد.',
    protocolFa: 'کسری کالری ملایم (۳۰۰ تا ۵۰۰ کالری زیر نگهداری) انتخاب کنید و میانگین وزن هفتگی را بسنجید، نه نوسان روزانهٔ ترازو را.',
    cautionFa: 'کسری کالری خیلی تند (>۲۵٪) به سرعت هورمون‌های گرسنگی، خستگی و تحلیل عضلانی را تشدید می‌کند.',
  },
  {
    id: 'warmup_ramp_up',
    category: 'training',
    titleFa: 'پروتکل گرم‌کردن و ست‌های صعودی',
    keywords: ['گرم', 'گرم کردن', 'موبیلیتی', 'کشش', 'آماده سازی', 'آماده‌سازی', 'رمپ', 'warmup', 'mobility', 'ramp'],
    evidenceLevel: 'moderate',
    citation: 'McCrary et al. (2015) — Dynamic Warm-up & Performance Review',
    summaryFa: 'پروتکل بهینه شامل ۳ تا ۵ دقیقه تحرک عمومی و موبیلیتی پویا، سپس ست‌های صعودی با ۵۰٪، ۷۵٪ و ۹۰٪ وزنهٔ کاری (تکرار کم بدون خستگی) است.',
    protocolFa: 'قبل از اولین حرکت سنگین: ۱ ست ۸ تکراری با ۵۰٪، ۱ ست ۳–۴ تکراری با ۷۵٪ و ۱ ست ۱–۲ تکراری با ۹۰٪ وزنهٔ کاری بزنید.',
    cautionFa: 'کشش ایستای طولانی (بیش از ۶۰ ثانیه روی هر عضله) بلافاصله قبل از تمرین قدرتی سنگین می‌تواند توان انفجاری را موقتاً کم کند.',
  },
  {
    id: 'hydration_electrolytes',
    category: 'nutrition',
    titleFa: 'آب‌رسانی و الکترولیت‌ها در تمرین',
    keywords: ['آب', 'هیدراتاسیون', 'کم آبی', 'کم‌آبی', 'الکترولیت', 'سدیم', 'گرفتگی', 'hydration', 'water', 'electrolyte', 'sodium'],
    evidenceLevel: 'strong',
    citation: 'ACSM Fluid Replacement Position Stand (2007); Thomas et al. (2016)',
    summaryFa: 'کاهش بیش از ۲ درصد وزن بدن از طریق تعریق عملکرد قدرتی و تمرکز را افت می‌دهد. در تمرین‌های طولانی یا هوای گرم جایگزینی سدیم و الکترولیت‌ها حیاتی است.',
    protocolFa: '۲ تا ۴ ساعت قبل از تمرین حدود ۵–۷ میلی‌لیتر آب به ازای هر کیلوگرم وزن بنوشید و در تمرین‌های بالای ۶۰ دقیقه یا تعریق شدید کمی نمک/الکترولیت اضافه کنید.',
    cautionFa: 'نوشیدن آب زیاد بدون سدیم در تمرین‌های استقامتی خیلی طولانی می‌تواند باعث افت سدیم خون شود.',
  },
  {
    id: 'micronutrients_vitd_omega3',
    category: 'supplements',
    titleFa: 'ویتامین D3، امگا-۳ و منیزیم در ورزشکاران',
    keywords: ['ویتامین d', 'د۳', 'امگا', 'منیزیم', 'زینک', 'آهن', 'کمبود', 'vitamin d', 'omega', 'magnesium', 'zinc'],
    evidenceLevel: 'moderate',
    citation: 'IOC Consensus Statement on Dietary Supplements (2018); NIH ODS',
    summaryFa: 'مکمل‌های ریزمغذی بیشترین فایده را هنگام وجود کمبود واقعی دارند. ویتامین D3 و امگا-۳ همراه وعدهٔ حاوی چربی جذب بالاتری دارند.',
    protocolFa: 'قبل از مصرف دوزهای بالای ویتامین D3 یا آهن، سطح خونی را در آزمایش بررسی کنید؛ منیزیم گلیسینات/سیترات معمولاً عصر یا شب تحمل گوارشی بهتری دارد.',
    cautionFa: 'مصرف خودسرانهٔ دوزهای خیلی بالای ویتامین‌های محلول در چربی (A/D/E/K) یا آهن بدون کمبود می‌تواند سمی باشد.',
  },
  {
    id: 'concurrent_training',
    category: 'training',
    titleFa: 'تداخل هوازی و بدنسازی (Concurrent Training)',
    keywords: ['هوازی', 'کاردیو', 'دویدن', 'هم‌زمان', 'همزمان', 'تداخل', 'cardio', 'running', 'concurrent', 'interference'],
    evidenceLevel: 'moderate',
    citation: 'Schumann et al. (2022) — Sports Medicine Meta-Analysis',
    summaryFa: 'هوازی با شدت ملایم تا متوسط معمولاً رشد عضله را مختل نمی‌کند، اما دویدن سنگین درست قبل از تمرین پا می‌تواند کیفیت وزنه زدن را پایین بیاورد.',
    protocolFa: 'اگر هدف اول عضله‌سازی/قدرت است، هوازی را بعد از تمرین وزنه یا با حداقل ۶ ساعت فاصله (ترجیحاً در روز جداگانه یا با شدت Zone 2 مثل دوچرخه/پیاده‌روی شیب‌دار) انجام دهید.',
    cautionFa: 'حجم بالای دویدن پرفشار کنار برنامهٔ سنگین پا، ریسک خستگی تاندون و کندی ریکاوری پایین‌تنه را بالا می‌برد.',
  },
];

const KB_BY_ID = new Map(SPORTS_SCIENCE_KB.map(e => [e.id, e]));

const normalizeText = value => String(value || '')
  .normalize('NFKC')
  .toLowerCase()
  .replace(/[يى]/g, 'ی')
  .replace(/ك/g, 'ک')
  .replace(/[\u200c\u200d]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

export function getSportsScienceEntry(id) {
  return KB_BY_ID.get(String(id || '').trim()) || null;
}

/**
 * Retrieve the top matching evidence-based sports science entries for a query.
 * Pure, deterministic, O(N * K) with zero I/O or heap churn.
 */
export function searchSportsScienceKB(query, { limit = 3, category = null } = {}) {
  const q = normalizeText(query);
  if (!q) return [];

  const scored = [];
  for (const entry of SPORTS_SCIENCE_KB) {
    if (category && entry.category !== category) continue;
    let score = 0;
    const titleNorm = normalizeText(entry.titleFa);
    if (titleNorm.includes(q)) score += 6;
    for (const kw of entry.keywords) {
      const k = normalizeText(kw);
      if (k && q.includes(k)) score += k.includes(' ') ? 4 : 3;
    }
    if (score > 0) {
      scored.push({ ...entry, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || (a.evidenceLevel === 'strong' ? -1 : 1));
  return scored.slice(0, Math.max(1, limit));
}

export function formatSportsScienceChunks(entries = []) {
  return entries
    .map(e => (
      `[${e.titleFa} · شواهد: ${e.evidenceLevel === 'strong' ? 'قوی' : 'متوسط'}]\n` +
      `• خلاصه: ${e.summaryFa}\n` +
      `• پروتکل عملی: ${e.protocolFa}\n` +
      `• احتیاط: ${e.cautionFa}\n` +
      `• منبع: ${e.citation}`
    ))
    .join('\n\n');
}
