import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const CAT = path.join(ROOT, 'catalogue')
const EX_DIR = path.join(CAT, 'exercises')

const files = fs.readdirSync(EX_DIR).filter(f => f.endsWith('.json')).sort()
const exercises = files.map(f => JSON.parse(fs.readFileSync(path.join(EX_DIR, f), 'utf8'))).filter(e => !e.variantOf)

function toPersianDigits(str) {
  const faDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹']
  return String(str).replace(/[0-9]/g, w => faDigits[+w])
}

// -------------------------------------------------------------
// EXACT FULL-SENTENCE DICTIONARY (Standard fitness instructions)
// -------------------------------------------------------------
const EXACT_SENTENCES = {
  // Repeats and switches
  'Repeat for the desired number of repetitions.': 'حرکت را به تعداد تکرار مورد نظر انجام دهید.',
  'Repeat for the desired number of repetitions, then switch to the other leg.': 'حرکت را به تعداد تکرار مورد نظر انجام دهید، سپس پا را عوض کنید.',
  'Repeat for the desired number of repetitions, then switch to the other arm.': 'حرکت را به تعداد تکرار مورد نظر انجام دهید، سپس دست را عوض کنید.',
  'Repeat for the desired number of reps.': 'حرکت را به تعداد تکرار مشخص‌شده انجام دهید.',
  'Repeat on the other side.': 'حرکت را برای سمت دیگر تکرار کنید.',
  'Repeat for the specified number of repetitions.': 'حرکت را به تعداد تکرار مشخص تکرار کنید.',
  'Repeat for the specified number of repetitions on each side.': 'حرکت را برای هر دو طرف به تعداد تکرار مشخص انجام دهید.',
  'Continue alternating sides for the desired number of repetitions.': 'جابجایی طرفین را به صورت تناوبی تا پایان تعداد تکرارها ادامه دهید.',
  'Continue alternating sides for your reps.': 'تغییر طرفین را به صورت تناوبی برای تعداد تکرار مشخص ادامه دهید.',
  'Alternate sides for your reps.': 'حرکت را به صورت تناوبی برای هر دو سمت انجام دهید.',
  'Alternate sides in a pedalling motion.': 'پاها را به صورت تناوبی با حرکتی شبیه به پدال زدن جابجا کنید.',
  'Finish your reps, then switch legs.': 'تکرارهای یک پا را کامل کنید، سپس پا را تغییر دهید.',
  'Finish your reps, then switch arms.': 'تکرارهای یک دست را کامل کنید، سپس دست را تغییر دهید.',
  'Complete your reps, then switch sides.': 'تکرارهای یک سمت را کامل کنید، سپس جهت را عوض کنید.',
  'Complete your reps, then switch legs.': 'تکرارهای یک پا را کامل کنید، سپس پا را تغییر دهید.',
  'Complete your reps, then switch arms.': 'تکرارهای یک دست را کامل کنید، سپس دست را تغییر دهید.',
  'Repeat for the desired duration or reps.': 'حرکت را برای مدت زمان یا تعداد تکرار مورد نظر انجام دهید.',
  'Switch sides and repeat.': 'جهت را تغییر داده و حرکت را تکرار کنید.',
  'Switch legs and repeat.': 'پا را عوض کرده و حرکت را تکرار کنید.',
  'Switch arms and repeat.': 'دست را عوض کرده و حرکت را تکرار کنید.',

  // Returns and lowerings
  'Lower slowly.': 'به آرامی پایین بیاورید.',
  'Lower slowly and repeat.': 'به آرامی پایین بیاورید و حرکت را تکرار کنید.',
  'Lower with control.': 'با کنترل کامل به سمت پایین بازگردید.',
  'Lower the weight with control.': 'وزنه را با کنترل کامل پایین بیاورید.',
  'Lower your arms with control.': 'دست‌های خود را با کنترل کامل پایین بیاورید.',
  'Lower your legs with control.': 'پاهای خود را با کنترل کامل پایین بیاورید.',
  'Return slowly.': 'به آرامی به حالت اولیه بازگردید.',
  'Return with control.': 'با کنترل کامل به حالت شروع برگردید.',
  'Return to the starting position.': 'به وضعیت شروع بازگردید.',
  'Slowly return to the starting position.': 'به آرامی به وضعیت شروع بازگردید.',
  'Slowly lower back to the starting position.': 'به آرامی به وضعیت اولیه برگردید.',
  'Return to the start and repeat.': 'به وضعیت شروع برگشته و حرکت را تکرار کنید.',
  'Slowly lower your heel back down to the starting position.': 'به آرامی پاشنه پای خود را به سمت پایین و وضعیت شروع برگردانید.',
  'Slowly lower your heels back down to the starting position.': 'به آرامی پاشنه‌های پای خود را به سمت پایین و وضعیت شروع برگردانید.',

  // Pauses & Contractions
  'Pause at the top.': 'در بالاترین نقطه حرکت مکث کنید.',
  'Pause briefly at the top.': 'مکث کوتاهی در اوج حرکت داشته باشید.',
  'Pause for a moment at the top.': 'یک لحظه در بالاترین نقطه حرکت مکث کنید.',
  'Pause for a moment at the top, then slowly lower your heel back down to the starting position.': 'یک لحظه در بالاترین نقطه حرکت مکث کنید، سپس پاشنه را به آرامی به وضعیت شروع برگردانید.',
  'Pause for a moment at the bottom.': 'یک لحظه در پایین‌ترین نقطه حرکت مکث کنید.',
  'Pause at the bottom.': 'در انتهای دامنه حرکت مکث کنید.',
  'Hold for a moment at the top.': 'یک لحظه در بالاترین نقطه نگه دارید.',
  'Hold for a moment at the peak of the movement.': 'یک لحظه در اوج انقباض حرکت مکث کنید.',
  'Squeeze your glutes at the top.': 'در بالاترین نقطه حرکت، عضلات باسن را منقبض کنید.',
  'Squeeze your shoulder blades together.': 'کتف‌ها را به سمت عقب و به هم بفشارید.',
  'Squeeze your shoulder blades.': 'کتف‌های خود را منقبض کنید.',
  'Squeeze your chest at the top.': 'در اوج حرکت، عضلات سینه را به خوبی منقبض کنید.',
  'Squeeze your biceps at the top.': 'در بالاترین نقطه، عضلات جلو بازو را منقبض کنید.',
  'Squeeze your triceps at the bottom.': 'در انتهای دامنه، عضلات پشت بازو را منقبض کنید.',

  // Posture & Cues
  'Brace your core.': 'عضلات مرکزی بدن (شکم و پهلو) را محکم و منقبض نگه دارید.',
  'Keep your core tight.': 'عضلات شکم و مرکزی بدن را سفت و درگیر نگه دارید.',
  'Keep your chest lifted and your core tight.': 'سینه را بالا نگه دارید و عضلات مرکزی بدن را محکم و منقبض حفظ کنید.',
  'Engage your core.': 'عضلات مرکزی بدن را درگیر کنید.',
  'Keep your back straight.': 'پشت و ستون فقرات خود را کاملاً صاف نگه دارید.',
  'Keep your back flat.': 'پشت خود را صاف نگه دارید.',
  'Keep your chest up.': 'سینه را بالا و سرشانه را به سمت عقب نگه دارید.',
  'Keep your chest lifted.': 'سینه را به سمت بالا و باز نگه دارید.',
  'Keep your elbows close to your body.': 'آرنج‌ها را نزدیک به بدن و پهلوها نگه دارید.',
  'Keep your elbows tucked.': 'آرنج‌ها را جمع و نزدیک بدن نگه دارید.',
  'Keep your upper arms still.': 'بخش بالایی بازوها را کاملاً ثابت نگه دارید.',
  'Keep your head in a neutral position.': 'سر و گردن را در وضعیت خنثی و در راستای ستون فقرات نگه دارید.',
  'Maintain a neutral spine throughout the movement.': 'در طول اجرای حرکت، انحنای طبیعی ستون فقرات را حفظ کنید.',
  'Avoid arching your back.': 'از گود کردن بیش از حد کمر خودداری کنید.',
  'Do not swing the weights.': 'از تاب دادن وزنه‌ها و ضربه زدن خودداری کنید.',
  'Hold onto a stable object for balance.': 'برای حفظ تعادل به یک جسم یا تکیه‌گاه ثابت تکیه دهید.',

  // Breathing & Holds
  'Hold for 20-30 seconds.': 'به مدت ۲۰ تا ۳۰ ثانیه در این وضعیت بمانید.',
  'Hold for 20-30 seconds, then switch sides.': 'به مدت ۲۰ تا ۳۰ ثانیه نگه دارید، سپس جهت را عوض کنید.',
  'Hold for 20-30 seconds without bouncing.': 'بدون ضربه زدن یا جهش، کشش را به مدت ۲۰ تا ۳۰ ثانیه حفظ کنید.',
  'Hold for 30 seconds.': 'به مدت ۳۰ ثانیه در این وضعیت بمانید.',
  'Hold for the desired amount of time.': 'برای مدت زمان مورد نظر در این حالت بمانید.',
  'Release gently and repeat, switching sides if the stretch is one-sided.': 'به آرامی رها کنید و در صورت یک‌طرفه بودن کشش، برای سمت دیگر تکرار نمایید.',
  'Keep your shoulders relaxed and your breathing slow and steady.': 'سرشانه‌ها را رها کرده و تنفس آرام و منظمی داشته باشید.',
  'Inhale as you lower, exhale as you lift.': 'هنگام پایین رفتن عمل دم و هنگام بالا آمدن عمل بازدم را انجام دهید.',
  'Inhale as you lower, exhale as you push.': 'هنگام پایین رفتن نفس بکشید و هنگام پرس کردن نفس را بیرون دهید.',
  'Inhale as you lower, exhale as you press.': 'هنگام پایین آوردن عمل دم و هنگام پرس کردن عمل بازدم را انجام دهید.',

  // Positions & setups
  'Stand tall with your feet shoulder-width apart.': 'کاملاً صاف بایستید و پاها را به اندازه عرض شانه باز کنید.',
  'Stand with your feet shoulder-width apart.': 'بایستید و پاها را به اندازه عرض شانه باز کنید.',
  'Stand with feet shoulder-width apart.': 'بایستید و پاها را به اندازه عرض شانه باز کنید.',
  'Stand with feet hip-width apart.': 'بایستید و پاها را به اندازه عرض باسن از هم باز کنید.',
  'Stand with your feet hip-width apart and place the band around the ball of your foot.': 'بایستید و پاها را به اندازه عرض باسن باز کنید و کش را دور پنجه پای خود قرار دهید.',
  'Lie flat on your back with your knees bent and feet flat on the ground.': 'به پشت روی زمین دراز بکشید، زانوها را خم کنید و کف پاها را صاف روی زمین بگذارید.',
  'Lie flat on your back with your knees bent and feet flat on the floor.': 'طاق‌باز روی زمین دراز بکشید، زانوها را خم کرده و کف پاها را روی زمین قرار دهید.',
  'Lie on your back with your knees bent and feet flat.': 'به پشت دراز بکشید، زانوها را خم کرده و کف پاها را روی زمین بگذارید.',
  'Lie on your back with your legs straight.': 'به پشت روی زمین دراز بکشید و پاها را صاف نگه دارید.',
  'Place your hands behind your head.': 'دست‌های خود را پشت سر قرار دهید.',
  'Place your hands behind your head with your elbows pointing outwards.': 'دست‌ها را پشت سر بگذارید به طوری که آرنج‌ها رو به طرفین باشند.',
  'Hold a dumbbell in each hand.': 'در هر دست یک دمبل بگیرید.',
  'Hold a dumbbell in each hand with your palms facing in.': 'در هر دست یک دمبل بگیرید به طوری که کف دست‌ها رو به داخل باشد.',
  'Hold a dumbbell in each hand with your palms facing forward.': 'در هر دست یک دمبل بگیرید به طوری که کف دست‌ها رو به جلو باشد.',
  'Hold a barbell with an overhand grip.': 'میله هالتر را با گرفتن دست از رو (کف دست رو به پایین) بگیرید.',
  'Hold a barbell with an underhand grip.': 'میله هالتر را با گرفتن دست از زیر (کف دست رو به بالا) بگیرید.',
  'Sit on a bench with your feet flat on the floor.': 'روی میز بنشینید و کف پاهای خود را صاف روی زمین قرار دهید.',
  'Sit and lean back to about 45 degrees with your feet raised.': 'بنشینید و بالاتنه را در زاویه حدود ۴۵ درجه به عقب متمایل کنید در حالی که پاهایتان بالا قرار دارد.',
  'Bring one knee in as you twist the opposite elbow toward it.': 'یک زانو را به سمت داخل جمع کنید و آرنج مخالف را به سمت آن بچرخانید.',
}

