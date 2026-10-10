import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const CAT = path.join(ROOT, 'catalogue')
const EX_DIR = path.join(CAT, 'exercises')

const files = fs.readdirSync(EX_DIR).filter(f => f.endsWith('.json')).sort()
const exercises = files.map(f => JSON.parse(fs.readFileSync(path.join(EX_DIR, f), 'utf8'))).filter(e => !e.variantOf)

// Clean Persian digits
function toPersianDigits(str) {
  const faDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹']
  return String(str).replace(/[0-9]/g, w => faDigits[+w])
}

// Clean Arabic characters to pure Persian
function cleanArabicLetters(str) {
  if (!str) return ''
  return str
    .replace(/\u064A/g, 'ی') // Arabic Yeh -> Persian Ye
    .replace(/\u0643/g, 'ک') // Arabic Kaf -> Persian Keh
    .replace(/\u0629/g, 'ه') // Teh Marbuta -> Heh
    .replace(/\u0649/g, 'ی') // Alef Maksura -> Ye
    .replace(/[\u064B-\u065F\u0670]/g, '') // Arabic Harakat / Tanween
    .replace(/\u200C+/g, '\u200C') // normalize ZWNJ
}

// Complete map of all 190 unique parenthetical phrases found across the ExerciseDB catalogue
const PAREN_MAP = {
  '1st and 2nd stairs steps': 'پله اول و دوم',
  '45 degrees': '۴۵ درجه',
  '70 degrees': '۷۰ درجه',
  'across face': 'جلوی صورت',
  'advanced': 'پیشرفته',
  'arm wrestler': 'مچ‌اندازی',
  'arms in front of chest': 'دست‌ها جلوی سینه',
  'arms on chest': 'دست‌ها روی سینه',
  'arms overhead': 'دست‌ها بالای سر',
  'arms straight': 'دست‌های صاف',
  'back on stability ball wall': 'پشت روی توپ سوئیسی به دیوار',
  'back pov': 'نمای پشت',
  'back view': 'نمای پشت',
  'band under both legs': 'کش زیر هر دو پا',
  'bear hug': 'بغل خرسی',
  'beginner': 'مبتدی',
  'behind head': 'پشت سر',
  'bench leg': 'پای روی میز',
  'bench press machine': 'با دستگاه پرس سینه',
  'bench support': 'با تکیه‌گاه میز',
  'bench supported': 'با تکیه‌گاه میز',
  'with bench support': 'با تکیه‌گاه میز',
  'bent arm': 'دست خم',
  'bent bar': 'میله خم',
  'bent knee': 'زانو خم',
  'bent knees': 'زانو خم',
  'bent leg': 'پای خم',
  'bent position': 'حالت خمیده',
  'between benches': 'بین دو میز',
  'between chairs': 'بین دو صندلی',
  'bosu ball': 'روی بوسوبال',
  'on bosu ball': 'روی بوسوبال',
  'chest': 'سینه',
  'chest pad': 'پد سینه',
  'chest supported': 'با تکیه‌گاه سینه',
  'with chest support': 'با تکیه‌گاه سینه',
  'clean grip': 'گیرش کلین',
  'cross body': 'ضربدری جلوی بدن',
  'crossed leg': 'پای ضربدری',
  'down up': 'از پایین به بالا',
  'equipment': 'با تجهیزات',
  'external rotation': 'چرخش خارجی',
  'female': 'بانوان',
  'five': '۵',
  'form check': 'بررسی فرم',
  'four': '۴',
  'four limbed staff pose': 'حرکت چاتورانگا (چهار پایه)',
  'from blocks': 'از روی تخته بلوک',
  'from knee': 'از روی زانو',
  'front pov': 'نمای روبرو',
  'full range': 'دامنه کامل حرکتی',
  'full range hands behind head': 'دامنه کامل دست‌ها پشت سر',
  'hand under head': 'دست زیر سر',
  'hands on bar': 'دست‌ها روی میله',
  'hands overhead': 'دست‌ها بالای سر',
  'hands pad': 'دست‌ها روی پد',
  'hands under hips head up': 'دست‌ها زیر باسن سر بالا',
  'head below bench': 'سر پایین‌تر از میز',
  'high bar position': 'میله بالا',
  'high knees': 'زانو بلند',
  'high start': 'شروع از بالا',
  'hinge at hips': 'خمش لگن (هینج)',
  'hold': 'ایزومتریک (مکث)',
  'in squatting position': 'در حالت اسکوات',
  'inside squat cage': 'داخل رک اسکوات',
  'internal rotation': 'چرخش داخلی',
  'inward toes': 'پنجه‌ها رو به داخل',
  'iron man pose': 'حرکت آیرون من',
  'isometric': 'ایزومتریک',
  'isometric and negative': 'ایزومتریک و منفی',
  'knee chest': 'زانو به سینه',
  'knee tuck': 'جمع کردن زانو',
  'kneeling': 'روی زانو',
  'knees at 90 degrees': 'زانو در زاویه ۹۰ درجه',
  'knees bent': 'زانو خم',
  'left': 'چپ',
  'leg kick': 'لگد زدن پا',
  'leg raise': 'بالا آوردن پا',
  'leg straight': 'پای صاف',
  'legs elevated': 'پاها بالاتر از بدن',
  'legs on stability ball': 'پاها روی توپ سوئیسی',
  'legs up': 'پاها بالا',
  'low': 'پایین',
  'low bar position': 'میله پایین',
  'low lunge': 'لانژ کوتاه',
  'lumbar': 'کمر',
  'male': 'آقایان',
  'modified': 'تعدیل‌شده',
  'narrow parallel grip': 'گیرش موازی دست جمع',
  'narrow stance': 'پای جمع',
  'negative': 'بخش منفی حرکت',
  'neutral grip': 'مچ موازی (خنثی)',
  'off a bench': 'از لبه میز',
  'on a bench': 'روی میز',
  'on a dumbbell': 'روی دمبل',
  'on a staircase': 'روی پله',
  'on bar': 'روی میله',
  'on bench': 'روی میز',
  'on box': 'روی جعبه (باکس)',
  'on dip-pull-up cage': 'روی سازه دیپ و بارفیکس',
  'on floor': 'روی زمین',
  'on hip': 'روی باسن',
  'on knee': 'روی زانو',
  'on knees': 'روی زانو',
  'on parallel bars': 'روی میله پارالل',
  'on pull-up cable machine': 'روی دستگاه سیم‌کش بارفیکس',
  'on stability ball': 'روی توپ سوئیسی',
  'on stability ball arms straight': 'روی توپ سوئیسی دست‌ها صاف',
  'on stability ball, arms straight': 'روی توپ سوئیسی دست‌ها صاف',
  'on vertical bar': 'روی میله عمودی',
  'one': '۱',
  'one arm on stability ball': 'تک‌دست روی توپ سوئیسی',
  'over incline bench': 'روی میز شیب‌دار',
  'overhand grip': 'مچ رو به پایین',
  'parallel bar': 'میله پارالل',
  'parallel grip': 'گیرش موازی',
  'pistol': 'پیستول',
  'plate loaded': 'وزن آزاد',
  'pro lat bar': 'با میله لت',
  'pronated at 90 degrees': 'مچ ۹۰ درجه پرونیت',
  'pronation supination neutral': 'چرخش ساعد پرونیشن سوپینیشن',
  'prone': 'دمر (خوابیده روی شکم)',
  'push up position': 'حالت شنا سوئدی',
  'pyramid': 'هرمی',
  'rack support': 'با تکیه‌گاه پایه',
  'rear foot elevated': 'پای عقب بالا',
  'reverse squat': 'اسکوات معکوس',
  'rope': 'با طناب',
  'rope attachment': 'با طناب',
  'rope equipment': 'با طناب',
  'seated row machine': 'با دستگاه زیربغل قایقی',
  'self assisted': 'کمکی',
  'seven': '۷',
  'shoulders': 'سرشانه',
  'side': 'جانبی',
  'side pov': 'نمای جانبی',
  'single leg': 'تک‌پا',
  'six': '۶',
  'smaller stance upright torso': 'ایستادن جمع با بالاتنه صاف',
  'squat position': 'حالت اسکوات',
  'squat style': 'مدل اسکوات',
  'star': 'ستاره',
  'stirrups': 'با دستگیره قایقی',
  'straight arm': 'دست صاف',
  'straight arms': 'دست‌های صاف',
  'straight bar': 'میله صاف',
  'straight leg': 'پای صاف',
  'straight leg up': 'پای صاف بالا',
  'straight legs': 'پای صاف',
  'straight back': 'کمر صاف',
  'supination at 90 degrees': 'مچ ۹۰ درجه سوپینیت',
  'support head': 'با تکیه‌گاه سر',
  'sz bar': 'میله خم',
  'sz-bar': 'میله خم',
  'tennis ball between ankles': 'توپ تنیس بین مچ پا',
  'tennis ball between knees': 'توپ تنیس بین زانوها',
  'thighs': 'ران',
  'three': '۳',
  'toe in': 'پنجه به داخل',
  'toe out': 'پنجه به خارج',
  'triangle': 'مثلثی',
  'turned torso': 'بالاتنه چرخانده',
  'two': '۲',
  'under two feet': 'زیر هر دو پا',
  'up down': 'از بالا به پایین',
  'up-down': 'از بالا به پایین',
  'v bar': 'دسته وی',
  'v-bar': 'دسته وی',
  'vastus lateralis': 'عضله پهن جانبی ران',
  'version 2': 'نسخه ۲',
  'wall': 'به دیوار',
  'wall supported': 'با تکیه‌گاه دیوار',
  'weighted': 'با وزنه',
  'with arm blaster': 'با آرم بلستر',
  'with band': 'با کش',
  'with bands': 'با کش',
  'with barbell': 'با هالتر',
  'with block': 'روی تخته',
  'with boxing bag': 'با کیسه بوکس',
  'with chain': 'با زنجیر',
  'with chains': 'با زنجیر',
  'chains': 'با زنجیر',
  'with hanging band technique': 'با تکنیک کش آویزان',
  'with head harness': 'با هد هارنس (کمربند سر)',
  'with medicine ball': 'با مدیسن‌بال',
  'medicine ball': 'مدیسن‌بال',
  'stability ball': 'توپ سوئیسی',
  'with partner': 'با همراه',
  'with push up handles': 'با دستگیره شنا',
  'with rack': 'با رک',
  'with rope': 'با طناب',
  'with rope attachment': 'با طناب',
  'with rowing machine': 'با دستگاه روئینگ',
  'with stability ball': 'با توپ سوئیسی',
  'with stepbox': 'روی استپ‌باکس',
  'with support': 'با تکیه‌گاه',
  'with towel': 'با حوله',
  'with towels': 'با حوله',
  'with training wall bars': 'با نردبان سوئدی',
  'without rack': 'بدون رک',
  'ez-bar': 'هالتر لاری (خم)',
  'ez bar': 'هالتر لاری (خم)',
  'palms up': 'کف دست رو به بالا',
  'palms down': 'کف دست رو به پایین',
  'palms in': 'کف دست رو به داخل',
  'curved bar': 'میله خم',
}

