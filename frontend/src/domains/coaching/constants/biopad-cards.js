export const STORAGE_KEY = 'biopad_card_widgets_prefs_v3'

export const AVAILABLE_METRIC_CARDS = [
  { id: 'sleep', labelFa: 'خواب و ریتم زیستی', descFa: 'مدت‌زمان خواب شبانه، فازهای خواب و امتیاز کیفیت', icon: 'moon', tone: 'blue' },
  { id: 'water', labelFa: 'آب و هیدراسیون', descFa: 'پایش مصرف روزانه بر حسب لیتر، لیوان و تحقق هدف', icon: 'drop', tone: 'cyan' },
  { id: 'recovery', labelFa: 'باتری ریکاوری و HRV', descFa: 'شاخص آمادگی خودمختار سیستم عصبی و تعادل پاراسمپاتیک', icon: 'heart', tone: 'purple' },
  { id: 'bodyComp', labelFa: 'ترکیب بدنی و BMI', descFa: 'وزن، قد، درصد بافت چربی و شاخص توده بدنی', icon: 'scale', tone: 'mint' },
  { id: 'heartRate', labelFa: 'ضربان قلب و استرین', descFa: 'ضربان استراحت (RHR)، فشار قلبی و محدوده مجاز', icon: 'heart', tone: 'pink' },
  { id: 'steps', labelFa: 'گام‌ها و فعالیت روزانه', descFa: 'تحرک روزمره، مسافت طی‌شده و کالری فعال سوزانده‌شده', icon: 'bolt', tone: 'amber' },
  { id: 'caffeine', labelFa: 'پنجره کافئین و خواب', descFa: 'میزان حساسیت به کافئین و ساعت قطع مصرف قبل خواب', icon: 'coffee', tone: 'orange' },
  { id: 'supplements', labelFa: 'خوداظهاری مکمل‌ها', descFa: 'مکمل‌های ثبت‌شده در پروفایل شاگرد و ثبت لاگ مصرف', icon: 'sparkles', tone: 'purple' },
]

export const DEFAULT_ACTIVE_CARDS = ['sleep', 'water', 'recovery', 'bodyComp', 'heartRate', 'supplements']

export const SUPPLEMENT_TONES = {
  flame: { tone: 'amber', border: 'border-amber-500/25', bg: 'bg-amber-500/10' },
  bolt: { tone: 'blue', border: 'border-blue-500/25', bg: 'bg-blue-500/10' },
  sun: { tone: 'amber', border: 'border-yellow-500/25', bg: 'bg-yellow-500/10' },
  moon: { tone: 'purple', border: 'border-purple-500/25', bg: 'bg-purple-500/10' },
  drop: { tone: 'cyan', border: 'border-cyan-500/25', bg: 'bg-cyan-500/10' },
  sparkles: { tone: 'mint', border: 'border-emerald-500/25', bg: 'bg-emerald-500/10' },
  heart: { tone: 'pink', border: 'border-rose-500/25', bg: 'bg-rose-500/10' },
}