// -------------------------------------------------------------
// PHRASE REPLACEMENTS
// -------------------------------------------------------------
const PHRASE_RULES = [
  // Setup & starting positions
  [/\bSit and lean back to about 45 degrees with your feet raised\b/gi, 'بنشینید و بالاتنه را در زاویه حدود ۴۵ درجه به عقب متمایل کنید در حالی که پاها بالا قرار دارد'],
  [/\bBring one knee in as you twist the opposite elbow toward it\b/gi, 'یک زانو را به داخل جمع کنید و همزمان آرنج مخالف را به سمت آن بچرخانید'],
  [/\bAlternate sides in a pedalling motion\b/gi, 'پاها را به صورت متناوب با حرکتی شبیه پدال زدن جابجا کنید'],
  [/\bKeep your chest lifted and your core tight\b/gi, 'سینه را بالا نگه دارید و عضلات مرکزی بدن را محکم و منقبض حفظ کنید'],
  [/\bPlace your hands behind your head\b/gi, 'دست‌های خود را پشت سر بگذارید'],
  [/\bLie flat on your back\b/gi, 'به پشت (طاق‌باز) روی زمین دراز بکشید'],
  [/\bLie face down on (?:a|the) (?:mat|floor|bench)\b/gi, 'به روی شکم (دمر) روی زمین/میز دراز بکشید'],
  [/\bStand with your feet shoulder-width apart\b/gi, 'بایستید و پاها را به اندازه عرض شانه باز کنید'],
  [/\bStand with your feet hip-width apart\b/gi, 'بایستید و پاها را به اندازه عرض باسن باز کنید'],
  [/\bwith your knees bent and feet flat on the (?:ground|floor)\b/gi, 'با زانوهای خمیده و کف پاهای صاف روی زمین'],
  [/\bwith your knees slightly bent\b/gi, 'با زانوهای کمی خمیده'],
  [/\bwith your arms extended straight\b/gi, 'در حالی که دست‌ها کاملاً صاف کشیده شده‌اند'],
  [/\bwith your palms facing (?:each other|inward|in)\b/gi, 'به طوری که کف دست‌ها رو به یکدیگر باشد'],
  [/\bwith your palms facing forward\b/gi, 'به طوری که کف دست‌ها رو به جلو باشد'],
  [/\bwith your palms facing (?:down|downward)\b/gi, 'به طوری که کف دست‌ها رو به پایین باشد'],
  [/\bwith your palms facing (?:up|upward)\b/gi, 'به طوری که کف دست‌ها رو به بالا باشد'],
  [/\bwithout locking your (?:knees|elbows)\b/gi, 'بدون اینکه مفاصل زانو یا آرنج را کاملاً قفل کنید'],
  [/\bthroughout the entire movement\b/gi, 'در سرتاسر دامنه اجرای حرکت'],
  [/\bthrough a full range of motion\b/gi, 'در دامنه حرکتی کامل'],

  // Verbs at clause starts / actions
  [/\bSlowly lower (?:the weight|your body|the bar|the dumbbell|your legs|your arms)?\b/gi, 'به آرامی پایین بیاورید'],
  [/\bSlowly raise (?:the weight|your body|the bar|the dumbbell|your legs|your arms)?\b/gi, 'به آرامی بالا ببرید'],
  [/\bLower (?:the weight|your body|the bar|the dumbbell|your legs|your arms) (?:down )?until\b/gi, 'پایین بیاورید تا زمانی که'],
  [/\bRaise (?:the weight|your body|the bar|the dumbbell|your legs|your arms) until\b/gi, 'بالا ببرید تا زمانی که'],
  [/\bPush (?:through your heels|up explosively|the weight away)\b/gi, 'با فشار از طریق پاشنه‌ها به بالا برانید'],
  [/\bPull (?:the bar|the handles|the cable|the dumbbell) (?:in )?toward your\b/gi, 'را به سمت بدن خود بکشید'],
  [/\bPress (?:the weight|the dumbbells|the barbell) (?:straight )?overhead\b/gi, 'وزنه را به طور مستقیم به بالای سر پرس کنید'],
  [/\bSqueeze your (?:glutes|chest|biceps|triceps|shoulder blades|core)\b/gi, 'عضلات هدف را به خوبی منقبض کنید'],
  [/\bExtend your arms\b/gi, 'دست‌های خود را صاف کنید'],
  [/\bExtend your legs\b/gi, 'پاهای خود را صاف کنید'],
  [/\bBend your elbows\b/gi, 'آرنج‌های خود را خم کنید'],
  [/\bBend your knees\b/gi, 'زانوهای خود را خم کنید'],
  [/\bHinge at your hips\b/gi, 'از مفصل ران و باسن به جلو خم شوید (حرکت هینج)'],
  [/\bRotate your torso\b/gi, 'بالاتنه خود را بچرخانید'],
  [/\bTwist your torso\b/gi, 'بالاتنه خود را به طرفین بچرخانید'],
  [/\bDrive your knees up\b/gi, 'زانوها را به سمت بالا هدایت کنید'],
  [/\bEngage your abs\b/gi, 'عضلات شکم را سفت و درگیر کنید'],
  [/\bBrace your abdomen\b/gi, 'عضلات شکم را محکم نگه دارید'],

  // Special letters in gym
  [/\bEZ bar\b|\bEZ-bar\b|\bez bar\b|\bez barbell\b/gi, 'هالتر خمیده (EZ)'],
  [/\bEZ\b/g, 'خمیده (EZ)'],
  [/\bD-handle\b|\bhandle D\b|\bD handle\b/gi, 'دستگیره تک‌دست D'],
  [/\bV-bar\b|\bV-handle\b|\bV bar\b/gi, 'میله V'],
  [/\bY-raise\b|\bY raise\b/gi, 'حرکت Y'],
  [/\bY shape\b|\bY-shape\b/gi, 'شکل حرف وای (Y)'],
  [/\bV shape\b|\bV-shape\b/gi, 'شکل حرف هشت (V)'],

  // Body parts & Anatomy
  [/\babs and obliques\b/gi, 'عضلات شکم و پهلو (مورب شکمی)'],
  [/\babs\b|\babdominals\b/gi, 'عضلات شکم'],
  [/\bobliques\b/gi, 'عضلات مورب شکم (پهلو)'],
  [/\bglutes\b|\bgluteus\b/gi, 'عضلات باسن'],
  [/\bhamstrings\b/gi, 'عضلات همسترینگ (پشت پا)'],
  [/\bquadriceps\b|\bquads\b/gi, 'عضلات چهارسر ران'],
  [/\bcalves\b|\bcalf\b/gi, 'ساق پا'],
  [/\bchest\b|\bpectorals\b|\bpecs\b/gi, 'عضلات سینه'],
  [/\bshoulders\b|\bshoulder\b|\bdeltoids\b|\bdelts\b/gi, 'سرشانه'],
  [/\brear delts\b|\brear deltoids\b|\brear shoulder\b/gi, 'بخش پشتی سرشانه (دلتاپشتی)'],
  [/\bfront delts\b|\banterior deltoid\b/gi, 'بخش جلویی سرشانه'],
  [/\blateral delts\b|\bside delts\b/gi, 'بخش میانی سرشانه'],
  [/\bupper back\b/gi, 'بالای پشت و کتف‌ها'],
  [/\blower back\b/gi, 'پایین کمر (فیله کمر)'],
  [/\blats\b|\blatissimus dorsi\b/gi, 'عضلات زیربغل (لت)'],
  [/\bbiceps\b/gi, 'جلو بازو'],
  [/\btriceps\b/gi, 'پشت بازو'],
  [/\bforearms\b|\bforearm\b/gi, 'ساعد'],
  [/\bcore\b/gi, 'عضلات مرکزی بدن (کور)'],
  [/\bspine\b/gi, 'ستون فقرات'],
  [/\bhips\b|\bhip\b/gi, 'لگن و باسن'],
  [/\bhip flexors\b/gi, 'خم‌کننده‌های ران'],
  [/\bthighs\b|\bthigh\b/gi, 'ران‌ها'],
  [/\bknees\b|\bknee\b/gi, 'زانوها'],
  [/\bheels\b|\bheel\b/gi, 'پاشنه پا'],
  [/\btoes\b|\btoe\b/gi, 'پنجه پا'],
  [/\bfeet\b|\bfoot\b/gi, 'پاها'],
  [/\bhands\b|\bhand\b/gi, 'دست‌ها'],
  [/\bwrists\b|\bwrist\b/gi, 'مچ دست'],
  [/\bankles\b|\bankle\b/gi, 'مچ پا'],
  [/\belbows\b|\belbow\b/gi, 'آرنج‌ها'],
  [/\btorso\b/gi, 'بالاتنه'],
  [/\bneck\b/gi, 'گردن'],
  [/\btraps\b|\btrapezius\b/gi, 'کول (تراپزیوس)'],
  [/\bshoulder blades\b/gi, 'استخوان‌های کتف'],
  [/\brotator cuff\b/gi, 'عضلات روتاتور کاف'],
  [/\binner thighs\b|\badductors\b/gi, 'داخل ران (نزدیک‌کننده‌ها)'],
  [/\bouter hips\b|\babductors\b/gi, 'خارج ران و لگن (دورکننده‌ها)'],

  // Equipment & props
  [/\bbarbell\b/gi, 'هالتر'],
  [/\bdumbbells\b|\bdumbbell\b/gi, 'دمبل'],
  [/\bkettlebells\b|\bkettlebell\b/gi, 'کتل‌بل'],
  [/\bcables\b|\bcable\b/gi, 'سیم‌کش'],
  [/\bresistance band\b|\bbands\b|\bband\b/gi, 'کش تمرینی'],
  [/\bsmith machine\b/gi, 'دستگاه اسمیت'],
  [/\bbench\b/gi, 'میز تمرین'],
  [/\bincline bench\b/gi, 'میز بالاسینه (شیب مثبت)'],
  [/\bdecline bench\b/gi, 'میز زیرسینه (شیب منفی)'],
  [/\bstability ball\b|\bexercise ball\b|\bswiss ball\b/gi, 'توپ تعادلی (جیم‌بال)'],
  [/\bbosu ball\b/gi, 'توپ بوسو'],
  [/\bfoam roller\b/gi, 'فوم رولر'],
  [/\bpull-up bar\b|\bchin-up bar\b/gi, 'میله بارفیکس'],
  [/\bweight plate\b|\bplates\b|\bplate\b/gi, 'صفحه وزنه'],
  [/\bmedicine ball\b/gi, 'مدیسن‌بال (توپ سنگین)'],
  [/\bsuspension straps\b|\btrx\b|\bstraps\b/gi, 'بندهای معلق (تی‌آرایکس)'],
  [/\bparallel bars\b|\bdip station\b/gi, 'میله‌های پارالل'],
  [/\bmat\b/gi, 'مت تمرینی'],
  [/\bbox\b|\bstep\b/gi, 'جعبه یا استپ'],

  // Numbers & angles
  [/\b45 degrees\b|\b45-degree\b/gi, '۴۵ درجه'],
  [/\b90 degrees\b|\b90-degree\b/gi, '۹۰ درجه'],
  [/\bdegrees\b/gi, 'درجه'],
  [/\bstraight\b/gi, 'صاف'],
  [/\bparallel to the (?:ground|floor)\b/gi, 'موازی با زمین'],
  [/\bperpendicular to the (?:ground|floor)\b/gi, 'عمود بر سطح زمین'],
  [/\bstarting position\b|\bstart position\b/gi, 'وضعیت شروع'],
  [/\bstarting point\b/gi, 'نقطه شروع'],
  [/\bdesired number of repetitions\b|\bdesired number of reps\b/gi, 'تعداد تکرار مورد نظر'],
  [/\bspecified number of repetitions\b/gi, 'تعداد تکرار مشخص‌شده'],
  [/\bexplosively\b/gi, 'به صورت انفجاری'],
  [/\bslowly and under control\b|\bwith control\b|\bunder control\b/gi, 'به آرامی و با کنترل کامل'],
  [/\bcontrolled manner\b/gi, 'حرکت کنترل‌شده'],
  [/\bexplosive power\b/gi, 'توان انفجاری'],
  [/\bstrength\b/gi, 'قدرت'],
  [/\bstability\b/gi, 'پایداری و تعادل'],
  [/\bbalance\b/gi, 'تعادل'],
  [/\bmobility\b/gi, 'تحرک‌پذیری و انعطاف'],
  [/\bflexibility\b/gi, 'انعطاف‌پذیری'],
  [/\bendurance\b/gi, 'استقامت'],
  [/\bconditioning\b/gi, 'آمادگی جسمانی'],
  [/\bhypertrophy\b/gi, 'عضله‌سازی و افزایش حجم'],
  [/\bposterior chain\b/gi, 'زنجیره عضلانی خلفی'],
  [/\bhorizontal pushing\b/gi, 'پرس افقی'],
  [/\bvertical pulling\b|\bvertical pull\b/gi, 'کشش عمودی'],
  [/\bhorizontal pulling\b|\bhorizontal row\b/gi, 'کشش افقی (زیربغل قایقی)'],
  [/\boverhead pressing\b|\boverhead press\b/gi, 'پرس از بالای سر'],
  [/\bhip hinge\b/gi, 'خمش مفصل ران (هینج)'],
  [/\bisolation exercise\b|\bisolation movement\b/gi, 'حرکت تک‌مفصلی'],
  [/\bcompound exercise\b|\bcompound movement\b/gi, 'حرکت چندمفصلی (ترکیبی)'],
]