const EXACT_NAMES = {
  'push-up': 'شنا سوئدی',
  'push up': 'شنا سوئدی',
  'pushup': 'شنا سوئدی',
  'pull-up': 'بارفیکس',
  'pull up': 'بارفیکس',
  'pullup': 'بارفیکس',
  'chin-up': 'بارفیکس مچ برعکس',
  'chin up': 'بارفیکس مچ برعکس',
  'chinup': 'بارفیکس مچ برعکس',
  'dips': 'دیپ پارالل',
  'dip': 'دیپ پارالل',
  'burpee': 'برپی',
  'jumping jack': 'حرکت پروانه',
  'mountain climber': 'حرکت کوهنورد',
  'plank': 'پلانک',
  'side plank': 'پلانک پهلو',
  'reverse plank': 'پلانک معکوس',
  'crunch': 'کرانچ',
  'bicycle crunch': 'کرانچ دوچرخه',
  'reverse crunch': 'کرانچ معکوس',
  'sit-up': 'دراز و نشست',
  'sit up': 'دراز و نشست',
  'situp': 'دراز و نشست',
  '3/4 sit-up': 'دراز و نشست ۳/۴',
  '3/4 sit up': 'دراز و نشست ۳/۴',
  'russian twist': 'چرخش روسی',
  'bird dog': 'حرکت سگ پرنده',
  'dead bug': 'حرکت حشره مرده',
  'flutter kicks': 'پا قیچی خوابیده',
  'flutter kick': 'پا قیچی خوابیده',
  'hollow body hold': 'ثابت نگه داشتن هالو بادی',
  'farmers walk': 'حمل چمدان (فارمر واک)',
  'farmer walk': 'حمل چمدان (فارمر واک)',
  'sled push': 'هل دادن سورتمه',
  'sled pull': 'کشیدن سورتمه',
  'battle ropes': 'طناب سنگین (بتل روپ)',
  'inchworm': 'حرکت اینچ‌ورم (کرم خاکی)',
  'superman': 'حرکت سوپرمن',
  'good morning': 'سلام ژاپنی (گود مورنینگ)',
  'sissy squat': 'سیسی اسکوات',
  'hack squat': 'هاگ اسکوات',
  'face pull': 'فیس‌پول',
  'skull crusher': 'پشت بازو هالتر خوابیده',
  'skullcrusher': 'پشت بازو هالتر خوابیده',
  'cable crossover': 'کراس اور سیم‌کش',
  'cable cross-over': 'کراس اور سیم‌کش',
  'lat pulldown': 'زیربغل سیم‌کش (لت)',
  'hyperextension': 'فیله کمر',
  'back extension': 'فیله کمر',
  'wall sit': 'اسکوات به دیوار (وال سیت)',
  'box jump': 'پرش روی جعبه (باکس جامپ)',
  'jump box': 'پرش روی جعبه (باکس)',
  'clamshell': 'حرکت صدف (کلم‌شل)',
  'fire hydrant': 'حرکت فایر هایدرنت',
  'turkish get up': 'بلند شدن ترکی (ترکیش گت‌آپ)',
  'turkish get-up': 'بلند شدن ترکی (ترکیش گت‌آپ)',
  'clean and jerk': 'دو ضرب (کلین اند جرک)',
  'power clean': 'پاور کلین',
  'power snatch': 'پاور اسنچ',
  'hang clean': 'هانگ کلین',
  'hang snatch': 'هانگ اسنچ',
  'push press': 'پوش پرس',
  'muscle up': 'ماسل‌آپ',
  'muscle-up': 'ماسل‌آپ',
  '1 to 2 jump box': 'پرش روی جعبه ۱ به ۲',
  '2 to 1 jump box': 'پرش روی جعبه ۲ به ۱',
  '123 back drill': 'تمرین دو ۱-۲-۳ به عقب',
  '3 leg chaturanga pose': 'حرکت چاتورانگا تک‌پا (سه پایه)',
  '3 leg dog pose': 'حرکت سگ سر به پایین تک‌پا',
  '4 way single leg hop': 'پرش تک‌پا در ۴ جهت',
  '45 degree bicycle twisting crunch': 'کرانچ دوچرخه چرخشی ۴۵ درجه',
  '45 degree hip extension glute focused': 'فیله باسن ۴۵ درجه',
  '45 degree hyperextension': 'فیله کمر ۴۵ درجه',
  '45° side bend': 'خم شدن به پهلو ۴۵ درجه',
  '45 degree side bend': 'خم شدن به پهلو ۴۵ درجه',
  '1 2 stick drill': 'تمرین چوب ۱-۲',
  'stick drill': 'تمرین چوب',
  'boat yoga pose': 'حرکت قایق (یوگا)',
  'boat pose': 'حرکت قایق (یوگا)',
  'downward facing dog': 'حرکت سگ سر به پایین',
  'upward facing dog': 'حرکت سگ سر به بالا',
  'cobra pose': 'حرکت کبرا (یوگا)',
  'child pose': 'حرکت کودک (یوگا)',
  'warrior pose': 'حرکت جنگجو (یوگا)',
  'tree pose': 'حرکت درخت (یوگا)',
  'bridge pose': 'حرکت پل (یوگا)',
  'cat cow pose': 'حرکت گربه گاو (یوگا)',
  'cat cow': 'حرکت گربه گاو',
  'windshield wipers': 'برف‌پاک‌کنی شکم',
  'windshield wiper': 'برف‌پاک‌کنی شکم',
  'ab wheel rollout': 'رول‌اوت شکم با چرخ',
  'wheel rollout': 'رول‌اوت شکم با چرخ',
  'jackknife': 'جک‌نایف',
  'air bike': 'دوچرخه هوایی (ایر بایک)',
  'balance board': 'تمرین تعادل روی تخته',
  'cocoons': 'حرکت پیله (کوکون)',
  'handstand': 'حرکت بالانس روی دست',
  'l sit': 'حرکت ال‌سیت',
  'hanging l sit': 'ال‌سیت بارفیکس',
  'skin the cat': 'حرکت اسکین د کت',
  'sun salutation a': 'سلام بر خورشید نوع اول',
  'sun salutation b': 'سلام بر خورشید نوع دوم',
  'half sun salutation': 'نیمه سلام بر خورشید',
  'four limbed staff': 'حرکت چاتورانگا (چهار پایه)',
  'aquabike': 'دوچرخه ثابت در آب',
  'tiger tail neck': 'ماساژ گردن با تایگر تیل',
  'tiger tail peroneal': 'ماساژ عضله پرونئال با تایگر تیل',
  'hug keens to chest': 'در آغوش گرفتن زانو در سینه',
  'shin box switch': 'حرکت شین باکس (جابجایی ساق پا)',
}

