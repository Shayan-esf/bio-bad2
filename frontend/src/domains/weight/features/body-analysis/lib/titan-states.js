// The BioTitan character state machine — pure data plus a deterministic resolver.
// Kept out of the component so the mascot file stays presentation-only and the
// thresholds can be unit-tested without React.

export const MASCOT_STATES = {
  underweight: {
    id: 'underweight',
    labelFa: 'سبک و کم‌انرژی', labelEn: 'Light & low reserve',
    subLabelFa: 'ذخیره انرژی پایین', subLabelEn: 'Low energy reserve',
    accent: '#0ea5e9', tone: 'cyan', icon: 'battery',
    femaleSpeech: 'بدنمون سبک و ظریفه و ذخیره انرژیمون پایینه. با وعده‌های مقوی، پروتئین کافی و تمرین مقاومتی ملایم، کم‌کم عضله و انرژی می‌سازیم.',
    maleSpeech: 'رفیق، شاسی بدن سبکه و باتری انرژی پایینه. با کالری مازاد سالم، پروتئین کافی و تمرین مقاومتی منظم، پایه عضلانی می‌سازیم.',
    speechEn: 'Your frame is light and energy reserves are low. Steady, nutrient-dense meals and gentle resistance training will build a stronger base.',
    nudgeFa: 'یک وعده پروتئین‌دار به روزت اضافه کن و تمرین مقاومتی را با وزنه سبک شروع کن.',
    nudgeEn: 'Add one protein-rich meal and start light resistance training.',
    reactionsFa: ['انرژی می‌سازیم!', 'قدم‌های کوچک، پایه قوی.', 'با هم شروع می‌کنیم.'],
    reactionsEn: ['Building energy!', 'Small steps, strong base.', 'Let’s start together.'],
  },
  lean_fit: {
    id: 'lean_fit',
    labelFa: 'کات و چابک', labelEn: 'Lean & agile',
    subLabelFa: 'تفکیک عضلانی بالا', subLabelEn: 'High definition',
    accent: '#10b981', tone: 'mint', icon: 'bolt',
    femaleSpeech: 'تفکیک بدنی عالیه و چربی در محدوده چابک قرار داره. سوخت تمرین، آب کافی و ریکاوری رو حفظ کن تا این فرم پایدار بمونه.',
    maleSpeech: 'کات عضلانی تمیزه رفیق! درصد چربی پایینه و بدن چابکه. سوخت تمرینی و خواب کافی رو جدی بگیر تا افت انرژی نکنی.',
    speechEn: 'Great definition and agile body-fat range. Keep training fuel, hydration and recovery consistent to hold this form.',
    nudgeFa: 'قبل و بعد تمرین کربوهیدرات و پروتئین کافی بخور؛ مراقب کمبود انرژی باش.',
    nudgeEn: 'Fuel before and after training; watch for low energy availability.',
    reactionsFa: ['چابک و آماده!', 'این فرم رو حفظ کن.', 'انرژی بالا!'],
    reactionsEn: ['Agile and ready!', 'Hold this form.', 'High energy!'],
  },
  athletic: {
    id: 'athletic',
    labelFa: 'فیت و متوازن', labelEn: 'Fit & balanced',
    subLabelFa: 'تعادل متابولیک خوب', subLabelEn: 'Balanced metabolism',
    accent: '#155dfc', tone: 'blue', icon: 'shield',
    femaleSpeech: 'وضعیت بدن متعادله و انرژی و ترکیب بدنی هماهنگن. همین روند تمرین، تغذیه و خواب باکیفیت رو ادامه بده.',
    maleSpeech: 'ایول رفیق! بدن در تعادل خوبیه. استمرار در تمرین و ریکاوری، این فرم رو پایدار نگه می‌داره.',
    speechEn: 'Your body is in a good balance. Consistent training, nutrition and sleep will keep it there.',
    nudgeFa: 'برای پایداری، هفته‌ای چند جلسه تمرین متنوع و خواب منظم داشته باش.',
    nudgeEn: 'Keep varied training sessions and regular sleep each week.',
    reactionsFa: ['تعادل عالیه!', 'ادامه بده!', 'آماده رکورد تازه!'],
    reactionsEn: ['Great balance!', 'Keep going!', 'Ready for a new PR!'],
  },
  bulking: {
    id: 'bulking',
    labelFa: 'عضلانی و قدرتی', labelEn: 'Muscular & strong',
    subLabelFa: 'تراکم عضلانی بالا', subLabelEn: 'High muscle density',
    accent: '#8b5cf6', tone: 'purple', icon: 'dumbbell',
    femaleSpeech: 'بالاتنه قوی و تراکم عضلانی بالاست. در کنار تمرین قدرتی، موبیلیتی و کشش رو فراموش نکن تا دامنه حرکتی حفظ شه.',
    maleSpeech: 'تراکم عضلانی بالا و شاسی قدرتمنده! کنار وزنه‌ها، موبیلیتی و ریکاوری رو جدی بگیر تا بدن خشک و آماده بمونه.',
    speechEn: 'Strong upper body and high muscle density. Pair lifting with mobility and recovery to stay supple.',
    nudgeFa: 'بعد از تمرین سنگین، ۵ تا ۱۰ دقیقه کشش و موبیلیتی اضافه کن.',
    nudgeEn: 'Add 5–10 minutes of mobility after heavy sessions.',
    reactionsFa: ['قدرت بالا!', 'شاسی محکم!', 'آماده وزنه سنگین!'],
    reactionsEn: ['Strong!', 'Solid frame!', 'Ready to lift!'],
  },
  soft_bulk: {
    id: 'soft_bulk',
    labelFa: 'درشت و توپر', labelEn: 'Solid & soft',
    subLabelFa: 'پایه عضلانی با لایه چربی', subLabelEn: 'Muscle base with soft layer',
    accent: '#f59e0b', tone: 'amber', icon: 'drop',
    femaleSpeech: 'پایه بدنی محکمی داری و کمی لایه چربی روی آن نشسته. با تنظیم وعده‌ها و تمرین منظم، می‌تونی فرم رو تمیزتر کنی.',
    maleSpeech: 'پایه عضلانی خوبی داری و یک لایه چربی مازاد روی آن هست. کسری کالری ملایم و حفظ وزنه‌ها، کات خوبی می‌سازه.',
    speechEn: 'You have a solid base with a modest fat layer. Gentle calorie control while keeping lifts will sharpen the form.',
    nudgeFa: 'قند و نوشیدنی شیرین را کم کن؛ پروتئین و تمرین مقاومتی را حفظ کن.',
    nudgeEn: 'Cut sugary drinks; keep protein and resistance training.',
    reactionsFa: ['پایه‌ات قویه!', 'تمیزتر می‌شیم.', 'قدم بعدی کوچیکه.'],
    reactionsEn: ['Solid base!', 'Let’s refine.', 'Next step is small.'],
  },
  overweight: {
    id: 'overweight',
    labelFa: 'نیازمند تحرک', labelEn: 'Needs more movement',
    subLabelFa: 'ذخیره انرژی مازاد', subLabelEn: 'Extra energy reserve',
    accent: '#f97316', tone: 'peach', icon: 'walk',
    femaleSpeech: 'بدن کمی ذخیره انرژی اضافه داره. لازم نیست سخت بگذره؛ پیاده‌روی روزانه و وعده‌های ساده‌تر، سبک‌تر شدن رو شروع می‌کنه.',
    maleSpeech: 'رفیق، موتور بدن کمی بار اضافه داره. با چند تغییر ساده در غذا و تحرک روزانه، مسیر سبک‌تر شدن شروع می‌شه.',
    speechEn: 'There is some extra energy reserve. Daily walks and simpler meals are enough to start feeling lighter.',
    nudgeFa: 'از روزی ۲۰ تا ۳۰ دقیقه پیاده‌روی تند شروع کن و نوشیدنی شیرین را حذف کن.',
    nudgeEn: 'Start with 20–30 minutes of brisk walking and drop sugary drinks.',
    reactionsFa: ['قدم‌به‌قدم!', 'سبک‌تر می‌شیم.', 'حرکت کوچک، اثر بزرگ.'],
    reactionsEn: ['Step by step!', 'Getting lighter.', 'Small move, big effect.'],
  },
  obese: {
    id: 'obese',
    labelFa: 'مراقبت فعال', labelEn: 'Active care',
    subLabelFa: 'قدم‌های کوچک و پیوسته', subLabelEn: 'Small, steady steps',
    accent: '#155dfc', tone: 'blue', icon: 'heart',
    femaleSpeech: 'بهتره با مراقبت و قدم‌های کوچک شروع کنیم. فعالیت کم‌برخورد، آب کافی و وعده‌های متعادل، بدون فشار ناگهانی، بدن رو همراهی می‌کنه.',
    maleSpeech: 'رفیق، بیا با مراقبت و قدم‌های کوچک شروع کنیم. پیاده‌روی روی سطح صاف، شنا یا دوچرخه ثابت و تغذیه ملایم، مسیر امن‌تریه.',
    speechEn: 'Let’s start with care and small steps. Low-impact activity, hydration and balanced meals move you forward safely.',
    nudgeFa: 'فعالیت کم‌برخورد مثل شنا یا پیاده‌روی صاف را انتخاب کن؛ در صورت درد یا بیماری با پزشک مشورت کن.',
    nudgeEn: 'Choose low-impact activity; consult a clinician if you have pain or conditions.',
    reactionsFa: ['من کنارتم.', 'آروم و پیوسته.', 'هر قدم حساب می‌شه.'],
    reactionsEn: ['I’m with you.', 'Calm and steady.', 'Every step counts.'],
  },
}

export const TITAN_STATES = MASCOT_STATES

export function resolveTitanState(bmi = 22, bfp = 18, isMale = true) {
  const b = Number.isFinite(Number(bmi)) ? Number(bmi) : 22
  const f = Number.isFinite(Number(bfp)) ? Number(bfp) : 18
  if (b < 18.5) return 'underweight'
  const isLean = isMale ? f <= 16 : f <= 23
  if (b >= 30) return isLean ? 'bulking' : 'obese'
  if (b >= 25) {
    if (isLean) return 'bulking'
    const isModerateFat = isMale ? f <= 22 : f <= 28
    if (isModerateFat && b < 28.5) return 'soft_bulk'
    return 'overweight'
  }
  const isCut = isMale ? f < 12 : f < 19
  if (isCut) return 'lean_fit'
  const isHighFat = isMale ? f >= 22 : f >= 30
  if (isHighFat) return 'overweight'
  return 'athletic'
}

export const resolveMascotState = resolveTitanState

export const ALL_MASCOT_STATES = ['underweight', 'lean_fit', 'athletic', 'bulking', 'soft_bulk', 'overweight', 'obese']