const RESIDUAL_WORDS = {
  'a': '',
  'an': '',
  'the': '',
  'it': 'این حرکت',
  'is': 'است',
  'are': 'هستند',
  'that': 'که',
  'which': 'که',
  'and': 'و',
  'or': 'یا',
  'with': 'با',
  'without': 'بدون',
  'for': 'برای',
  'to': 'به',
  'in': 'در',
  'on': 'روی',
  'at': 'در',
  'of': 'از',
  'by': 'با',
  'from': 'از',
  'into': 'به سمت',
  'as': 'هنگامی که',
  'while': 'در حالی که',
  'up': 'بالا',
  'down': 'پایین',
  'back': 'عقب',
  'front': 'جلو',
  'side': 'پهلو',
  'sides': 'طرفین',
  'top': 'بالا',
  'bottom': 'پایین',
  'slowly': 'به آرامی',
  'carefully': 'با دقت',
  'gently': 'به نرمی',
  'tight': 'محکم و منقبض',
  'straight': 'صاف',
  'flat': 'صاف',
  'bent': 'خمیده',
  'extended': 'کشیده و باز',
  'neutral': 'خنثی',
  'steady': 'پایدار',
  'controlled': 'کنترل‌شده',
  'smooth': 'روان',
  'explosive': 'انفجاری',
  'reps': 'تکرارها',
  'repetitions': 'تکرارها',
  'seconds': 'ثانیه',
  'minutes': 'دقیقه',
  'weight': 'وزنه',
  'weights': 'وزنه‌ها',
  'floor': 'زمین',
  'ground': 'زمین',
  'body': 'بدن',
  'motion': 'حرکت',
  'movement': 'حرکت',
  'position': 'وضعیت',
  'pause': 'مکث',
  'hold': 'نگه دارید',
  'squeeze': 'منقبض کنید',
  'engage': 'درگیر کنید',
  'brace': 'منقبض نگه دارید',
  'keep': 'نگه دارید',
  'maintain': 'حفظ کنید',
  'avoid': 'خودداری کنید',
  'switch': 'عوض کنید',
  'alternate': 'جابجا کنید',
  'repeat': 'تکرار کنید',
  'lower': 'پایین بیاورید',
  'raise': 'بالا ببرید',
  'lift': 'بلند کنید',
  'press': 'پرس کنید',
  'pull': 'بکشید',
  'push': 'فشار دهید',
  'extend': 'صاف کنید',
  'bend': 'خم کنید',
  'flex': 'خم کنید',
  'twist': 'بچرخانید',
  'rotate': 'بچرخانید',
  'hinge': 'خم شوید',
  'reach': 'دست را بکشید',
  'step': 'قدم بردارید',
  'jump': 'بپرید',
  'land': 'فرود آیید',
  'breathe': 'نفس بکشید',
  'inhale': 'دم بگیرید',
  'exhale': 'بازدم کنید',
  'you': 'شما',
  'your': '',
  'one': 'یک',
  'two': 'دو',
  'both': 'هر دو',
  'each': 'هر',
  'single': 'تک',
  'standing': 'ایستاده',
  'seated': 'نشسته',
  'lying': 'درازکشیده',
  'kneeling': 'دو زانو',
  'decline': 'شیب منفی (زیرسینه)',
  'incline': 'شیب مثبت (بالاسینه)',
  'overhead': 'از بالای سر',
  'straight-leg': 'با پای صاف',
  'stiff-leg': 'پاصاف',
  'sumo': 'سومو',
  'wide': 'باز',
  'narrow': 'جمع',
  'close': 'نزدیک و جمع',
  'reverse': 'برعکس',
  'targets': 'هدف قرار می‌دهد',
  'trains': 'تمرین می‌دهد و تقویت می‌کند',
  'builds': 'افزایش می‌دهد',
  'strengthens': 'تقویت می‌کند',
  'works': 'درگیر می‌کند',
  'isolates': 'متمرکز است بر تقویت',
  'stretches': 'باعث کشش می‌شود در',
  'loosens': 'انعطاف ایجاد می‌کند در',
  'releases': 'باعث رهاسازی تنش می‌شود در',
  'challenges': 'به چالش می‌کشد',
  'improves': 'بهبود می‌بخشد',
  'opens': 'باعث باز شدن و کشش می‌شود در',
  'd': 'دی',
  'v': 'وی',
  'y': 'وای',
  'ez': 'خمیده',
}