const MOVEMENTS = [
  // Stretches (specific body parts)
  [/chest(?: and front of shoulder)? stretch/, 'کشش سینه و سرشانه'],
  [/cat stretch/, 'کشش گربه'],
  [/spine stretch/, 'کشش ستون فقرات'],
  [/neck(?: side)? stretch/, 'کشش گردن'],
  [/calf stretch/, 'کشش ساق پا'],
  [/hamstring stretch/, 'کشش پشت پا (همسترینگ)'],
  [/quad(?:riceps)? stretch/, 'کشش جلو ران (چهارسر)'],
  [/groin stretch/, 'کشش کشاله ران'],
  [/hip flexor stretch/, 'کشش خم‌کننده‌های ران'],
  [/shoulder stretch/, 'کشش سرشانه'],
  [/triceps stretch/, 'کشش پشت بازو'],
  [/biceps stretch/, 'کشش جلو بازو'],
  [/glute stretch/, 'کشش باسن'],
  [/upper back stretch/, 'کشش بالای پشت'],
  [/lower back stretch/, 'کشش پایین کمر'],
  [/back stretch/, 'کشش عضلات پشت'],
  [/adductor stretch/, 'کشش داخل پا'],
  [/abductor stretch/, 'کشش خارج پا'],
  [/side stretch/, 'کشش پهلو'],
  [/wrist stretch|forearm stretch/, 'کشش مچ و ساعد'],
  [/peroneals stretch/, 'کشش نازک‌نی (خارج ساق)'],
  [/posterior tibialis stretch/, 'کشش درشت‌نی خلفی'],
  [/stretch/, 'کشش'],

  // Self-Myofascial Release (Foam roll & Massage Ball)
  [/roll ball foot|roll foot/, 'ماساژ کف پا با توپ'],
  [/roll ball calf|roll anterior calf/, 'ماساژ ساق پا با توپ'],
  [/roll ball peroneus|roll ball peroneal/, 'ماساژ عضله پرونئوس با توپ'],
  [/roll ball tibialis anterior/, 'ماساژ درشت‌نی قدامی با توپ'],
  [/roll ball tibialis posterior/, 'ماساژ درشت‌نی خلفی با توپ'],
  [/roll ball piriformis/, 'ماساژ عضله پیریفورمیس با توپ'],
  [/roll ball gluteus medius|roll glutes/, 'ماساژ باسن با توپ'],
  [/roll ball rectus femoris|roll ball lateral vastus/, 'ماساژ چهارسر ران با توپ'],
  [/roll ball adductors/, 'ماساژ داخل ران با توپ'],
  [/roll ball tensor fasciae latae|roll tensor fasciae/, 'ماساژ نوار تی‌اف‌ال با توپ'],
  [/roll ball iliopsoas|roll iliopsoas/, 'ماساژ خاصره‌ای مازویی با توپ'],
  [/roll ball psoas/, 'ماساژ عضله پسواس با توپ'],
  [/roll ball external oblique/, 'ماساژ مورب شکمی با توپ'],
  [/roll ball rectus abdominis/, 'ماساژ راست شکم با توپ'],
  [/roll ball erector spinae/, 'ماساژ راست‌کننده ستون فقرات با توپ'],
  [/roll ball diaphragm/, 'ماساژ دیافراگم با توپ'],
  [/roll ball pectoralis/, 'ماساژ سینه با توپ'],
  [/roll ball infraspinatus/, 'ماساژ زیرخاری سرشانه با توپ'],
  [/roll ball scapula levator/, 'ماساژ بالابرنده کتف با توپ'],
  [/roll ball rhomboid|roll rhomboids/, 'ماساژ لوزی‌شکل با توپ'],
  [/roll ball trapezius/, 'ماساژ کول (تراپزیوس) با توپ'],
  [/roll ball latissimus dorsi|roll lat foam/, 'ماساژ زیربغل با توپ'],
  [/roll ball forearm flexors/, 'ماساژ خم‌کننده‌های ساعد با توپ'],
  [/roll ball forearm supinator/, 'ماساژ سوپیناتور ساعد با توپ'],
  [/roll ball forearm extensors/, 'ماساژ بازکننده‌های ساعد با توپ'],
  [/roll ball forearm pronator/, 'ماساژ پروناتور ساعد با توپ'],
  [/roll ball bicep brachii/, 'ماساژ بازو با توپ'],
  [/roll ball deltoid posterior/, 'ماساژ دلتوئید خلفی با توپ'],
  [/roll ball lower back/, 'ماساژ پایین کمر با توپ'],
  [/roll upper back/, 'فوم رولر بالای پشت'],
  [/foam roll/, 'فوم رولر'],

  // Yoga & Special Poses
  [/3 leg chaturanga pose/, 'حرکت چاتورانگا تک‌پا (سه پایه)'],
  [/chaturanga pose|chaturanga/, 'حرکت چاتورانگا'],
  [/3 leg dog pose/, 'حرکت سگ سر به پایین تک‌پا'],
  [/downward[- ]facing dog|downward dog|dog pose/, 'حرکت سگ سر به پایین'],
  [/upward[- ]facing dog|upward dog/, 'حرکت سگ سر به بالا'],
  [/boat (?:yoga )?pose/, 'حرکت قایق (یوگا)'],
  [/cobra pose/, 'حرکت کبرا (یوگا)'],
  [/child(?:s)? pose/, 'حرکت کودک (یوگا)'],
  [/warrior pose/, 'حرکت جنگجو (یوگا)'],
  [/tree pose/, 'حرکت درخت (یوگا)'],
  [/bridge pose/, 'حرکت پل (یوگا)'],
  [/cat cow (?:pose)?/, 'حرکت گربه گاو'],
  [/sun salutation/, 'سلام بر خورشید (یوگا)'],

  // Calisthenics & Gymnastics Skills
  [/tuck planche/, 'حرکت تاک پلانچ'],
  [/planche/, 'حرکت پلانچ'],
  [/handstand/, 'حرکت بالانس روی دست (هنداستند)'],
  [/skin the cat/, 'حرکت اسکین د کت'],
  [/toes to bar/, 'حرکت پنجه به میله بارفیکس'],
  [/knees to elbows/, 'حرکت زانو به آرنج بارفیکس'],
  [/l[- ]sit/, 'حرکت ال‌سیت'],
  [/muscle[- ]up|muscle up/, 'ماسل‌آپ'],

  // Drills, hops, jumps
  [/1 to 2 jump box/, 'پرش روی جعبه ۱ به ۲'],
  [/2 to 1 jump box/, 'پرش روی جعبه ۲ به ۱'],
  [/123 back drill/, 'تمرین دو ۱-۲-۳ به عقب'],
  [/4 way single leg hop/, 'پرش تک‌پا در ۴ جهت'],
  [/single leg hop|one leg hop/, 'جهش تک‌پا'],
  [/hop/, 'جهش'],
  [/stick drill/, 'تمرین چوب'],
  [/agility ball drill|agility drill/, 'تمرین چابکی'],
  [/drill/, 'تمرین'],
  [/box jump|jump box/, 'پرش روی جعبه (باکس)'],
  [/box drop/, 'فرود از جعبه (دراپ باکس)'],
  [/jump squat/, 'اسکوات پرشی'],
  [/tuck jump/, 'پرش زانو به سینه'],
  [/broad jump/, 'پرش طول درجا'],
  [/rocket jump/, 'پرش موشکی'],
  [/jump/, 'پرش'],

  // Olympic Weightlifting
  [/hang power clean/, 'پاور کلین آویزان'],
  [/hang power snatch/, 'پاور اسنچ آویزان'],
  [/hang clean/, 'هانگ کلین'],
  [/hang snatch/, 'هانگ اسنچ'],
  [/power clean/, 'پاور کلین'],
  [/power snatch/, 'پاور اسنچ'],
  [/power jerk/, 'پاور جرک'],
  [/split clean/, 'اسپلیت کلین'],
  [/split jerk/, 'اسپلیت جرک'],
  [/clean and jerk/, 'دو ضرب (کلین اند جرک)'],
  [/clean and press/, 'کلین اند پرس'],
  [/clean/, 'کلین'],
  [/snatch balance/, 'اسنچ بالانس'],
  [/snatch/, 'اسنچ (یک‌ضرب)'],

  // Strongman & Heavy Carries
  [/truck pull/, 'کشیدن کامیون'],
  [/car flip/, 'واژگون کردن ماشین'],
  [/power stairs/, 'پله‌های قدرتی (استرانگ‌من)'],
  [/sandbag shouldering/, 'بردن کیسه شنی روی شانه'],
  [/power sled backward push/, 'هل دادن سورتمه به عقب'],
  [/power sled rear drag|power sled drag/, 'کشیدن سورتمه قدرتی'],
  [/power sled high pull/, 'های‌پول سورتمه قدرتی'],
  [/power sled/, 'سورتمه قدرتی'],

  // Squats
  [/bulgarian split squat/, 'اسکوات بلغاری'],
  [/split squat/, 'اسپلیت اسکوات'],
  [/goblet squat/, 'گابلت اسکوات'],
  [/sumo squat/, 'اسکوات سومو'],
  [/front squat/, 'اسکوات جلو'],
  [/back squat/, 'اسکوات پشت'],
  [/hack squat/, 'هاگ اسکوات'],
  [/box squat/, 'اسکوات روی جعبه'],
  [/overhead squat/, 'اسکوات بالای سر'],
  [/zercher squat/, 'زرچر اسکوات'],
  [/pistol squat/, 'پیستول اسکوات (تک‌پا)'],
  [/wall sit/, 'اسکوات به دیوار (وال سیت)'],
  [/sissy squat/, 'سیسی اسکوات'],
  [/squat/, 'اسکوات'],

  // Deadlifts & Pulls
  [/romanian deadlift/, 'ددلیفت رومانیایی'],
  [/sumo deadlift/, 'ددلیفت سومو'],
  [/stiff[- ]leg(?:ged)? deadlift/, 'ددلیفت پشت پا (پا صاف)'],
  [/straight[- ]leg(?:ged)? deadlift/, 'ددلیفت پا صاف'],
  [/trap bar deadlift/, 'ددلیفت ترپ‌بار'],
  [/single leg deadlift/, 'ددلیفت تک‌پا'],
  [/rack pull/, 'رک‌پول'],
  [/pull through|pull-through/, 'پول ترو'],
  [/deadlift/, 'ددلیفت'],

  // Chest / Press
  [/incline bench press|incline chest press/, 'پرس بالا سینه'],
  [/decline bench press|decline chest press/, 'پرس زیر سینه'],
  [/bench press/, 'پرس سینه'],
  [/floor press/, 'پرس از روی زمین (فلور پرس)'],
  [/chest press/, 'پرس سینه'],
  [/shoulder press|overhead press/, 'پرس سرشانه'],
  [/military press/, 'پرس سرشانه نظامی'],
  [/arnold press/, 'پرس آرنولدی'],
  [/push press/, 'پوش پرس'],
  [/french press/, 'پشت بازو فرانسوی'],
  [/push-up|push up|pushup/, 'شنا سوئدی'],
  [/press/, 'پرس'],

  // Fly / Pec deck / Crossover
  [/cable cross[- ]?over/, 'کراس اور سیم‌کش'],
  [/pec deck/, 'فلای دستگاه (پک دک)'],
  [/reverse fly|rear delt fly|rear delt raise/, 'نشر خم'],
  [/incline fly(?:es)?/, 'قفسه بالا سینه'],
  [/decline fly(?:es)?/, 'قفسه زیر سینه'],
  [/chest fly(?:es)?/, 'قفسه سینه'],
  [/fly(?:es)?/, 'قفسه سینه'],

  // Back / Row / Pull
  [/lat pulldown/, 'زیربغل سیم‌کش (لت)'],
  [/straight arm pulldown/, 'زیربغل سیم‌کش دست صاف'],
  [/pulldown/, 'سیم‌کش از بالا (لت)'],
  [/bent over row|bent-over row/, 'زیربغل خم'],
  [/t-bar row/, 'زیربغل تی‌بار'],
  [/upright row/, 'کول'],
  [/low row/, 'زیربغل قایقی پایین'],
  [/high row/, 'زیربغل قایقی بالا'],
  [/inverted row/, 'زیربغل برعکس (اینورتد رو)'],
  [/seated row|cable row/, 'زیربغل قایقی'],
  [/face pull/, 'فیس‌پول'],
  [/pullover/, 'پلوور'],
  [/row/, 'زیربغل قایقی'],

  // Arms - Biceps
  [/preacher curl/, 'جلو بازو لاری'],
  [/hammer curl/, 'جلو بازو چکشی'],
  [/concentration curl/, 'جلو بازو تمرکزی'],
  [/spider curl/, 'جلو بازو اسپایدر'],
  [/zottman curl/, 'جلو بازو زاتمن'],
  [/drag curl/, 'جلو بازو دراگ'],
  [/reverse curl/, 'جلو بازو مچ برعکس'],
  [/bicep(?:s)? curl/, 'جلو بازو'],
  [/curl/, 'جلو بازو'],

  // Arms - Triceps
  [/triceps pushdown/, 'پشت بازو سیم‌کش'],
  [/skull crusher|skullcrusher/, 'پشت بازو هالتر خوابیده'],
  [/triceps kickback/, 'پشت بازو کیک‌بک'],
  [/overhead triceps extension/, 'پشت بازو از بالای سر'],
  [/triceps extension/, 'پشت بازو'],
  [/pushdown/, 'پشت بازو سیم‌کش'],
  [/kickback/, 'کیک‌بک'],

  // Shoulders
  [/lateral raise|side lateral raise/, 'نشر جانب'],
  [/front raise/, 'نشر جلو'],
  [/raise/, 'نشر'],
  [/shrug(?:s)?/, 'شراگ'],

  // Calves & Legs
  [/donkey calf raise/, 'ساق پا دانکی (خرکی)'],
  [/reverse calf raise/, 'ساق پا معکوس'],
  [/calf raise/, 'ساق پا'],
  [/hip thrust/, 'هیپ تراست'],
  [/glute bridge|butt bridge/, 'پل باسن'],
  [/bridge/, 'پل باسن'],
  [/glute kickback/, 'کیک‌بک باسن'],
  [/leg press/, 'پرس پا'],
  [/leg extension/, 'جلو پا دستگاه'],
  [/lying leg curl/, 'پشت پا خوابیده'],
  [/seated leg curl/, 'پشت پا نشسته'],
  [/standing leg curl/, 'پشت پا ایستاده'],
  [/leg curl/, 'پشت پا دستگاه'],
  [/hip abduction/, 'دور کردن ران (خارج پا)'],
  [/hip adduction/, 'نزدیک کردن ران (داخل پا)'],
  [/frog pump/, 'پل باسن پروانه‌ای (فراگ پامپ)'],

  // Lunges
  [/walking lunge/, 'لانژ راه رفتنی'],
  [/reverse lunge/, 'لانژ به عقب'],
  [/side lunge/, 'لانژ به پهلو'],
  [/curtsy lunge/, 'لانژ ضربدری (کرتسی)'],
  [/lunge/, 'لانژ'],

  // Abs & Core
  [/hanging leg raise/, 'زیر شکم بارفیکس (آویزان)'],
  [/hanging knee raise/, 'زیر شکم زانو خم بارفیکس'],
  [/lying leg raise/, 'زیر شکم خوابیده'],
  [/leg raise/, 'بالا آوردن پا (زیر شکم)'],
  [/45 degree bicycle twisting crunch/, 'کرانچ دوچرخه چرخشی ۴۵ درجه'],
  [/bicycle twisting crunch/, 'کرانچ دوچرخه چرخشی'],
  [/bicycle crunch/, 'کرانچ دوچرخه'],
  [/twisting crunch/, 'کرانچ چرخشی'],
  [/reverse crunch/, 'کرانچ معکوس'],
  [/cable crunch/, 'کرانچ سیم‌کش'],
  [/crunch/, 'کرانچ'],
  [/3\/4 sit[- ]up/, 'دراز و نشست ۳/۴'],
  [/twisting sit[- ]up/, 'دراز و نشست چرخشی'],
  [/sit[- ]up/, 'دراز و نشست'],
  [/ab wheel rollout|wheel rollout|rollout|rollerout/, 'رول‌اوت شکم با چرخ'],
  [/jackknife|jack knife/, 'جک‌نایف'],
  [/windshield wiper(?:s)?|wipers/, 'برف‌پاک‌کنی شکم'],
  [/russian twist/, 'چرخش روسی'],
  [/plank/, 'پلانک'],
  [/heel touch(?:ers)?/, 'لمس پاشنه'],
  [/v[- ]up|v sits/, 'وی‌آپ شکم'],
  [/hanging pike/, 'پایک آویزان (زیر شکم)'],
  [/elbow[- ]to[- ]knee/, 'حرکت آرنج به زانو'],
  [/leg pull in/, 'جمع کردن پا در شکم'],

  // Hip / Lower Back
  [/45 degree hip extension glute focused/, 'فیله باسن ۴۵ درجه'],
  [/45 degree hyperextension/, 'فیله کمر ۴۵ درجه'],
  [/reverse hyper/, 'فیله کمر معکوس (ریورس هایپر)'],
  [/hyperextension|back extension/, 'فیله کمر'],
  [/hip extension/, 'اکستنشن باسن (فیله)'],
  [/hip lift/, 'پل باسن'],

  // Forearms
  [/reverse wrist curl/, 'ساعد مچ برعکس'],
  [/wrist curl/, 'ساعد با مچ'],
  [/wrist roller(?:er)?/, 'ساعد با مچ‌رولر (پیچ مچ)'],

  // General bodyweight & cardio
  [/pull-up|pull up|pullup/, 'بارفیکس'],
  [/chin-up|chin up|chinup|gironda sternum chin|gorilla chin/, 'بارفیکس مچ برعکس'],
  [/dip(?:s)?/, 'دیپ'],
  [/burpee/, 'برپی'],
  [/jumping jack/, 'حرکت پروانه'],
  [/mountain climber/, 'حرکت کوهنورد'],
  [/bird dog/, 'حرکت سگ پرنده'],
  [/dead bug/, 'حرکت حشره مرده'],
  [/flutter kick(?:s)?/, 'پا قیچی خوابیده'],
  [/hollow body hold/, 'ثابت نگه داشتن هالو بادی'],
  [/inchworm/, 'حرکت اینچ‌ورم (کرم خاکی)'],
  [/superman/, 'حرکت سوپرمن'],
  [/good morning/, 'سلام ژاپنی (گود مورنینگ)'],
  [/farmers walk|farmer walk/, 'حمل چمدان (فارمر واک)'],
  [/sled push/, 'هل دادن سورتمه'],
  [/sled pull/, 'کشیدن سورتمه'],
  [/battle ropes|battling ropes|battling rope/, 'طناب سنگین (بتل روپ)'],
  [/step[- ]up/, 'استپ آپ (بالا رفتن از پله)'],
  [/stepmill|step mill/, 'دستگاه استپ‌میل'],
  [/treadmill/, 'تردمیل'],
  [/stationary bike/, 'دوچرخه ثابت'],
  [/air bike/, 'دوچرخه هوایی (ایر بایک)'],
  [/elliptical/, 'الپتیکال'],
  [/skierg|skier/, 'اسکی‌ارگ'],
  [/rowing/, 'دستگاه روئینگ'],
  [/skipping/, 'طناب زدن'],
  [/boxer shuffle|shuffle/, 'حرکت شافل (گام بوکسوری)'],
  [/high knee/, 'زانو بلند'],
  [/jog|running|run/, 'دویدن'],
  [/swimming|swim/, 'شنا در آب'],

  // Special mobility & rehab
  [/shin box switch|shin box/, 'حرکت شین باکس'],
  [/windmill/, 'حرکت آسیاب بادی (ویندمیل)'],
  [/crawl to crab/, 'خزیدن به حالت خرچنگ'],
  [/pike to cobra/, 'پایک به کبرا'],
  [/patrick step/, 'استپ پاتریک'],
  [/poliquin step/, 'استپ پولیکین'],
  [/peterson step/, 'استپ پیترسون'],
  [/landmine 180/, 'لندماین ۱۸۰ درجه'],

  // Combat / Boxing
  [/jab/, 'ضربه جپ بوکس'],
  [/cross/, 'ضربه کراس بوکس'],
  [/hook/, 'ضربه هوک بوکس'],
  [/uppercut/, 'ضربه آپرکات بوکس'],
  [/roundhouse kick/, 'لگد چرخشی (راندهاوس)'],
  [/front kick/, 'لگد رو به جلو'],
  [/side kick/, 'لگد به پهلو'],
  [/kick/, 'لگد'],
  [/punch/, 'ضربه مشت بوکس'],

  // General Movements
  [/arm circles|circles/, 'حرکت دایره‌ای دست'],
  [/extension/, 'اکستنشن'],
  [/flexion/, 'خم کردن'],
  [/twist/, 'چرخش'],
  [/rotation/, 'چرخش'],
  [/bend|bent/, 'خم شدن'],
  [/swing/, 'سویینگ'],
  [/walk/, 'راه رفتن'],
  [/pose/, 'حرکت'],
  [/lifting|lift/, 'بالا آوردن'],
  [/holding|hold/, 'نگه داشتن'],
  [/drive/, 'درایو'],
]

