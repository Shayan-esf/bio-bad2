import { FITNESS_GOALS, FOCUS_MUSCLE_OPTIONS } from '@shared/lib/profile/profile-model.js'

export { FOCUS_MUSCLE_OPTIONS }

export const PACE_OPTIONS = [
  { value: 250, title: '۲۵۰ گرم در هفته', subtitle: 'پیوسته و آسان، کمترین فشار' },
  { value: 500, title: '۵۰۰ گرم در هفته', subtitle: 'استاندارد طلایی فیتنس و حفظ عضله' },
  { value: 750, title: '۷۵۰ گرم در هفته', subtitle: 'سریع و هدفمند، نیازمند اراده' },
  { value: 1000, title: '۱ کیلوگرم در هفته', subtitle: 'فشرده و پرچالش، نیازمند کنترل دقیق' },
]

export const PREVIOUS_JOURNEY_OPTIONS = [
  { id: 'reached_lost', titleFa: 'رسیدم و بیشتر می‌خوام', subtitleFa: 'قبلاً به نتیجه رسیدم و حالا می‌خوام ارتقاش بدم', icon: 'trophy' },
  { id: 'first_time', titleFa: 'اولین بارمه', subtitleFa: 'شروع تازه از نقطه صفر با هدایت گام‌به‌گام', icon: 'sparkles' },
  { id: 'reached_relapsed', titleFa: 'رسیدم ولی برگشتم', subtitleFa: 'تجربه داشتم اما بعد از وقفه وزنم برگشته', icon: 'refresh' },
  { id: 'consistent', titleFa: 'مداوم در حال تمرینم', subtitleFa: 'به‌طور پیوسته تمرین می‌کنم و برنامه جدید می‌خوام', icon: 'figureRun' },
]

export const INTENSITY_OPTIONS = [
  { id: 'light', titleFa: 'آرام و ملایم', subtitleFa: 'تمرین سبک، بدون فشار زیاد و استرس', icon: 'sun' },
  { id: 'moderate', titleFa: 'متناسب و پایدار', subtitleFa: 'تعادل عالی بین انرژی و ریکاوری', icon: 'heart' },
  { id: 'challenging', titleFa: 'یه کم چالشی', subtitleFa: 'عرق‌ریزی دلچسب و خروج از ناحیه امن', icon: 'bolt' },
  { id: 'extreme', titleFa: 'نهایت توان و سنگین', subtitleFa: 'تمرین پرفشار تا آخرین تکرار ممکن', icon: 'flame' },
]

export const FITNESS_LEVEL_OPTIONS = [
  { id: 'beginner', titleFa: 'تازه‌کار و مبتدی', subtitleFa: 'کمتر از ۶ ماه سابقه تمرین جدی', icon: 'seedling' },
  { id: 'intermediate', titleFa: 'متوسط', subtitleFa: 'بین ۶ ماه تا ۲ سال سابقه منظم', icon: 'dumbbell' },
  { id: 'advanced', titleFa: 'پیشرفته', subtitleFa: 'بیش از ۲ سال سابقه با تسلط بر حرکات', icon: 'bolt' },
  { id: 'pro', titleFa: 'حرفه‌ای و قهرمانی', subtitleFa: 'سابقه تمرین سنگین و مسابقه‌ای', icon: 'trophy' },
]

export const ALLERGY_CHIPS = [
  { id: 'nuts', label: 'آجیل و مغزها' },
  { id: 'dairy', label: 'لبنیات و لاکتوز' },
  { id: 'gluten', label: 'گلوتن / گندم' },
  { id: 'egg', label: 'تخم‌مرغ' },
  { id: 'eggs', label: 'تخم‌مرغ' },
  { id: 'soy', label: 'سویا' },
  { id: 'seafood', label: 'غذاهای دریایی' },
  { id: 'none', label: 'هیچ حساسیتی ندارم' },
]

export const DAILY_MEAL_OPTIONS = [
  { id: '1-2', label: '۱ تا ۲ وعده' },
  { id: '3', label: '۳ وعده' },
  { id: '4-5', label: '۴ تا ۵ وعده' },
  { id: 'irregular', label: 'نامنظمه' },
]

export const ALL_GOAL_OPTIONS = [
  { id: 'regular_eating', labelFa: 'غذا خوردن منظم‌تر', desc: 'نظم در ساعات وعده‌ها و تنظیم ریتم متابولیک بدن', icon: 'utensils' },
  { id: 'lose_weight', labelFa: 'کاهش وزن سالم', desc: 'کاهش تدریجی و ایمن درصد چربی و سبک‌تر شدن بدن', icon: 'flame' },
  { id: 'energy_boost', labelFa: 'بهبود انرژی', desc: 'ارتقای نشاط روزانه و جلوگیری از افت انرژی و خستگی', icon: 'bolt' },
  { id: 'maintain', labelFa: 'حفظ وزن', desc: 'تثبیت وزن فعلی، پایداری عادات و تعادل کالری', icon: 'heart' },
  { id: 'hypertrophy', labelFa: 'افزایش حجم عضلانی', desc: 'افزایش توده خالص عضلانی با تمرکز بر حجم و شدت بهینه', icon: 'figureStrength' },
  { id: 'emotional_eating', labelFa: 'مدیریت غذا خوردن هیجانی', desc: 'کنترل خوردن ناشی از استرس، اضطراب یا تغییرات خلقی', icon: 'smile' },
  { id: 'reduce_binge_eating', labelFa: 'کاهش میل به پرخوری', desc: 'مهار هوس‌های غذایی شدید، ریزه‌خواری و پرخوری عصبی', icon: 'cookie' },
  { id: 'other', labelFa: 'سایر', desc: 'سایر اهداف اختصاصی و شخصی‌سازی شده در مسیر سلامت', icon: 'sparkles' },
  { id: 'gain_weight', labelFa: 'اضافه کردن وزن', desc: 'افزایش وزن و حجم عضلانی', icon: 'figureStrength' },
  ...FITNESS_GOALS,
]

export const DISLIKED_FOOD_CHIPS = [
  { id: 'fish', label: 'ماهی و میگو' },
  { id: 'eggplant', label: 'بادمجان' },
  { id: 'celery', label: 'کرفس' },
  { id: 'mushrooms', label: 'قارچ' },
  { id: 'broccoli', label: 'بروکلی' },
  { id: 'liver', label: 'جگر' },
  { id: 'onion', label: 'پیاز خام' },
]

export const COOKING_PREF_OPTIONS = [
  { id: 'quick', titleFa: 'آشپزی سریع و فوری', subtitleFa: 'وعده‌های زیر ۱۵ دقیقه با حداقل ظروف' },
  { id: 'moderate', titleFa: 'معمولی و روزمره', subtitleFa: 'آشپزی خانگی متداول' },
  { id: 'chef', titleFa: 'علاقه‌مند به آشپزی', subtitleFa: 'آماده کردن غذاهای خوش‌طعم و متنوع' },
  { id: 'prep', titleFa: 'میل پرپ هفتگی', subtitleFa: 'پخت یکباره غذا برای چند روز' },
]

export const MEAL_VARIETY_OPTIONS = [
  { id: 'high', titleFa: 'تنوع بالا هر روز', subtitleFa: 'تغییر طعم و مواد اولیه در طول هفته' },
  { id: 'balanced', titleFa: 'تنوع متعادل', subtitleFa: 'ترکیبی از غذاهای ثابت و جدید' },
  { id: 'fixed', titleFa: 'ساده و ثابت', subtitleFa: 'غذای مشابه و تکراری برای راحتی کار' },
]