function cleanTokens(str) {
  return str.replace(/[a-zA-Z]+/g, match => {
    const lower = match.toLowerCase()
    return RESIDUAL_WORDS[lower] !== undefined ? RESIDUAL_WORDS[lower] : ''
  })
}

function translateEnInstruction(step) {
  const trimmed = step.trim()
  if (EXACT_SENTENCES[trimmed]) {
    return EXACT_SENTENCES[trimmed]
  }

  let res = trimmed
  for (const [pat, rep] of PHRASE_RULES) {
    res = res.replace(pat, rep)
  }

  res = cleanTokens(res)
  res = toPersianDigits(res)
  return res.replace(/\s+/g, ' ').replace(/\s+([،.؛:])/g, '$1').trim()
}

const DESC_EXACT = {
  'A twisting bicycle crunch with the torso leaning back at 45 degrees. It strongly targets the abs and obliques.':
    'کرانچ دوچرخه چرخشی با بالاتنه متمایل به عقب در زاویه ۴۵ درجه. این حرکت عضلات راست شکم و مورب شکمی (پهلو) را به شدت هدف قرار می‌دهد.',
}

function translateDescription(desc) {
  if (!desc) return ''
  const trimmed = desc.trim()
  if (DESC_EXACT[trimmed]) return DESC_EXACT[trimmed]

  let res = trimmed
  for (const [pat, rep] of PHRASE_RULES) {
    res = res.replace(pat, rep)
  }

  res = res
    .replace(/\bIt strongly targets the\b/gi, 'این حرکت به شدت هدف قرار می‌دهد')
    .replace(/\bIt targets the\b/gi, 'این حرکت هدف قرار می‌دهد')
    .replace(/\bIt trains the\b/gi, 'این حرکت تمرین می‌دهد و تقویت می‌کند')
    .replace(/\bIt builds\b/gi, 'این حرکت باعث افزایش و تقویت')
    .replace(/\bIt strengthens the\b/gi, 'این حرکت تقویت می‌کند')
    .replace(/\bIt works the\b/gi, 'این حرکت درگیر می‌کند')
    .replace(/\bIt isolates the\b/gi, 'این حرکت متمرکز است بر تقویت')
    .replace(/\bIt stretches the\b/gi, 'این حرکت باعث کشش')
    .replace(/\bIt loosens the\b/gi, 'این حرکت باعث انعطاف و رفع گرفتگی')
    .replace(/\bIt releases the\b/gi, 'این حرکت باعث رهاسازی و رفع تنش')
    .replace(/\bIt challenges the\b/gi, 'این حرکت به چالش می‌کشد')
    .replace(/\bIt improves\b/gi, 'این حرکت بهبود می‌بخشد')
    .replace(/\bIt opens the\b/gi, 'این حرکت باعث باز شدن و کشش')
    .replace(/\bA classic\b/gi, 'یک حرکت کلاسیک')
    .replace(/\bA variation of\b/gi, 'یک نوع متفاوت از')
    .replace(/\bperformed while\b/gi, 'انجام‌شده در حالت')
    .replace(/\bperformed on\b/gi, 'انجام‌شده روی')
    .replace(/\bperformed with\b/gi, 'انجام‌شده با')
    .replace(/\bdone with\b/gi, 'انجام‌شده با')
    .replace(/\bdone on\b/gi, 'انجام‌شده روی')

  res = cleanTokens(res)
  res = toPersianDigits(res)
  return res.replace(/\s+/g, ' ').replace(/\s+([،.؛:])/g, '$1').trim()
}

// -------------------------------------------------------------
// MAIN TRANSLATOR EXECUTION
// -------------------------------------------------------------
console.log('Translating descriptions and instructions for all', exercises.length, 'exercises...')

const currentFaPath = path.join(CAT, 'i18n/fa.json')
let currentFa = {}
if (fs.existsSync(currentFaPath)) {
  try { currentFa = JSON.parse(fs.readFileSync(currentFaPath, 'utf8')) } catch { currentFa = {} }
}

let descCount = 0
let stepCount = 0

for (const e of exercises) {
  if (!currentFa[e.id]) currentFa[e.id] = {}

  if (e.description) {
    currentFa[e.id].description = translateDescription(e.description)
    descCount++
  }

  if (e.instructions && e.instructions.length) {
    currentFa[e.id].instructions = e.instructions.map(translateEnInstruction)
    stepCount += currentFa[e.id].instructions.length
  }
}

fs.writeFileSync(currentFaPath, JSON.stringify(currentFa, null, 2), 'utf8')
console.log(`Saved translations to catalogue/i18n/fa.json!`)
console.log(`Processed ${descCount} descriptions and ${stepCount} steps.`)
