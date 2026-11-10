// Static label and tone tables for the admin console. No imports: data/ is a leaf.

export const BODYPART_LABELS = {
  chest: 'سینه',
  back: 'پشت و زیربغل',
  'upper legs': 'چهارسر و ران',
  'lower legs': 'ساق پا',
  'upper arms': 'بازو (جلوبازو و پشت‌بازو)',
  'lower arms': 'ساعد',
  shoulders: 'سرشانه و دلتوئید',
  waist: 'شکم و میان‌تنه',
  neck: 'گردن',
  cardio: 'هوازی و سیستم قلبی',
  'full body': 'کل بدن',
}

export const CATEGORY_LABELS = {
  strength: 'قدرتی / هایپرتروفی',
  calisthenics: 'کالیستنیکس / وزن بدن',
  olympic: 'وزنه‌برداری المپیک',
  plyometrics: 'پلیومتریک / انفجاری',
  isometric: 'ایزومتریک / ایستا',
  cardio: 'کاردیو و هوازی',
  stretching: 'کشش عضلانی',
  mobility: 'موبیلیتی و تحرک‌پذیری',
  yoga: 'یوگا',
  pilates: 'پیلاتس',
  combat: 'رزمی / فانکشنال',
  rehab: 'اصلاحی و توانبخشی',
}

export const DIFFICULTY_MAP = {
  beginner: { label: 'مبتدی', color: '#10b981', bg: 'rgba(16, 185, 129, 0.12)', border: 'rgba(16, 185, 129, 0.3)' },
  intermediate: { label: 'متوسط', color: '#0284c7', bg: 'rgba(2, 132, 199, 0.12)', border: 'rgba(2, 132, 199, 0.3)' },
  advanced: { label: 'پیشرفته', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.12)', border: 'rgba(245, 158, 11, 0.3)' },
}

export const SECTION_DEFINITIONS = [
  { id: 'overview', label: 'نمای کلی و آمار', icon: 'activity', desc: 'داشبورد خلاصه فعالیت‌ها و شاخص‌های کلیدی' },
  { id: 'analytics', label: 'گزارشات و تحلیل', icon: 'chart', desc: 'نمودارهای رشد، نرخ بازگشت و آنالیز تمرینات' },
  { id: 'users', label: 'مدیریت کاربران', icon: 'users', desc: 'لیست اعضا، مسدودسازی و پروفایل ورزشکاران' },
  { id: 'coaches', label: 'مدیریت مربیان', icon: 'dumbbell', desc: 'تایید صلاحیت، کارمزد و مربیان همکار' },
  { id: 'gyms', label: 'باشگاه‌داران', icon: 'tag', desc: 'ثبت و مدیریت سالن‌ها و مجموعه‌های ورزشی' },
  { id: 'exercises', label: 'بانک و کاتالوگ حرکات', icon: 'barbell', desc: 'افزودن، ویرایش و دسته‌بندی حرکات و گیف‌ها' },
  { id: 'routines', label: 'پک‌های برنامه تمرینی', icon: 'clipboard', desc: 'طراحی پک‌های رسمی، انتشار عمومی یا نگه‌داشتن به‌صورت خصوصی' },
  { id: 'bundles', label: 'پکیج‌های جامع ۳۶۰ درجه', icon: 'layers', desc: 'ترکیب پک تمرینی، رژیم و مکمل در یک پکیج عمومی یا خصوصی' },
  { id: 'program_bank', label: 'بانک رژیم و مکمل ادمین', icon: 'apple', desc: 'طراحی، انتشار و لغو انتشار رژیم‌ها و استک‌های عمومی مربیان' },
  { id: 'thirty_day_challenges', label: 'مدیریت چالش‌های ۳۰ روزه', icon: 'trophy', desc: 'ساخت چالش، بررسی درخواست مربیان و پنهان‌سازی از اپ' },
  { id: 'articles', label: 'مقالات و وبلاگ عمومی', icon: 'note', desc: 'انتشار مقالات علمی، راهنماها و پادکست‌های صوتی' },
  { id: 'announcements', label: 'اعلانات و وب‌پوش', icon: 'bell', desc: 'ارسال اعلان‌های سراسری و نوتیفیکیشن وب‌پوش' },
  { id: 'remarketing', label: 'هوشمندسازی و ریمارکتینگ', icon: 'sparkles', desc: 'قوانین بازگشت کاربران و پیام‌های هوشمند روزانه' },
  { id: 'coupons', label: 'کدهای تخفیف و جشنواره', icon: 'tag', desc: 'ساخت و رهگیری بن‌ها و کمپین‌های تخفیف' },
  { id: 'subscriptions', label: 'اشتراک‌ها و مالی', icon: 'star', desc: 'تنظیم پلن‌های اشتراک، کدهای هدیه و مالی' },
  { id: 'auth_methods', label: 'روش‌های ورود و احراز', icon: 'lock', desc: 'پیکربندی ورود بدون رمز، پس‌کی و پسورد' },
  { id: 'invites', label: 'کدهای دعوت و ثبت‌نام', icon: 'key', desc: 'صدور و مدیریت کدهای انحصاری ورود به سیستم' },
  { id: 'coach', label: 'مربی و هوش مصنوعی', icon: 'sparkles', desc: 'تنظیم کلیدهای API و مدل‌های زبانی هوش مصنوعی' },
  { id: 'backup', label: 'پشتیبان‌گیری و دیسک', icon: 'database', desc: 'خروجی کامل دیتابیس و پاکسازی رسانه‌ها' },
  { id: 'audit', label: 'لاگ‌های امنیتی و ممیزی', icon: 'shield', desc: 'ردیابی تمام فعالیت‌ها و ورودهای مدیران' },
  { id: 'system', label: 'سلامت و تنظیمات سرور', icon: 'wrench', desc: 'وضعیت سخت‌افزار، حافظه و فیچرفلگ‌ها' },
]