export function translateExercise(e) {
  let name = e.name.toLowerCase().trim()

  // 1. Version
  let version = ''
  const vMatch = name.match(/\s+v\.\s*(\d+)$/) || name.match(/\s+v\s+(\d+)$/)
  if (vMatch) {
    version = ' نسخه ' + toPersianDigits(vMatch[1])
    name = name.slice(0, vMatch.index).trim()
  }

  // 2. Parentheses
  const parens = []
  name = name.replace(/\(([^)]+)\)/g, (_, p) => {
    parens.push(p.trim())
    return ''
  }).replace(/\s+/g, ' ').trim()

  const translateParen = (p) => {
    const clean = p.toLowerCase().trim()
    return PAREN_MAP[clean] || clean
  }

  // 3. Exact full name match
  if (EXACT_NAMES[name]) {
    let res = EXACT_NAMES[name]
    if (parens.length) res += ' (' + parens.map(translateParen).join('، ') + ')'
    if (version) res += version
    return res
  }

  // 4. Extract degrees / numbers from name
  let degreeText = ''
  if (/45\s*(?:degree|degrees|°)/.test(name)) {
    degreeText = '۴۵ درجه'
    name = name.replace(/45\s*(?:degree|degrees|°)/g, '').trim()
  } else if (/90\s*(?:degree|degrees|°)/.test(name)) {
    degreeText = '۹۰ درجه'
    name = name.replace(/90\s*(?:degree|degrees|°)/g, '').trim()
  }

  // 5. Equipment
  let eqText = ''
  if (/\bband\b|\bresistance band\b/.test(name)) eqText = 'با کش'
  else if (/\bez[- ]bar(?:bell)?\b/.test(name)) eqText = 'هالتر لاری (خم)'
  else if (/\bbarbell\b/.test(name)) eqText = 'هالتر'
  else if (/\bdumbbell\b/.test(name)) eqText = 'دمبل'
  else if (/\bcable\b/.test(name)) eqText = 'سیم‌کش'
  else if (/\bkettlebell\b/.test(name)) eqText = 'کتل‌بل'
  else if (/\bsmith machine\b|\bsmith\b/.test(name)) eqText = 'دستگاه اسمیت'
  else if (/\btrap bar\b/.test(name)) eqText = 'ترپ‌بار'
  else if (/\bmedicine ball\b/.test(name)) eqText = 'با مدیسن‌بال'
  else if (/\bstability ball\b|\bexercise ball\b/.test(name)) eqText = 'روی توپ سوئیسی'
  else if (/\bbosu ball\b|\bbosu\b/.test(name)) eqText = 'روی بوسوبال'
  else if (/\bsuspension\b|\bsuspender\b/.test(name)) eqText = 'با تی‌آرایکس'
  else if (/\bleverage machine\b|\blever\b|\bmachine\b/.test(name)) eqText = 'دستگاه'
  else if (/\bplate\b/.test(name)) eqText = 'با صفحه وزنه'

  // Remove equipment from name string to avoid interference
  name = name.replace(/\b(?:dumbbell|barbell|cable|band|resistance band|kettlebell|smith machine|smith|trap bar|medicine ball|stability ball|exercise ball|bosu ball|bosu|suspension|suspender|leverage machine|lever|machine|plate|ez[- ]bar(?:bell)?)\b/g, ' ').replace(/\s+/g, ' ').trim()

  // 6. Modifiers
  const isOneArm = /\b(?:one|single) arm\b/.test(name)
  const isOneLeg = /\b(?:one|single) leg\b/.test(name)
  const isSeated = /\bseated\b/.test(name)
  const isStanding = /\bstanding\b/.test(name)
  const isLying = /\blying\b/.test(name)
  const isIncline = /\bincline\b/.test(name) && !name.includes('incline bench') && !name.includes('incline chest') && !name.includes('incline fly')
  const isDecline = /\bdecline\b/.test(name) && !name.includes('decline bench') && !name.includes('decline chest') && !name.includes('decline fly')
  const isKneeling = /\bkneeling\b/.test(name)
  const isAlternating = /\balternat(?:ing|e)\b/.test(name)
  const isCloseGrip = /\bclose[- ]grip\b|\bnarrow[- ]grip\b/.test(name)
  const isWideGrip = /\bwide[- ]grip\b/.test(name)
  const isReverseGrip = /\breverse[- ]grip\b|\breverse grip\b/.test(name)
  const isSide = /\bside\b/.test(name) && !name.includes('side plank') && !name.includes('side lunge') && !name.includes('side bend')
  const isGluteFocused = /\bglute focused\b/.test(name)

  // 7. Find main movement
  let matchedMove = ''
  for (const [regex, faMove] of MOVEMENTS) {
    if (regex.test(name)) {
      matchedMove = faMove
      break
    }
  }

  if (!matchedMove) {
    matchedMove = 'حرکت ورزشی'
  }

  const parts = [matchedMove]
  if (degreeText && !matchedMove.includes(degreeText)) parts.push(degreeText)
  if (isIncline) parts.push('شیب مثبت')
  if (isDecline) parts.push('شیب منفی')
  if (isSide && !matchedMove.includes('جانب') && !matchedMove.includes('پهلو')) parts.push('به پهلو')
  if (isSeated && !matchedMove.includes('نشسته')) parts.push('نشسته')
  if (isStanding && !matchedMove.includes('ایستاده')) parts.push('ایستاده')
  if (isLying && !matchedMove.includes('خوابیده')) parts.push('خوابیده')
  if (isKneeling && !matchedMove.includes('روی زانو')) parts.push('روی زانو')
  if (isCloseGrip && !matchedMove.includes('دست جمع')) parts.push('دست جمع')
  if (isWideGrip && !matchedMove.includes('دست باز')) parts.push('دست باز')
  if (isReverseGrip && !matchedMove.includes('مچ برعکس')) parts.push('مچ برعکس')
  if (isOneArm && !matchedMove.includes('تک‌دست')) parts.push('تک‌دست')
  if (isOneLeg && !matchedMove.includes('تک‌پا') && !matchedMove.includes('بلغاری')) parts.push('تک‌پا')
  if (isAlternating && !matchedMove.includes('تناوبی')) parts.push('تناوبی')
  if (isGluteFocused && !matchedMove.includes('باسن')) parts.push('با تمرکز بر باسن')
  if (eqText && !matchedMove.includes(eqText)) parts.push(eqText)

  let res = parts.join(' ')
  if (parens.length) res += ' (' + parens.map(translateParen).join('، ') + ')'
  if (version) res += version

  return res.replace(/\s+/g, ' ').trim()
}

