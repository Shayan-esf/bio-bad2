// Curated Workplace & Daily Routine Stretches based strictly on official BioPad Exercise Catalogue (EXIDX)
// All movements are 100% bodyweight, zero heavy equipment, office & desk friendly.

/**
 * Every session the card can offer. Four are desk breaks — the mechanical strain of a work day
 * split by what it lands on — and one is the morning wake-up.
 *
 * `programs` is a menu, not a display order: buildStretchRoutines() picks the two that fit the
 * hour and the user, so the card keeps its two rows however many programs exist here.
 *
 * `focus` is every zone this program works, and only scores the match. `primary` is the zone(s)
 * the program is *named for* — `wrist-forearm` lists neck in its focus, but an injured neck must
 * not cancel the wrist session, only drop its neck movements. Only a `primary` zone colliding
 * with an injury cancels the program, because then it has nothing left to be about.
 * A program named for nothing in particular (`full-reset`, the morning wake-up) has an empty
 * `primary`: no single injury can cancel it, the movement filter just narrows it.
 */
export const STRETCH_PROGRAMS = [
  {
    id: 'neck-shoulder',
    title: 'کشش گردن و شانه',
    subtitle: 'رفع گرفتگی کول و سرشانه',
    kind: 'desk',
    focus: ['neck', 'shoulder', 'chest'],
    primary: ['neck', 'shoulder'],
    size: 6,
    avatarType: 'desk',
    accentColor: '#38BDF8',
    suitableTimeLabel: 'ساعات کاری و پشت میز',
    desc: 'حرکات کششی کاتالوگ برای باز کردن گردن، کول و سرشانه‌ای که تمام روز به جلو خم مانده؛ بدون هیچ وسیله ورزشی.',
  },
  {
    id: 'wrist-forearm',
    title: 'کشش مچ و ساعد',
    subtitle: 'رفع خستگی موس و کیبورد',
    kind: 'desk',
    focus: ['wrist', 'forearm', 'neck'],
    primary: ['wrist', 'forearm'],
    size: 5,
    avatarType: 'desk',
    accentColor: '#F59E0B',
    suitableTimeLabel: 'بعد از تایپ و کار با موس',
    desc: 'کشش‌های مچ، ساعد و انگشتان برای دستی که ساعت‌ها روی کیبورد و موس مانده؛ فشار ناشی از کار تکراری را کم می‌کند.',
  },
  {
    id: 'back-hip',
    title: 'کشش کمر و لگن',
    subtitle: 'آزادسازی مهره‌های کمری و باسن',
    kind: 'desk',
    focus: ['back', 'lower_back', 'hip', 'glute'],
    primary: ['lower_back', 'hip'],
    size: 6,
    avatarType: 'desk',
    accentColor: '#10B981',
    suitableTimeLabel: 'بعد از نشستن طولانی',
    desc: 'تمرینات کاتالوگ برای باز کردن مهره‌های کمری، باسن و لگنی که از نشستن طولانی قفل شده‌اند.',
  },
  {
    id: 'full-reset',
    title: 'ریست کامل بدن',
    subtitle: 'سر تا پا در چند دقیقه',
    kind: 'desk',
    focus: ['back', 'neck', 'hip', 'hamstring', 'calf', 'shoulder'],
    primary: [],
    size: 7,
    avatarType: 'desk',
    accentColor: '#8B5CF6',
    suitableTimeLabel: 'وقفه کامل بین کارها',
    desc: 'یک وقفه جامع کوتاه که گردن، پشت، لگن و پا را با هم باز می‌کند؛ مناسب وقتی وقت فقط برای یک برنامه هست.',
  },
  {
    id: 'morning-stretch',
    title: 'کشش صبحگاهی',
    subtitle: 'فعال‌سازی ستون فقرات و بیدارباش آرام بدن',
    kind: 'morning',
    focus: ['back', 'neck', 'hip', 'shoulder'],
    primary: [],
    size: 5,
    avatarType: 'morning',
    accentColor: '#818CF8',
    suitableTimeLabel: 'شروع روز و بیدارباش',
    desc: 'مجموعه حرکات کششی کاتالوگ برای فعال‌سازی ستون فقرات، باز شدن قفسه سینه و خون‌رسانی کامل بعد از بیداری.',
  },
]

/**
 * The exercise bank every live session is drawn from. Each entry is one catalogue movement plus
 * what the selector needs to place it: `tags` describe the context it suits, `contra` lists the
 * injury zones that rule it out, `zone` is its primary focus.
 * Do not add a movement here without resolving its id in EXIDX first — the sheet renders the
 * catalogue GIF straight from the id.
 */