export const TONES = {
  blue: 'bg-blue-500/12 text-blue-600 dark:text-blue-300',
  amber: 'bg-amber-500/12 text-amber-600 dark:text-amber-300',
  emerald: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-300',
  sky: 'bg-sky-500/12 text-sky-600 dark:text-sky-300',
  fuchsia: 'bg-fuchsia-500/12 text-fuchsia-600 dark:text-fuchsia-300',
}

export const PREDEFINED_AMENITIES_CATALOG = [
  { id: 'gate', name: 'گیت هوشمند بیوپاد', icon: 'shieldCheck', category: 'smart' },
  { id: 'pool', name: 'استخر اختصاصی', icon: 'swim', category: 'wellness' },
  { id: 'sauna', name: 'سونا و جکوزی', icon: 'flame', category: 'wellness' },
  { id: 'recovery', name: 'اتاق ماساژ و ریکاوری', icon: 'heart', category: 'wellness' },
  { id: 'weights', name: 'سالن وزنه آزاد و کراس‌فیت', icon: 'barbell', category: 'strength' },
  { id: 'pilates', name: 'استودیو پیلاتس و یوگا', icon: 'stretch', category: 'classes' },
  { id: 'group', name: 'کلاس‌های گروهی و تی‌آر‌ایکس', icon: 'figureRun', category: 'classes' },
  { id: 'spin', name: 'سالن اسپینینگ و دوچرخه', icon: 'bike', category: 'cardio' },
  { id: 'cafe', name: 'کافه سلامت و بار پروتئین', icon: 'coffee', category: 'facility' },
  { id: 'parking', name: 'پارکینگ اختصاصی', icon: 'tag', category: 'facility' },
  { id: 'lockers', name: 'کمد و رختکن الکترونیکی هوشمند', icon: 'lock', category: 'smart' },
  { id: 'wifi', name: 'اینترنت پرسرعت سالن', icon: 'globe', category: 'facility' },
]

export const CONTRACT_SERVICES_CATALOG = [
  { id: 'smart_gate', title: 'گیت‌های ورود هوشمند بیوپاد', desc: 'شناسایی آنی با کارت دیجیتال و NFC', icon: 'shieldCheck' },
  { id: 'ai_workouts', title: 'مربی هوش مصنوعی و طراحی برنامه', desc: 'دسترسی مربیان و اعضا به موتور تولید برنامه', icon: 'sparkles' },
  { id: 'coach_portal', title: 'پنل اختصاصی مربیان مستقر', desc: 'مانیتور شاگردان و ثبت سیستماتیک پیشرفت', icon: 'personCircle' },
  { id: 'telemetry', title: 'داشبورد مانیتورینگ تراکم و هیت‌مپ', desc: 'پایش لحظه‌ای تردد و کنترل ظرفیت', icon: 'chartLine' },
  { id: 'vip_booking', title: 'رزرو آنلاین جلسات و پکیج VIP', desc: 'مدیریت درآمد و تسویه مستقیم', icon: 'creditCard' },
  { id: 'retention_crm', title: 'سیستم وفاداری و تمدید خودکار', desc: 'پیامک خودکار و یادآوری اتمام دوره', icon: 'award' },
]