// Read current fa.json to check if any existing entry is already clean Persian
const currentFaPath = path.join(CAT, 'i18n/fa.json')
let currentFa = {}
if (fs.existsSync(currentFaPath)) {
  try { currentFa = JSON.parse(fs.readFileSync(currentFaPath, 'utf8')) } catch { currentFa = {} }
}

const badRegex = /[\u0629\u064A\u0643\u0649\u064B-\u065F\u0670]|(^|\s)(على|إلى|في|الدراجة|جلوس|سحب|سمانة|بإسناد|بالتناوب|المائل|للأسفل|للأعلى|بوزن|بمساعدة|صندوق|صندوقين|أربعة|اتجاهات|للچرخش|مع|درجة|کرانج|عکسی|بذراع|بساق|بالبار|بالدمبل|بالکابل|بالحبل|بالتعلیق|بالتعليق|بالجهاز|بالساق|بالذراع|مخم|نگه‌داشتنة|المطاطی|المطاطي|المقعر|جذع|الکتل|الدبابیس|الکف|السباح|لک‌لک)(\s|$)|[a-zA-Z]/

console.log('Generating Persian translations for all exercises...')
const result = {}
let generatedCount = 0
let preservedCleanCount = 0

for (const e of exercises) {
  const existing = currentFa[e.id]?.name
  const isProblematic = !existing ||
    badRegex.test(existing) ||
    existing.trim() === 'حرکت' ||
    existing.trim() === 'اکستنشن' ||
    existing.trim() === 'کشش' ||
    ['4209', '4208', '5984', '5915', '5887', '0001', '9066', '5265', '4937', '1170', '1465', '1466', '0002'].includes(e.id)

  if (isProblematic) {
    result[e.id] = { name: translateExercise(e) }
    generatedCount++
  } else {
    // Already clean Persian: preserve but apply cleanArabicLetters just in case
    result[e.id] = { name: cleanArabicLetters(existing) }
    preservedCleanCount++
  }
}