export const STRETCH_BANK = [
  // --- neck & traps ---
  { exerciseId: '1403', zone: 'neck', tags: ['desk', 'neck', 'sitting-relief'], contra: ['neck'], durationSec: 45, repsText: '۲۲ ثانیه هر طرف', customTipFa: 'شانه را پایین نگه دارید و سر را آرام به سمت شانه متمایل کنید تا کشش ملایم گردن حس شود.' },
  { exerciseId: '5195', zone: 'neck', tags: ['desk', 'neck', 'sitting-relief'], contra: ['neck'], durationSec: 45, repsText: '۲۰ ثانیه هر طرف', customTipFa: 'روی صندلی نشسته، دست همان سمت را از پشت سر رد کنید و سر را نرم به سمت شانه بکشید.' },
  { exerciseId: '5162', zone: 'neck', tags: ['desk', 'neck'], contra: ['neck'], durationSec: 40, repsText: '۴۰ ثانیه کشش', customTipFa: 'هر دو دست را پشت سر قفل کنید و چانه را آرام به سمت سینه بیاورید؛ پشت گردن باز می‌شود.' },
  { exerciseId: '6765', zone: 'neck', tags: ['desk', 'neck'], contra: ['neck'], durationSec: 40, repsText: '۲۰ ثانیه هر طرف', customTipFa: 'با کف دست سر را نرم به پهلو هدایت کنید؛ هیچ فشاری روی مهره گردن نیاورید.' },
  { exerciseId: '1791', zone: 'neck', tags: ['desk', 'neck', 'shoulder'], contra: ['neck'], durationSec: 40, repsText: '۲۰ ثانیه هر طرف', customTipFa: 'گوش را به شانه نزدیک کنید و همزمان دست همان سمت را پایین بکشید تا عضله کول باز شود.' },
  { exerciseId: '0250', zone: 'neck', tags: ['desk', 'neck', 'wakeup'], contra: ['neck'], durationSec: 40, repsText: '۴۰ ثانیه تنفس عمیق', customTipFa: 'چانه را آرام بالا ببرید و به سقف نگاه کنید تا جلوی گردن و قفسه سینه کشیده شوند.' },
  { exerciseId: '3994', zone: 'neck', tags: ['wakeup', 'neck', 'circulation'], contra: ['neck'], durationSec: 35, repsText: '۱۰ دور آرام', customTipFa: 'گردن را در دایره‌های کوچک و بی‌شتاب بچرخانید؛ هرگز دایره بزرگ و سریع نزنید.' },
  { exerciseId: '1836', zone: 'neck', tags: ['wakeup', 'neck'], contra: ['neck'], durationSec: 35, repsText: '۳۵ ثانیه کشش', customTipFa: 'چانه را به سمت سینه پایین بیاورید و پشت گردن را رها کنید تا فشار شبانه بریزد.' },
  { exerciseId: '5058', zone: 'neck', tags: ['wakeup', 'neck', 'gentle'], contra: ['neck', 'knee'], durationSec: 40, repsText: '۲۰ ثانیه هر طرف', customTipFa: 'زانو زده و دست‌ها روی ران، سر را نرم به پهلو متمایل کنید؛ کشش ملایم و کنترل‌شده.' },

  // --- chest & posture ---
  { exerciseId: '1777', zone: 'chest', tags: ['desk', 'chest', 'posture'], contra: ['shoulder'], durationSec: 45, repsText: '۴۵ ثانیه کشش ممتد', customTipFa: 'دست‌ها را بالای سر بکشید و قفسه سینه را جلو بدهید تا قوز پشت میز رفع شود.' },
  { exerciseId: '1271', zone: 'chest', tags: ['desk', 'chest', 'sitting-relief', 'wakeup'], contra: ['shoulder'], durationSec: 45, repsText: '۴۵ ثانیه رهاسازی', customTipFa: 'دست‌ها را پشت سر قفل کنید و شانه را عقب بدهید تا تنفس عمیق باز و سینه گشاده شود.' },
  { exerciseId: '10463', zone: 'chest', tags: ['desk', 'chest', 'posture'], contra: ['shoulder'], durationSec: 40, repsText: '۴۰ ثانیه نگه‌داشتن', customTipFa: 'روی صندلی، کتف‌ها را به هم فشار دهید و دست‌ها را باز نگه دارید تا سینه باز شود.' },
  { exerciseId: '11006', zone: 'chest', tags: ['desk', 'chest'], contra: ['shoulder'], durationSec: 40, repsText: '۲۰ ثانیه هر طرف', customTipFa: 'دست را از جلوی بدن رد کنید و سینه را بیرون بدهید؛ پشت سرشانه کشیده می‌شود.' },
  { exerciseId: '4672', zone: 'chest', tags: ['desk', 'chest', 'posture'], contra: ['shoulder'], durationSec: 40, repsText: '۴۰ ثانیه کشش', customTipFa: 'آرنج‌ها را از پشت به هم نزدیک کنید و کتف‌ها را جمع کنید؛ جلوی شانه باز می‌شود.' },

  // --- shoulders ---
  { exerciseId: '1980', zone: 'shoulder', tags: ['desk', 'shoulder'], contra: ['shoulder'], durationSec: 45, repsText: '۲۰ ثانیه هر دست', customTipFa: 'یک دست را روی سینه بیاورید و با دست دیگر بازو را آرام به بدن فشار دهید.' },
  { exerciseId: '1983', zone: 'shoulder', tags: ['desk', 'shoulder', 'wakeup'], contra: ['shoulder'], durationSec: 40, repsText: '۲۰ ثانیه هر دست', customTipFa: 'دست را از پشت به سمت بالا بکشید و کتف را پایین نگه دارید تا سرشانه آزاد شود.' },
  { exerciseId: '1974', zone: 'shoulder', tags: ['desk', 'shoulder', 'wakeup'], contra: ['shoulder'], durationSec: 40, repsText: '۴۰ ثانیه کشش', customTipFa: 'ایستاده دست‌ها را از پشت در هم قفل کنید و شانه را عقب و پایین ببرید.' },
  { exerciseId: '1488', zone: 'shoulder', tags: ['desk', 'shoulder', 'posture'], contra: ['shoulder'], durationSec: 40, repsText: '۲۰ ثانیه هر دست', customTipFa: 'دست را از پشت کمر بالا بکشید و سر را به سمت مخالف بچرخانید؛ سرشانه و سینه باز می‌شود.' },

  // --- wrist & forearm (desk / keyboard) ---
  { exerciseId: '2098', zone: 'wrist', tags: ['desk', 'wrist', 'repetitive'], contra: ['wrist', 'elbow'], durationSec: 40, repsText: '۲۰ ثانیه هر دست', customTipFa: 'آرنج را صاف نگه دارید و مچ را برای رفع خستگی موس و کیبورد به عقب بکشید.' },
  { exerciseId: '2093', zone: 'wrist', tags: ['desk', 'wrist', 'repetitive'], contra: ['wrist'], durationSec: 40, repsText: '۲۰ ثانیه هر دست', customTipFa: 'روی صندلی، کف دست را روی ران بگذارید و مچ را نرم به داخل فشار دهید.' },
  { exerciseId: '6763', zone: 'forearm', tags: ['desk', 'wrist', 'forearm', 'repetitive'], contra: ['wrist', 'elbow'], durationSec: 40, repsText: '۲۰ ثانیه هر بازو', customTipFa: 'ساعد را روی میز بگذارید و مچ را پایین بیاورید تا ساعد بعد از تایپ طولانی رها شود.' },
  { exerciseId: '2090', zone: 'forearm', tags: ['desk', 'wrist', 'forearm'], contra: ['wrist'], durationSec: 35, repsText: '۳۵ ثانیه کشش', customTipFa: 'کف دست‌ها را به جلو و انگشتان را رو به بالا بگیرید تا ساعد کشیده شود.' },
  { exerciseId: '2091', zone: 'forearm', tags: ['desk', 'wrist', 'forearm'], contra: ['wrist'], durationSec: 35, repsText: '۳۵ ثانیه کشش', customTipFa: 'انگشتان را رو به پایین بگیرید و کف دست را به جلو فشار دهید؛ پشت ساعد باز می‌شود.' },

  // --- back & spine ---
  { exerciseId: '6540', zone: 'back', tags: ['desk', 'lower_back', 'twist'], contra: ['lower_back'], durationSec: 45, repsText: '۲۲ ثانیه هر جهت', customTipFa: 'پشت را صاف نگه دارید و بالاتنه را آرام روی صندلی بچرخانید تا فشار مهره‌های کمری آزاد شود.' },
  { exerciseId: '8431', zone: 'back', tags: ['desk', 'back', 'posture', 'wakeup'], contra: ['shoulder'], durationSec: 45, repsText: '۴۵ ثانیه کشش', customTipFa: 'روی صندلی دست‌ها را بالای سر بکشید و کشش را از کمر تا نوک انگشتان ادامه دهید.' },
  { exerciseId: '11095', zone: 'back', tags: ['desk', 'back', 'sitting-relief'], contra: ['lower_back'], durationSec: 45, repsText: '۸ چرخه دم و بازدم', customTipFa: 'روی صندلی کمر را با ریتم تنفس قوس و صاف کنید؛ ستون فقرات بعد از نشستن روان می‌شود.' },
  { exerciseId: '8311', zone: 'lower_back', tags: ['desk', 'lower_back'], contra: ['lower_back'], durationSec: 40, repsText: '۲۰ ثانیه هر طرف', customTipFa: 'روی صندلی به پهلو خم شوید و دست را از بالای سر دنبال کنید؛ پهلوها باز می‌شوند.' },
  { exerciseId: '8303', zone: 'lower_back', tags: ['desk', 'lower_back', 'twist'], contra: ['lower_back'], durationSec: 40, repsText: '۲۰ ثانیه هر طرف', customTipFa: 'دست‌ها روی سینه و لگن ثابت؛ بالاتنه را آرام به چپ و راست بچرخانید.' },
  { exerciseId: '1051', zone: 'back', tags: ['wakeup', 'back', 'spine'], contra: ['lower_back'], durationSec: 45, repsText: '۸ چرخه دم و بازدم', customTipFa: 'ستون فقرات را با ریتم تنفس قوس دهید تا مایع بین مفصلی مهره‌ها بعد از خواب روان شود.' },
  { exerciseId: '1363', zone: 'back', tags: ['wakeup', 'back', 'spine'], contra: ['lower_back'], durationSec: 45, repsText: '۴۵ ثانیه کشش ممتد', customTipFa: 'خم ملایم به جلو با حفظ انحنای طبیعی کمر برای کشش همزمان مهره‌ها و همسترینگ.' },
  { exerciseId: '4875', zone: 'back', tags: ['wakeup', 'back', 'fullBody'], contra: [], durationSec: 45, repsText: '۴۵ ثانیه بیدارباش', customTipFa: 'ایستاده، دست‌ها کشیده به بالا و تنفس پرحجم برای بازگرداندن انرژی به کل بدن.' },
  { exerciseId: '4671', zone: 'back', tags: ['wakeup', 'back'], contra: ['lower_back'], durationSec: 40, repsText: '۸ تکرار آرام', customTipFa: 'بالاتنه را نرم به جلو و عقب ببرید بدون تکان سریع؛ کمر کم‌کم بیدار می‌شود.' },
  { exerciseId: '1404', zone: 'back', tags: ['wakeup', 'back'], contra: ['lower_back'], durationSec: 40, repsText: '۴۰ ثانیه کشش', customTipFa: 'دست‌ها را جلو بکشید و کمر را گرد کنید تا پشت کامل باز شود.' },
  { exerciseId: '6764', zone: 'back', tags: ['wakeup', 'back', 'hamstring'], contra: ['lower_back'], durationSec: 40, repsText: '۴۰ ثانیه رهاسازی', customTipFa: 'ایستاده به جلو خم شوید و گردن را رها کنید؛ کمر و پشت پا همزمان کشیده می‌شوند.' },
  { exerciseId: '2329', zone: 'back', tags: ['wakeup', 'back', 'twist'], contra: ['lower_back'], durationSec: 40, repsText: '۲۰ ثانیه هر طرف', customTipFa: 'ایستاده و لگن ثابت، بالاتنه را آرام به چپ و راست بچرخانید.' },
  { exerciseId: '3517', zone: 'back', tags: ['wakeup', 'back', 'spine'], contra: ['lower_back'], durationSec: 45, repsText: '۴۵ ثانیه کشش', customTipFa: 'به عقب قوس ملایم بدهید و سینه را باز کنید؛ حرکت را در محدوده بی‌درد نگه دارید.' },
  { exerciseId: '11089', zone: 'back', tags: ['wakeup', 'back', 'spine'], contra: ['lower_back'], durationSec: 45, repsText: '۴۵ ثانیه رول', customTipFa: 'مهره‌به‌مهره از گردن تا کمر را نرم رول کنید؛ ستون فقرات کامل بیدار می‌شود.' },

  // --- hips, glutes & legs ---
  { exerciseId: '1548', zone: 'hamstring', tags: ['desk', 'hamstring', 'sitting-relief'], contra: ['knee'], durationSec: 45, repsText: '۲۲ ثانیه هر پا', customTipFa: 'پا را روی صندلی کشیده نگه دارید تا خشکی پشت پا و ران از نشستن طولانی رها شود.' },
  { exerciseId: '10462', zone: 'hamstring', tags: ['desk', 'hamstring', 'sitting-relief'], contra: ['lower_back', 'knee'], durationSec: 45, repsText: '۲۲ ثانیه هر پا', customTipFa: 'روی صندلی یک پا را صاف کنید و از لگن به جلو خم شوید؛ پشت ران باز می‌شود.' },
  { exerciseId: '8433', zone: 'hamstring', tags: ['desk', 'hamstring', 'lower_back'], contra: ['lower_back'], durationSec: 45, repsText: '۴۵ ثانیه کشش', customTipFa: 'روی صندلی به جلو خم شوید و سینه را به ران نزدیک کنید؛ کمر و پشت پا همزمان کشیده می‌شوند.' },
  { exerciseId: '1424', zone: 'glute', tags: ['desk', 'glute', 'sitting-relief'], contra: ['knee', 'pelvis'], durationSec: 45, repsText: '۲۲ ثانیه هر طرف', customTipFa: 'روی صندلی مچ پا را روی ران مخالف بگذارید و آرام به جلو خم شوید؛ باسن رها می‌شود.' },
  { exerciseId: '1937', zone: 'glute', tags: ['desk', 'glute', 'lower_back'], contra: ['knee', 'lower_back', 'pelvis'], durationSec: 45, repsText: '۲۲ ثانیه هر پا', customTipFa: 'روی صندلی زانو را به سمت سینه بکشید و نگه دارید؛ باسن و کمر پایین آزاد می‌شوند.' },
  { exerciseId: '3396', zone: 'hip', tags: ['wakeup', 'hip', 'fullBody'], contra: ['pelvis'], durationSec: 45, repsText: '۲۰ ثانیه هر پا', customTipFa: 'پا را از لگن به جلو و عقب ببرید و دامنه را کم‌کم زیاد کنید؛ لگن بیدار می‌شود.' },
  { exerciseId: '4673', zone: 'hip', tags: ['wakeup', 'hip'], contra: ['pelvis'], durationSec: 40, repsText: '۲۰ ثانیه هر پا', customTipFa: 'پا را از پشت بالا ببرید و باسن را منقبض کنید؛ جلوی لگن کشیده می‌شود.' },
  { exerciseId: '4674', zone: 'hip', tags: ['wakeup', 'hip', 'recovery'], contra: ['knee', 'pelvis'], durationSec: 45, repsText: '۲۲ ثانیه هر پا', customTipFa: 'پای عقب را بالا بگذارید و لگن را جلو ببرید؛ جلوی ران عمیق کشیده می‌شود.' },
  { exerciseId: '1944', zone: 'hip', tags: ['wakeup', 'hip'], contra: ['pelvis'], durationSec: 45, repsText: '۲۲ ثانیه هر طرف', customTipFa: 'زانو را خم و از لگن به سمت مخالف بچرخانید؛ چرخاننده‌های خارجی لگن باز می‌شوند.' },
  { exerciseId: '4286', zone: 'hip', tags: ['wakeup', 'hip', 'circulation'], contra: ['pelvis'], durationSec: 40, repsText: '۱۰ دور هر طرف', customTipFa: 'دست‌ها روی کمر و لگن را در دایره‌های آرام بچرخانید تا مفصل گرم شود.' },
  { exerciseId: '3630', zone: 'hamstring', tags: ['wakeup', 'hamstring', 'back'], contra: ['lower_back'], durationSec: 45, repsText: '۴۵ ثانیه کشش', customTipFa: 'ایستاده به جلو خم شوید و پشت پا را کشیده نگه دارید؛ کمر و همسترینگ همزمان باز می‌شوند.' },
  { exerciseId: '1916', zone: 'hamstring', tags: ['wakeup', 'hamstring'], contra: ['lower_back'], durationSec: 40, repsText: '۲۰ ثانیه هر پا', customTipFa: 'زانو را کمی خم و از لگن به جلو خم شوید؛ پشت ران کشیده می‌شود.' },
  { exerciseId: '1909', zone: 'hamstring', tags: ['wakeup', 'hamstring'], contra: [], durationSec: 40, repsText: '۲۰ ثانیه هر پا', customTipFa: 'پنجه را بالا بگیرید و کمر را صاف نگه دارید؛ پشت پا و ساق همزمان کشیده می‌شوند.' },
  { exerciseId: '0692', zone: 'hamstring', tags: ['wakeup', 'hamstring'], contra: ['lower_back'], durationSec: 40, repsText: '۲۰ ثانیه هر پا', customTipFa: 'نشسته یک پا را صاف کنید و از لگن به جلو بروید؛ ساق و پشت ران باز می‌شوند.' },

  // --- calves, ankles & circulation ---
  { exerciseId: '2998', zone: 'ankle', tags: ['desk', 'ankle', 'circulation'], contra: ['ankle'], durationSec: 40, repsText: '۲۰ ثانیه هر پا', customTipFa: 'روی صندلی مچ پا را بالا و پایین ببرید تا خون‌رسانی پا بعد از نشستن طولانی برگردد.' },
  { exerciseId: '1390', zone: 'calf', tags: ['desk', 'calf', 'circulation'], contra: ['ankle'], durationSec: 40, repsText: '۲۰ ثانیه هر پا', customTipFa: 'نشسته پا را صاف کنید و پنجه را به سمت خود بکشید؛ ساق باز می‌شود.' },
  { exerciseId: '4928', zone: 'calf', tags: ['desk', 'calf', 'circulation'], contra: ['ankle'], durationSec: 40, repsText: '۲۰ ثانیه هر پا', customTipFa: 'روی صندلی پا را کشیده و مچ را آرام به جلو و عقب ببرید تا ساق رها شود.' },
  { exerciseId: '5059', zone: 'calf', tags: ['desk', 'calf', 'circulation'], contra: ['ankle'], durationSec: 40, repsText: '۲۰ ثانیه هر پا', customTipFa: 'پاشنه را روی زمین فشار دهید و پنجه را بالا ببرید؛ فشار ساق آزاد می‌شود.' },
  { exerciseId: '1377', zone: 'calf', tags: ['wakeup', 'calf', 'recovery'], contra: ['ankle'], durationSec: 40, repsText: '۲۰ ثانیه هر پا', customTipFa: 'دست‌ها به دیوار و پای عقب کشیده؛ پاشنه را به زمین فشار دهید تا ساق باز شود.' },
  { exerciseId: '1407', zone: 'calf', tags: ['wakeup', 'calf', 'recovery'], contra: ['ankle'], durationSec: 40, repsText: '۲۰ ثانیه هر پا', customTipFa: 'پای عقب را صاف و پاشنه را به دیوار فشار دهید؛ ساق عمیق‌تر کشیده می‌شود.' },
  { exerciseId: '4929', zone: 'calf', tags: ['wakeup', 'calf', 'gentle'], contra: ['ankle'], durationSec: 40, repsText: '۲۰ ثانیه هر پا', customTipFa: 'خوابیده پا را بالا بگیرید و پنجه را به سمت خود بکشید؛ ملایم و بدون فشار روی مچ.' },
]

