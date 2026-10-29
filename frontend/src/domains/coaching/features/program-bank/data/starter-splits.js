/**
 * Starter Splits for Coach Program Bank (اسپلیت‌ها و برنامه‌های پیش‌فرض بانک برنامه‌های مربی)
 * Pre-configured professional workout splits with realistic sets, reps, loads, and coaching cues.
 */

export const STARTER_SPLITS = [
  {
    id: 'split_ppl_5d',
    title: 'پوش / پول / لگز ۵ روزه تخصصی (PPL)',
    desc: 'برنامه چرخشی ۵ جلسه در هفته با تفکیک عضلات فشاری، کششی و پایین‌تنه با تمرکز بر هایپرتروفی و حجم خالص',
    category: 'splits',
    daysCount: 5,
    days: [
      {
        dayId: 'ppl_d1_push',
        title: 'روز ۱: عضلات فشاری الف (سینه، جلو سرشانه، پشت بازو)',
        targetMuscles: 'سینه، سرشانه قدامی، پشت بازو',
        exercises: [
          { id: '0025', name: 'پرس سینه با هالتر', sets: 4, reps: '8-10', rpe: '8.5', restSec: 90, load: '80kg', setType: 'normal', cue: 'انقباض اسکاپولا، مکث کوتاه روی سینه' },
          { id: '0314', name: 'پرس بالا سینه با دمبل', sets: 3, reps: '10-12', rpe: '8', restSec: 75, load: '28kg', setType: 'normal', cue: 'دامنه کامل کشش عضلات بالاسینه' },
          { id: '0171', name: 'کراس‌اوور سیم‌کش از پایین', sets: 3, reps: '12-15', rpe: '9', restSec: 60, load: '15kg', setType: 'dropset', cue: 'انقباض اوج در بالای حرکت' },
          { id: '0334', name: 'نشر از جانب دمبل (لترال ریز)', sets: 4, reps: '12-15', rpe: '9', restSec: 60, load: '12kg', setType: 'normal', cue: 'کنترل کامل در فاز منفی' },
          { id: '0586', name: 'پشت بازو سیم‌کش طناب', sets: 3, reps: '12-15', rpe: '8.5', restSec: 60, load: '25kg', setType: 'normal', cue: 'تفکیک دست‌ها در پایین فاز مثبت' },
        ],
      },
      {
        dayId: 'ppl_d2_pull',
        title: 'روز ۲: عضلات کششی الف (زیربغل، دلتوئید خلفی، جلو بازو)',
        targetMuscles: 'لتیسیموس دورسی، کول، جلو بازو',
        exercises: [
          { id: '0027', name: 'زیربغل هالتر خم مچ برعکس', sets: 4, reps: '8-10', rpe: '8.5', restSec: 90, load: '70kg', setType: 'normal', cue: 'کشش عمیق زیربغل و هدایت آرنج به لگن' },
          { id: '0150', name: 'سیم‌کش از بالا دست باز (لت)', sets: 4, reps: '10-12', rpe: '8', restSec: 75, load: '60kg', setType: 'normal', cue: 'پرهیز از تاب دادن بالاتنه' },
          { id: '1323', name: 'قایقی سیم‌کش نشسته', sets: 3, reps: '10-12', rpe: '8.5', restSec: 60, load: '55kg', setType: 'normal', cue: 'جمع کردن کتف‌ها در پایان حرکت' },
          { id: '0313', name: 'فیس پول سیم‌کش با طناب', sets: 3, reps: '15-20', rpe: '8', restSec: 60, load: '20kg', setType: 'normal', cue: 'سلامت مفصل شانه و چرخش خارجی بازو' },
          { id: '0031', name: 'جلو بازو هالتر لاری/EZ', sets: 3, reps: '10-12', rpe: '8.5', restSec: 60, load: '30kg', setType: 'normal', cue: 'تمرکز بر پیک انقباض عضله دوسر' },
        ],
      },
      {
        dayId: 'ppl_d3_legs',
        title: 'روز ۳: عضلات پایین‌تنه (چهارسر ران، باسن، ساق)',
        targetMuscles: 'چهارسر، همسترینگ، سرینی، ساق',
        exercises: [
          { id: '0043', name: 'اسکوات پا با هالتر', sets: 4, reps: '8-10', rpe: '8.5', restSec: 120, load: '90kg', setType: 'normal', cue: 'عمق موازی ران‌ها، فشار روی مرکز کف پا' },
          { id: '0739', name: 'پرس پا دستگاه زاویه‌دار', sets: 4, reps: '10-12', rpe: '8.5', restSec: 90, load: '160kg', setType: 'normal', cue: 'قفل نکردن زانوها در انتهای حرکت' },
          { id: '0585', name: 'پشت پا دستگاه نشسته/خوابیده', sets: 3, reps: '12-15', rpe: '8.5', restSec: 60, load: '45kg', setType: 'normal', cue: 'کشش کنترل‌شده همسترینگ' },
          { id: '0605', name: 'ساق پا ایستاده دستگاه', sets: 4, reps: '15-20', rpe: '9', restSec: 45, load: '60kg', setType: 'normal', cue: 'مکث ۲ ثانیه‌ای در اوج کشش پایین' },
        ],
      },
      {
        dayId: 'ppl_d4_upper_push_pull',
        title: 'روز ۴: بالاتنه تکمیلی (فشار و کشش متقابل)',
        targetMuscles: 'سینه، سرشانه، زیربغل',
        exercises: [
          { id: '0426', name: 'پرس سرشانه هالتر نظامی (OHP)', sets: 4, reps: '6-8', rpe: '8.5', restSec: 90, load: '50kg', setType: 'normal', cue: 'سفت کردن عضلات شکم و باسن' },
          { id: '0314', name: 'پرس سینه دمبل موازی', sets: 3, reps: '10-12', rpe: '8', restSec: 75, load: '26kg', setType: 'normal', cue: 'تمرکز بر بخش میانی سینه' },
          { id: '0150', name: 'زیربغل لت دست مچ برعکس جمع', sets: 3, reps: '10-12', rpe: '8', restSec: 60, load: '55kg', setType: 'normal', cue: 'درگیرسازی حداکثری فیبرهای لوزی' },
          { id: '0241', name: 'جلو بازو دمبل جفت متناوب', sets: 3, reps: '12-12', rpe: '8.5', restSec: 60, load: '14kg', setType: 'normal', cue: 'سوپینیشن کامل مچ دست در بالا' },
        ],
      },
      {
        dayId: 'ppl_d5_posterior_core',
        title: 'روز ۵: زنجیره خلفی و میان‌تنه (ددلیفت و شکم)',
        targetMuscles: 'همسترینگ، فیله کمر، میان‌تنه',
        exercises: [
          { id: '0085', name: 'ددلیفت رومانیایی با هالتر', sets: 4, reps: '8-10', rpe: '8', restSec: 90, load: '85kg', setType: 'normal', cue: 'عقب راندن لگن و حفظ گودی طبیعی کمر' },
          { id: '0334', name: 'نشر خم سیم‌کش / دمبل', sets: 3, reps: '15-15', rpe: '8.5', restSec: 60, load: '10kg', setType: 'normal', cue: 'تقویت دلتوئید خلفی' },
          { id: '0274', name: 'کرانچ سیم‌کش نشسته', sets: 3, reps: '15-20', rpe: '9', restSec: 45, load: '40kg', setType: 'normal', cue: 'خم کردن ستون فقرات بدون فشار به گردن' },
          { id: '0648', name: 'پلنک ایزومتریک استاندارد', sets: 3, reps: '45s', rpe: '8', restSec: 45, load: 'BW', setType: 'normal', cue: 'انقباض همزمان شکم، باسن و عضلات چهارسر' },
        ],
      },
    ],
  },
  {
    id: 'split_upper_lower_4d',
    title: 'بالاتنه / پایین‌تنه ۴ روزه تفکیکی (Upper/Lower)',
    desc: 'برنامه ۴ جلسه در هفته با تقسیم متوازن بالاتنه و پایین‌تنه، ایده آل برای افزایش قدرت و تفکیک در دوره کات',
    category: 'splits',
    daysCount: 4,
    days: [
      {
        dayId: 'ul_d1_upper_a',
        title: 'روز ۱: بالاتنه قدرت الف (سینه، زیربغل، سرشانه)',
        targetMuscles: 'سینه، زیربغل، شانه',
        exercises: [
          { id: '0025', name: 'پرس سینه با هالتر', sets: 4, reps: '6-8', rpe: '8.5', restSec: 90, load: '85kg', setType: 'normal', cue: 'مسیر میله مستقیم، مهار وزنه در پایین' },
          { id: '0027', name: 'زیربغل هالتر خم', sets: 4, reps: '8-10', rpe: '8.5', restSec: 90, load: '75kg', setType: 'normal', cue: 'زاویه تنه ۴۵ درجه، پرهیز از ضربه زدن' },
          { id: '0426', name: 'پرس سرشانه دمبل نشسته', sets: 3, reps: '8-10', rpe: '8', restSec: 75, load: '24kg', setType: 'normal', cue: 'آرنج‌ها زاویه ۷۵ درجه نسبت به بدن' },
          { id: '0586', name: 'پشت بازو دیپ بین دو نیمکت', sets: 3, reps: '10-12', rpe: '8', restSec: 60, load: 'BW+10kg', setType: 'normal', cue: 'پایین رفتن تا زاویه ۹۰ درجه آرنج' },
        ],
      },
      {
        dayId: 'ul_d2_lower_a',
        title: 'روز ۲: پایین‌تنه قدرت الف (اسکوات، همسترینگ، ساق)',
        targetMuscles: 'چهارسر ران، باسن، پشت پا',
        exercises: [
          { id: '0043', name: 'اسکوات هالتر از پشت', sets: 4, reps: '6-8', rpe: '8.5', restSec: 120, load: '95kg', setType: 'normal', cue: 'تنفس دیافراگمی، ستون فقرات خنثی' },
          { id: '0085', name: 'ددلیفت رومانیایی دمبل', sets: 3, reps: '10-12', rpe: '8', restSec: 90, load: '32kg', setType: 'normal', cue: 'کشش در پشت ران بدون خم شدن کمر' },
          { id: '0739', name: 'پرس پا ماشین ۴۵ درجه', sets: 3, reps: '12-12', rpe: '8.5', restSec: 75, load: '140kg', setType: 'normal', cue: 'دامنه حرکتی کنترل‌شده' },
          { id: '0605', name: 'ساق پا دانکی / ایستاده', sets: 4, reps: '15-20', rpe: '9', restSec: 45, load: '50kg', setType: 'normal', cue: 'کشش عمیق در کف حرکت' },
        ],
      },
      {
        dayId: 'ul_d3_upper_b',
        title: 'روز ۳: بالاتنه هایپرتروفی ب (بالاسینه، لت، دلتوئید، بازوها)',
        targetMuscles: 'سینه، لت، سرشانه خلفی، جلو بازو',
        exercises: [
          { id: '0314', name: 'پرس بالا سینه دمبل', sets: 4, reps: '10-12', rpe: '8', restSec: 75, load: '26kg', setType: 'normal', cue: 'زاویه میز ۳۰ درجه' },
          { id: '0150', name: 'سیم‌کش از بالا دست جمع مچ برعکس', sets: 4, reps: '10-12', rpe: '8', restSec: 75, load: '60kg', setType: 'normal', cue: 'کشش حداکثری لت در بالا' },
          { id: '0334', name: 'نشر از جانب دمبل ایستاده', sets: 4, reps: '12-15', rpe: '9', restSec: 60, load: '12kg', setType: 'dropset', cue: 'هدایت دست با آرنج نه با مچ' },
          { id: '0031', name: 'سوپرست جلو بازو سیم‌کش + پشت بازو طناب', sets: 3, reps: '12-12', rpe: '9', restSec: 60, load: '20kg', setType: 'superset', cue: 'پمپ عضلانی شدید بدون استراحت میانی' },
        ],
      },
      {
        dayId: 'ul_d4_lower_b',
        title: 'روز ۴: پایین‌تنه هایپرتروفی ب (لانج، پشت پا، باسن و شکم)',
        targetMuscles: 'چهارسر، همسترینگ، سرینی، شکم',
        exercises: [
          { id: '0739', name: 'هاک اسکوات / پرس پا پا باز', sets: 4, reps: '10-12', rpe: '8.5', restSec: 90, load: '120kg', setType: 'normal', cue: 'تمرکز بر بخش داخلی ران و چهارسر' },
          { id: '0585', name: 'پشت پا دستگاه خوابیده', sets: 4, reps: '12-15', rpe: '8.5', restSec: 60, load: '40kg', setType: 'normal', cue: 'انقباض مداوم بدون رها کردن وزنه' },
          { id: '0274', name: 'بالا آوردن پا در بارفیکس (Hanging Leg Raise)', sets: 3, reps: '12-15', rpe: '8.5', restSec: 60, load: 'BW', setType: 'normal', cue: 'چرخش لگن به سمت بالا' },
          { id: '0648', name: 'پلانک جانبی متناوب', sets: 3, reps: '30s/side', rpe: '8', restSec: 45, load: 'BW', setType: 'normal', cue: 'تقویت عضلات مورب شکمی' },
        ],
      },
    ],
  },
  {
    id: 'split_fullbody_3d',
    title: 'فول‌بادی ۳ روزه کلاسیک مفاصل ایمن (Joint-Friendly)',
    desc: 'برنامه ۳ روز در هفته با توزیع حجم هوشمند بین تمام گروه‌های عضلانی و محافظت از ستون فقرات و زانو',
    category: 'splits',
    daysCount: 3,
    days: [
      {
        dayId: 'fb_d1_a',
        title: 'روز ۱: فول‌بادی الف (شنبه - سینه، چهارسر، زیربغل)',
        targetMuscles: 'سینه، پا، پشت',
        exercises: [
          { id: '0314', name: 'پرس سینه با دمبل موازی (مفاصل ایمن)', sets: 3, reps: '10-12', rpe: '8', restSec: 75, load: '24kg', setType: 'normal', cue: 'حفاظت از روتاتور کاف شانه' },
          { id: '0739', name: 'پرس پا دستگاه تک پا', sets: 3, reps: '12-12', rpe: '7.5', restSec: 75, load: '60kg', setType: 'normal', cue: 'رفع عدم تقارن عضلانی زانو' },
          { id: '1323', name: 'روئینگ سیم‌کش نشسته دست موازی', sets: 3, reps: '10-12', rpe: '8', restSec: 60, load: '50kg', setType: 'normal', cue: 'تثبیت ستون فقرات کمری' },
          { id: '0648', name: 'پلنک ایزومتریک استاندارد', sets: 3, reps: '40s', rpe: '7.5', restSec: 45, load: 'BW', setType: 'normal', cue: 'تقویت عضلات هسته مرکزی بدن' },
        ],
      },
      {
        dayId: 'fb_d2_b',
        title: 'روز ۲: فول‌بادی ب (دوشنبه - سرشانه، همسترینگ، بازوها)',
        targetMuscles: 'سرشانه، پشت پا، بازو',
        exercises: [
          { id: '0426', name: 'پرس سرشانه نشسته با دمبل خنثی', sets: 3, reps: '10-12', rpe: '8', restSec: 75, load: '18kg', setType: 'normal', cue: 'دامنه ایمن برای شانه' },
          { id: '0585', name: 'پشت پا دستگاه نشسته', sets: 3, reps: '12-15', rpe: '8', restSec: 60, load: '40kg', setType: 'normal', cue: 'تنظیم دقیق محور مفصل زانو' },
          { id: '0150', name: 'لت سیم‌کش دست باز جلو', sets: 3, reps: '10-12', rpe: '8', restSec: 60, load: '50kg', setType: 'normal', cue: 'پرهیز از کشش پشت گردن' },
          { id: '0031', name: 'جلو بازو دمبل روی میز شیبدار', sets: 3, reps: '12-12', rpe: '8', restSec: 60, load: '12kg', setType: 'normal', cue: 'کشش سر بلند جلو بازو' },
        ],
      },
      {
        dayId: 'fb_d3_c',
        title: 'روز ۳: فول‌بادی ج (چهارشنبه - اسکوات گابلت، بالاسینه، پشت بازو)',
        targetMuscles: 'چهارسر، سینه، پشت بازو، ساق',
        exercises: [
          { id: '0043', name: 'گابلت اسکوات با دمبل', sets: 3, reps: '12-15', rpe: '7.5', restSec: 75, load: '24kg', setType: 'normal', cue: 'تنه کاملاً عمود، بدون فشار به مهره‌های کمر' },
          { id: '0314', name: 'پرس بالا سینه دمبل ۳۰ درجه', sets: 3, reps: '10-12', rpe: '8', restSec: 75, load: '22kg', setType: 'normal', cue: 'تمرکز بر انقباض بخش ترقوه‌ای' },
          { id: '0313', name: 'فیس پول سیم‌کش', sets: 3, reps: '15-18', rpe: '8', restSec: 60, load: '17.5kg', setType: 'normal', cue: 'سلامت اسکلتی شانه و اصلاح کیفوز' },
          { id: '0586', name: 'پشت بازو سیم‌کش میله صاف', sets: 3, reps: '12-15', rpe: '8', restSec: 60, load: '25kg', setType: 'normal', cue: 'قفل کردن آرنج‌ها کنار بدن' },
        ],
      },
    ],
  },
]