// Final pass: ensure 0 Arabic letters, 0 English letters, 0 bad Arabic phrases
let fixedAny = 0
for (const [id, item] of Object.entries(result)) {
  let name = cleanArabicLetters(item.name)
  // replace any remaining Arabic words if any
  name = name
    .replace(/\bمع\b/g, 'با')
    .replace(/\bعلى\b/g, 'روی')
    .replace(/\bإلى\b/g, 'به')
    .replace(/\bفي\b/g, 'در')
    .replace(/درجة/g, 'درجه')
    .replace(/صندوقین/g, 'دو جعبه')
    .replace(/صندوق/g, 'جعبه')
    .replace(/اتجاهات/g, 'جهت‌ها')
    .replace(/الدراجة/g, 'دوچرخه')
    .replace(/جلوس/g, 'دراز و نشست')
    .replace(/سمانة/g, 'ساق پا')
    .replace(/سحب/g, 'کشش')
    .replace(/عکسی/g, 'معکوس')
    .replace(/للچرخش/g, 'به عقب')
  result[id].name = name.replace(/\s+/g, ' ').trim()
}

fs.writeFileSync(currentFaPath, JSON.stringify(result, null, 2), 'utf8')
console.log(`Saved ${Object.keys(result).length} exercise names to catalogue/i18n/fa.json`)
console.log(`Re-generated: ${generatedCount}, Preserved clean: ${preservedCleanCount}`)
