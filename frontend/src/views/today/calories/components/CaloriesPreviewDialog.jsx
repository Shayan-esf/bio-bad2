import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'

export default function CaloriesPreviewDialog({ isOpen, onClose }) {
  // Hide TabBar when bottom sheet opens, restore on close
  useEffect(() => {
    if (!isOpen) return
    document.body.classList.add('hide-tabbar')
    return () => {
      document.body.classList.remove('hide-tabbar')
    }
  }, [isOpen])

  if (!isOpen) return null

  const pillars = [
    {
      tone: 'mint',
      icon: 'calculator',
      tag: 'محاسبه گر علمی',
      title: '۱. موتور سوخت‌وساز پایه و هدف‌گذاری بیومتریک',
      formula: 'TDEE = BMR × ضریب فعالیت روزانه',
      desc: 'محاسبه دقیق متابولیسم پایه طبق فرمول معتبر میفلین-سنت جور (Mifflin-St Jeor). سیستم بر اساس ترکیب سن، جنسیت، قد، وزن و سطح فعالیت، کالری هدف روزانه را متناسب با هدف کاهش چربی، تثبیت یا حجم عضلانی تعیین می‌کند.',
      chips: ['فرمول Mifflin-St Jeor', 'کسری هوشمند ۳۵۰-۷۵۰ kcal', 'تثبیت بدون افت متابولیسم'],
    },
    {
      tone: 'amber',
      icon: 'flame',
      tag: 'درشت‌مغذی‌ها',
      title: '۲. تراز هوشمند سه رکن انرژی (Macros Distribution)',
      formula: 'پروتئین (۴ kcal) • کربوهیدرات (۴ kcal) • چربی (۹ kcal)',
      desc: 'تفکیک دقیق انرژی به گرم برای حفظ حداکثری توده عضلانی و سیری هورمونی. سیستم به صورت پویا باقی‌مانده گرم هر درشت‌مغذی را پایش می‌کند تا ترکیب بدنی بهبود یابد.',
      chips: ['پروتئین ۱.۶-۲.۲g به ازای هر کیلو وزن', 'کربوهیدرات پیچیده', 'چربی‌های غیراشباع مفید'],
    },
    {
      tone: 'emerald',
      icon: 'clock',
      tag: 'ریتم شبانه‌روزی',
      title: '۳. پایش زمانی ۴ وعده و تطبیق با ساعت زیستی',
      formula: 'صبحانه ۲۵٪ • ناهار ۳۵٪ • شام ۲۵٪ • میان‌وعده ۱۵٪',
      desc: 'نمودار دایره‌ای استاندارد مصرف روزانه را با منحنی انتظاری شبانه‌روز مقایسه می‌کند تا در هر ساعت مشخص باشد وضعیت مصرف انرژی روی ریتم طبیعی است یا نوسان دارد.',
      chips: ['توزیع ۴ وعده استاندارد', 'هشدار زودهنگام پرخوری شبانه', 'حفظ ثبات قند خون'],
    },
    {
      tone: 'sky',
      icon: 'droplet',
      tag: 'هیدراتاسیون',
      title: '۴. ردیابی مصرف آب و شادابی سلولی',
      formula: '۸ لیوان استاندارد = حدود ۲,۰۰۰ میلی‌لیتر',
      desc: 'پایش مصرف آب با شبیه‌سازی مایع تعاملی. تامین آب کافی، سرعت اکسیداسیون چربی و دفع متابولیت‌های ناشی از تجزیه سلولی را بهینه نگه می‌دارد.',
      chips: ['۸ لیوان هدف روزانه', 'پویانمایی موج مایع', 'پایش هفتگی پیوستگی'],
    },
    {
      tone: 'purple',
      icon: 'trending-up',
      tag: 'تراز صفر انرژی',
      title: '۵. نمودار دوطرفه کسری/مازاد و پیش‌بینی وزن',
      formula: '±۷,۷۰۰ کیلوکالری مازاد/کسری = ۱ کیلوگرم بافت چربی',
      desc: 'تحلیل دقیق تعادل دریافت و مصرف انرژی با محور صفر. بر اساس داده‌های تجمعی، پیش‌بینی می‌شود در افق هفتگی و ماهانه وزن شما چه تغییری خواهد کرد.',
      chips: ['محور تراز صفر دقیق', 'شبیه‌سازی تغییر چربی بدن', 'گزارش‌های هفتگی و ماهانه'],
    },
    {
      tone: 'peach',
      icon: 'sparkles',
      tag: 'هوش مصنوعی و پایگاه بومی',
      title: '۶. اسکن تصویری هوشمند و دیتابیس اصیل ایرانی',
      formula: 'بینایی ماشین + مقیاس‌های سنتی دست و قاشق',
      desc: 'امکان اسکن بصری بشقاب غذا با هوش مصنوعی و ثبت سریع با بیش از ۴۰ غذای اصیل ایرانی بر اساس مقیاس‌های سنتی و روزمره (کف دست نان، کفگیر برنج، ملاقه خورشت، قوطی کبریت پنیر).',
      chips: ['اسکن هوشمند بشقاب', 'واحدهای بومی و شهودی', 'پایگاه ۴۰+ غذای ایرانی'],
    },
  ]

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[60] flex items-end justify-center bg-black/65 backdrop-blur-md select-none"
        style={{ direction: 'rtl' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose()
        }}
      >
        <motion.div
          initial={{ y: '100%', opacity: 0.6 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 28, stiffness: 300 }}
          className="w-full max-w-lg bg-[var(--surface)] rounded-t-[32px] p-6 max-h-[90vh] overflow-y-auto border-t border-black/10 dark:border-white/10 shadow-2xl flex flex-col"
        >
          {/* Top Sheet Drag Handle */}
          <div
            className="w-12 h-1.5 rounded-full bg-black/15 dark:bg-white/20 mx-auto mb-4 flex-shrink-0 cursor-pointer"
            onClick={onClose}
          />

          {/* Header Area */}
          <div className="flex items-start justify-between pb-4 border-b border-black/5 dark:border-white/5 flex-shrink-0">
            <div className="flex items-center gap-3">
              <CardIcon name="apple" tone="emerald" size="lg" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10.5px] font-black border border-emerald-500/20">
                    سیستم سلامت بیوپاد
                  </span>
                  <span className="text-[11px] text-[var(--label-3)] font-mono font-bold">v2.5 Pro</span>
                </div>
                <h3 className="text-base font-black text-[var(--label)] m-0 mt-1 leading-tight">
                  معماری متابولیک و ساختار کالری‌شمار
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center transition-all cursor-pointer"
              aria-label="بستن"
            >
              <Icon name="xmark" size={16} />
            </button>
          </div>

          {/* Visual Energy Formula Banner */}
          <div className="my-4 p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-cyan-500/10 border border-emerald-500/20 flex-shrink-0">
            <div className="flex items-center justify-between text-xs font-black text-[var(--label)] mb-1">
              <span>قانون بنیادی بقای انرژی در بیوپاد:</span>
              <span className="font-mono text-emerald-600 dark:text-emerald-400">ΔE = Ein - Eout</span>
            </div>
            <p className="text-[11px] text-[var(--label-2)] leading-relaxed m-0">
              بدن یک سامانه بیودینامیک است. کالری‌شمار بیوپاد بدون استرس عددی، توازن انرژی را در راستای اهداف تناسب اندام شما همگام‌سازی می‌کند.
            </p>
          </div>

          {/* 6 Structured Architectural Pillars */}
          <div className="space-y-3.5 pb-4">
            {pillars.map((sec, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 transition-all shadow-2xs"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2.5">
                    <CardIcon name={sec.icon} tone={sec.tone} size="sm" />
                    <h4 className="text-[13px] font-black text-[var(--label)] m-0">
                      {sec.title}
                    </h4>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--surface)] text-[var(--label-2)] border border-black/5 dark:border-white/5">
                    {sec.tag}
                  </span>
                </div>

                {/* Formula or Rule Badge */}
                <div className="bg-[var(--surface)] px-3 py-1.5 rounded-xl border border-black/5 dark:border-white/5 mb-2.5 flex items-center gap-1.5">
                  <span className="text-amber-500 font-bold text-xs">✦</span>
                  <span className="text-[11px] font-mono font-bold text-[var(--label)]">
                    {sec.formula}
                  </span>
                </div>

                <p className="text-[11.5px] text-[var(--label-2)] leading-relaxed m-0">
                  {sec.desc}
                </p>

                {/* Chips */}
                <div className="flex items-center gap-1.5 flex-wrap mt-3 pt-2.5 border-t border-black/5 dark:border-white/5">
                  {sec.chips.map((chip, cIdx) => (
                    <span
                      key={cIdx}
                      className="text-[10px] font-bold text-[var(--label-2)] bg-[var(--surface-3)] px-2 py-0.5 rounded-md"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Confirmation Action Button */}
          <div className="pt-3 border-t border-black/5 dark:border-white/5 flex-shrink-0 mt-auto">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white text-xs font-black flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 active:scale-98 transition-all cursor-pointer"
            >
              <Icon name="check" size={16} />
              <span>متوجه شدم • بازگشت به کالری‌شمار</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