/** Persian labels for a bank entry's primary focus, used in the card's subtitle. */
const ZONE_LABELS = {
  neck: 'گردن',
  chest: 'سینه',
  shoulder: 'شانه',
  back: 'پشت',
  lower_back: 'کمر',
  wrist: 'مچ دست',
  forearm: 'ساعد',
  hip: 'لگن',
  glute: 'باسن',
  hamstring: 'پشت پا',
  calf: 'ساق',
  ankle: 'مچ پا',
}

/**
 * What each onboarding answer makes worth doing. A tag's weight is how strongly this context
 * argues for it; the selector sums the weights of the tags a bank entry carries.
 */
const OCCUPATION_TAGS = {
  desk_job: { desk: 3, wrist: 2, repetitive: 2, posture: 2, neck: 1, 'sitting-relief': 1 },
  physical_job: { recovery: 3, lower_back: 2, calf: 2, hamstring: 1, hip: 1, circulation: 1 },
  student: { desk: 2, neck: 1, back: 1, posture: 1 },
  homemaker: { lower_back: 2, hip: 2, calf: 1, glute: 1 },
  shift_worker: { wakeup: 2, fullBody: 1, neck: 1, circulation: 1 },
  retired: { gentle: 3, circulation: 1, hip: 1, ankle: 1 },
  business_owner: { desk: 2, neck: 1, posture: 1 },
}

const ACTIVITY_TAGS = {
  mostly_sitting: { 'sitting-relief': 3, hip: 2, hamstring: 2, chest: 1, neck: 1, posture: 1, wrist: 1 },
  light_walking: { calf: 2, hip: 1, circulation: 1 },
  active_standing: { calf: 2, hamstring: 2, lower_back: 1, circulation: 1 },
  heavy_labor: { recovery: 3, lower_back: 2, calf: 1, hip: 1, glute: 1 },
}

/** Hour-of-day bands. `hour` is 0-23 local. */
const HOUR_TAGS = [
  { from: 5, to: 8, tags: { wakeup: 3, fullBody: 2, circulation: 1 } },
  { from: 8, to: 11, tags: { wakeup: 2, posture: 1, chest: 1 } },
  { from: 11, to: 14, tags: { 'sitting-relief': 2, neck: 1, wrist: 1, posture: 1 } },
  { from: 14, to: 17, tags: { 'sitting-relief': 2, neck: 1, lower_back: 1 } },
  { from: 17, to: 20, tags: { neck: 2, shoulder: 1, 'sitting-relief': 1, lower_back: 1 } },
  { from: 20, to: 24, tags: { gentle: 2, circulation: 1, neck: 1, lower_back: 1 } },
  { from: 0, to: 5, tags: { gentle: 3, circulation: 1, neck: 1 } },
]

/**
 * Which desk program the hour itself argues for. A tag match is worth two points and being the
 * named program for the band is worth three, so an hour with no opinion still falls through to
 * the generic pair rather than pinning one program every day.
 */
const HOUR_PROGRAM_BIAS = [
  { from: 5, to: 8, id: 'morning-stretch' },
  { from: 8, to: 11, id: 'neck-shoulder' },
  { from: 11, to: 14, id: 'full-reset' },
  { from: 14, to: 17, id: 'wrist-forearm' },
  { from: 17, to: 20, id: 'neck-shoulder' },
  { from: 20, to: 24, id: 'back-hip' },
  { from: 0, to: 5, id: 'back-hip' },
]

/** How many rows the card shows. The programs list may grow; the card stays this tall. */
const CARD_ROWS = 2

/**
 * The card only appears during the waking/work day (07:00–21:00 local). Overnight a desk-break
 * prompt is noise, and an always-on card crowds the Today page.
 */
export const STRETCH_CARD_FROM_HOUR = 7
export const STRETCH_CARD_UNTIL_HOUR = 21

export function isStretchCardTime(hour = new Date().getHours()) {
  return hour >= STRETCH_CARD_FROM_HOUR && hour < STRETCH_CARD_UNTIL_HOUR
}

// Deterministic per day so a session does not reshuffle on every render, but does turn over
// from one day to the next — that variety is the point of the bank.
function makeRng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hashString(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function contextTags(program, { occupation, dailyActivityLevel, hour }) {
  const weights = {}
  const add = source => {
    if (!source) return
    Object.entries(source).forEach(([tag, weight]) => {
      weights[tag] = (weights[tag] || 0) + weight
    })
  }
  // The program's own focus is the strongest single signal: a neck program should be graded on
  // how much the context wants neck work, not on how many of its tags happen to overlap.
  add(Object.fromEntries(program.focus.map(zone => [zone, 2])))
  add(OCCUPATION_TAGS[occupation])
  add(ACTIVITY_TAGS[dailyActivityLevel])
  HOUR_TAGS.forEach(band => {
    if (hour >= band.from && hour < band.to) add(band.tags)
  })
  return weights
}

/**
 * Is this program cancelled outright by the user's injuries?
 *
 * Only the zones the program is *named for* count. A program that works the neck on the way to
 * something else (the wrist session, which opens with a neck stretch) must survive an injured
 * neck — the movement filter drops its neck work and it goes on being a wrist session. Testing
 * the full `focus` instead would cancel almost everything: neck and shoulder appear in four of
 * the five programs, so one injury would empty the card.
 *
 * A program with no namesake zone is never cancelled: `full-reset` and the morning wake-up are
 * about the whole body, so no one injury takes away what they are for.
 */
function isCancelled(program, blocked) {
  return program.primary.some(zone => blocked.has(zone))
}

/**
 * Chooses the programs the card shows: how many the card has rows for, best fit first.
 *
 * A program named for a zone the user is injured in is dropped — a knee program offered to
 * someone with a knee injury is worse than showing no program. Programs that only partly collide
 * stay, and their colliding movements are filtered out of the session by selectStretchExercises,
 * so a partial injury narrows the session instead of cancelling it.
 *
 * The hour's own program leads when it survives. If an injury cancelled it, the best remaining
 * fit takes the first row instead of the card collapsing to one entry.
 */
export function selectStretchPrograms(context = {}) {
  const {
    injuries = [],
    occupation = null,
    dailyActivityLevel = null,
    hour = new Date().getHours(),
    dayIndex = Math.floor(Date.now() / 86400000),
    count = CARD_ROWS,
  } = context

  const blocked = new Set((Array.isArray(injuries) ? injuries : []).filter(z => z && z !== 'none'))
  const hourProgram = HOUR_PROGRAM_BIAS.find(band => hour >= band.from && hour < band.to)?.id
  const rng = makeRng(hashString(`programs:${dayIndex}`))

  // The morning wake-up is only offered in the morning. Its focus zones overlap a desk break's,
  // so nothing else stops it scoring well at 3pm — where "کشش صبحگاهی" reads as a mistake.
  const inSeason = p => p.kind !== 'morning' || hourProgram === 'morning-stretch'

  const eligible = STRETCH_PROGRAMS.filter(p => !isCancelled(p, blocked) && inSeason(p))

  const scored = eligible.map(program => {
    const weights = contextTags(program, { occupation, dailyActivityLevel, hour })
    const matched = program.focus.reduce((sum, zone) => sum + (weights[zone] || 0), 0)
    // Averaged over the program's focus, not summed: a broad program (the full-body reset) covers
    // more zones, and a sum would let that breadth alone keep it in the second row every day.
    // Per-zone fit asks "how well does this program match?" rather than "how much does it cover?".
    const fit = matched / program.focus.length
    return { program, score: fit + (program.id === hourProgram ? 3 : 0) + rng() * 1.5 }
  })

  scored.sort((a, b) => b.score - a.score)

  const chosen = []
  const hourly = scored.find(s => s.program.id === hourProgram)
  if (hourly) chosen.push(hourly.program)
  // The hour's own program leads; if an injury dropped it, the best fit takes the first row.
  for (const { program } of scored) {
    if (chosen.length >= count) break
    if (!chosen.some(c => c.id === program.id)) chosen.push(program)
  }

  return chosen
}

/**
 * Picks one program's session out of the bank.
 *
 * Movements that touch an injured zone are dropped outright — never traded away for variety.
 * The rest are drawn one at a time, each pick weighted by how well its tags match the context
 * plus a floor so a weak-matching movement can still come up. That keeps a desk worker's session
 * led by neck and wrist work without freezing the list: the same context on two different days
 * still turns the weaker slots over. Returns fewer than `program.size` only when the injury
 * filter leaves less, so a session never reaches for a movement the user ruled out.
 */
export function selectStretchExercises(programId, context = {}) {
  const {
    injuries = [],
    occupation = null,
    dailyActivityLevel = null,
    hour = new Date().getHours(),
    dayIndex = Math.floor(Date.now() / 86400000),
  } = context

  const program = STRETCH_PROGRAMS.find(p => p.id === programId)
  if (!program) return []

  const blocked = new Set((Array.isArray(injuries) ? injuries : []).filter(z => z && z !== 'none'))
  const weights = contextTags(program, { occupation, dailyActivityLevel, hour })
  const rng = makeRng(hashString(programId) ^ (dayIndex >>> 0))

  // Roulette-wheel draw without replacement: a high-scoring movement is likelier in every slot
  // but never guaranteed one, which is what keeps consecutive days from repeating.
  const pool = STRETCH_BANK
    .filter(ex => !ex.contra.some(zone => blocked.has(zone)))
    .map(ex => ({ ex, weight: 1 + ex.tags.reduce((sum, tag) => sum + (weights[tag] || 0), 0) }))

  const picked = []
  while (picked.length < program.size && pool.length) {
    const total = pool.reduce((sum, p) => sum + p.weight, 0)
    let roll = rng() * total
    let idx = pool.length - 1
    for (let i = 0; i < pool.length; i += 1) {
      roll -= pool[i].weight
      if (roll <= 0) { idx = i; break }
    }
    picked.push(pool.splice(idx, 1)[0].ex)
  }

  return picked.map(ex => ({
    exerciseId: ex.exerciseId,
    durationSec: ex.durationSec,
    repsText: ex.repsText,
    customTipFa: ex.customTipFa,
  }))
}

/** The zones a session actually hits, most frequent first — what the card's subtitle names. */
export function focusLabelOf(exercises) {
  const zones = new Map()
  const index = new Map(STRETCH_BANK.map(ex => [ex.exerciseId, ex.zone]))
  ;(exercises || []).forEach(ex => {
    const zone = index.get(ex.exerciseId)
    if (zone) zones.set(zone, (zones.get(zone) || 0) + 1)
  })
  const top = [...zones.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([zone]) => ZONE_LABELS[zone])
  return top.filter(Boolean).join(' و ')
}

/**
 * Returns which program the hour itself calls for. The card's first row is this one, so the two
 * stay in step: the badge and the row order never disagree.
 */
export function getRecommendedProgramId(hour = new Date().getHours()) {
  return HOUR_PROGRAM_BIAS.find(band => hour >= band.from && hour < band.to)?.id
    || STRETCH_PROGRAMS[0].id
}

/**
 * Returns a time-aware, context-sensitive subtitle for a program.
 * @param {object} program - one entry of STRETCH_PROGRAMS
 * @param {boolean} isRecommended - whether this is the program the hour calls for
 * @param {string} [focusLabel] - the zones the picked session hits, from focusLabelOf()
 * @param {number} [hour] - local hour 0-23; defaults to the current one
 * @returns {string}
 */
export function getContextualSubtitle(program, isRecommended, focusLabel = '', hour = new Date().getHours()) {
  const focus = focusLabel ? ` — تمرکز روی ${focusLabel}` : ''
  const id = program?.id

  if (id === 'wrist-forearm') {
    if (hour >= 20 || hour < 5) return `دستت هنوز از کیبورد خسته‌ست؟ یه کشش کوتاه${focus}`
    return `رفع خستگی مچ و ساعد بعد از تایپ${focus}`
  }

  if (id === 'back-hip') {
    if (hour >= 20 || hour < 5) return `کمرت از نشستن طولانی قفل شده؟ بازش کن${focus}`
    return `آزادسازی کمر و لگن بعد از نشستن طولانی${focus}`
  }

  if (id === 'full-reset') {
    if (hour >= 11 && hour < 14) return `قبل از ناهار یه ریست کامل به بدنت بده${focus}`
    return `وقتی وقت فقط برای یه برنامه‌ست — سر تا پا${focus}`
  }

  if (id === 'neck-shoulder') {
    if (!isRecommended) return `${program.subtitle}${focus}`
    if (hour >= 11 && hour < 14) return `قبل از ناهار گردن و کولت رو رها کن${focus}`
    if (hour >= 14 && hour < 17) return `بعد از ظهر سنگین — گردن و شانه رو باز کن${focus}`
    if (hour >= 17 && hour < 20) return `آخر کاری — گردن و شانه رو رها کن${focus}`
    if (hour >= 20 || hour < 5) return `شب نشینی پشت میز؟ کول و گردنت ممنون می‌شن${focus}`
    return `${program.subtitle}${focus}`
  }

  if (id === 'morning-stretch') {
    if (!isRecommended) return `${program.subtitle}${focus}`
    if (hour >= 5 && hour < 7) return `همین الان — بدنت هنوز گرم نشده${focus}`
    if (hour >= 7 && hour < 9) return `شروع روز با یه تکان کوچیک به بدنت${focus}`
    if (hour >= 9 && hour < 11) return `هنوز وقت داری صبحت رو درست شروع کنی${focus}`
    return `${program.subtitle}${focus}`
  }

  return `${program?.subtitle || ''}${focus}`.trim()
}

/**
 * The card's rows as they should read right now: `selectStretchPrograms` decides which programs,
 * each session is drawn from the bank for this user and this hour, the duration is summed from
 * what was actually picked, and the subtitle names the zones it lands on.
 *
 * @param {{ injuries?: string[], occupation?: string|null, dailyActivityLevel?: string|null, hour?: number, dayIndex?: number, count?: number }} [context]
 */
export function buildStretchRoutines(context = {}) {
  const hour = context.hour ?? new Date().getHours()

  return selectStretchPrograms({ ...context, hour }).map((program, index) => {
    const exercises = selectStretchExercises(program.id, { ...context, hour })
    const totalSec = exercises.reduce((sum, ex) => sum + (ex.durationSec || 0), 0)
    // selectStretchPrograms leads with the hour's program whenever it survives, so the first row
    // is always the recommendation — including when an injury cancelled the hour's own program
    // and the best remaining fit took the slot. Badging the first row keeps the badge from
    // vanishing and leaving a card with no "الان" on it at all.
    const isNow = index === 0

    return {
      ...program,
      exercises,
      isNow,
      durationMin: Math.max(1, Math.round(totalSec / 60)),
      subtitle: getContextualSubtitle(program, isNow, focusLabelOf(exercises), hour),
    }
  })
}
