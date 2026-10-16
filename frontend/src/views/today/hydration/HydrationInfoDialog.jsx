import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '../../../components/ui/Icon.jsx'
import CardIcon from '../../../components/ui/CardIcon.jsx'

export default function HydrationInfoDialog({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return
    document.body.classList.add('hide-tabbar')
    return () => {
      document.body.classList.remove('hide-tabbar')
    }
  }, [isOpen])

  if (!isOpen) return null

  const sciencePillars = [
    {
      tone: 'blue',
      icon: 'drop',
      tag: 'محاسبه فیزیولوژیک',
      title: '۱. نیاز پایه هیدراتاسیون بر اساس وزن بدن',
      formula: 'حجم پایه = وزن بدن (kg) × ۳۰-۳۵ میلی‌لیتر',
      desc: 'آب حدود ۶۰ درصد وزن بدن را تشکیل می‌دهد. سیستم بیوپاد نیاز پایه روزانه را با توجه به ترکیب بدنی و شاخص متابولیک محاسبه می‌کند تا عملکرد کلیه و اسمولاریته پلاسما در سطح مطلوب حفظ شود.',
      chips: ['ضریب ۳۰ الی ۳۵ml بر کیلوگرم', 'تنظیم خودکار وزن', 'حفظ حجم خون گردشی'],
    },
    {
      tone: 'amber',
      icon: 'flame',
      tag: 'تعریق و ورزش',
      title: '۲. جبران تعریق و مایعات تمرین (Intra-Workout)',
      formula: '+۵۰۰ میلی‌لیتر به ازای هر ساعت تمرین با وزنه یا هوازی',
      desc: 'حتی ۱ تا ۲ درصد کاهش وزن در اثر تعریق حین تمرین می‌تواند توان خروجی عضله را تا ۱۵٪ و تمرکز عصبی را به شدت کاهش دهد. ثبت خودکار آب حین تمرین جلوی افت عملکرد را می‌گیرد.',
      chips: ['+۵۰۰ml روز تمرین', 'پایش تعریق عضلانی', 'جلوگیری از گرفتگی عضلات'],
    },
    {
      tone: 'cyan',
      icon: 'sparkles',
      tag: 'تعادل اسمزی',
      title: '۳. الکترولیت‌ها و تعادل سدیم، پتاسیم و منیزیم',
      formula: 'جذب سلولی آب وابسته به پمپ سدیم-پتاسیم است',
      desc: 'نوشیدن آب خالص بدون الکترولیت در حجم‌های بالا ممکن است باعث هیپوناترمی و رقیق شدن سرم خون شود. استفاده از منابع الکترولیتی باعث حفظ آب در داخل میوسیت‌ها و پمپ عضلانی پرحجم می‌شود.',
      chips: ['پمپ سدیم-پتاسیم', 'هیدراتاسیون داخل‌سلولی', 'الکترولیت‌های ضروری'],
    },
    {
      tone: 'purple',
      icon: 'calculator',
      tag: 'مکمل‌های خاص',
      title: '۴. تطبیق با مصرف کراتین منوهیدرات',
      formula: '+۴۰۰ الی ۵۰۰ میلی‌لیتر آب اضافه برای احتباس آب درون‌سلولی کراتین',
      desc: 'کراتین آب را به درون تار عضلانی می‌کشد (Cell Volumization). برای بهره‌مندی از حداکثر آنابولیسم و جلوگیری از فشار کلیوی، نیاز روزانه به صورت هوشمند افزایش می‌یابد.',
      chips: ['+۴۰۰ml هیدراتاسیون کراتین', 'حجم‌دهی سلولی', 'کمک به ساخت ATP'],
    },
  ]

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[60] flex items-end justify-center bg-black/65 backdrop-blur-md select-none"
        style={{ direction: 'rtl' }}
        onClick={e => {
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
          {/* Top Handle */}
          <div
            className="w-12 h-1.5 rounded-full bg-black/15 dark:bg-white/20 mx-auto mb-4 flex-shrink-0 cursor-pointer"
            onClick={onClose}
          />

          {/* Header */}
          <div className="flex items-start justify-between pb-4 border-b border-black/5 dark:border-white/5 flex-shrink-0">
            <div className="flex items-center gap-3">
              <CardIcon name="drop" tone="blue" size="lg" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 text-[10.5px] font-black border border-sky-500/20">
                    سیستم سلامت بیوپاد
                  </span>
                  <span className="text-[11px] text-[var(--label-3)] font-mono font-bold">علم هیدراتاسیون</span>
                </div>
                <h3 className="text-base font-black text-[var(--label)] m-0 mt-1 leading-tight">
                  مبانی علمی و فیزیولوژی مصرف آب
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

          {/* Formula Banner */}
          <div className="my-4 p-3.5 rounded-2xl bg-gradient-to-r from-sky-500/10 via-blue-500/10 to-teal-500/10 border border-sky-500/20 flex-shrink-0">
            <div className="flex items-center justify-between text-xs font-black text-[var(--label)] mb-1">
              <span>اصل بنیادی هدایت اسمزی بیوپاد:</span>
              <span className="font-mono text-sky-600 dark:text-sky-400">Total H2O = Base + Sweat + Creatine</span>
            </div>
            <p className="text-[11px] text-[var(--label-2)] leading-relaxed m-0">
              آبرسانی هدفمند توان انفجاری عضله را تثبیت کرده و از گرفتگی، خستگی پیش‌رس دستگاه عصبی و آسیب مفصلی جلوگیری می‌کند.
            </p>
          </div>

          {/* Pillars Stack */}
          <div className="space-y-3.5 pb-4">
            {sciencePillars.map((sec, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 transition-all shadow-2xs"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2.5">
                    <CardIcon name={sec.icon} tone={sec.tone} size="sm" />
                    <h4 className="text-[13px] font-black text-[var(--label)] m-0">{sec.title}</h4>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--surface)] text-[var(--label-2)] border border-black/5 dark:border-white/5">
                    {sec.tag}
                  </span>
                </div>

                <div className="bg-[var(--surface)] px-3 py-1.5 rounded-xl border border-black/5 dark:border-white/5 mb-2.5 flex items-center gap-1.5">
                  <span className="text-sky-500 font-bold text-xs">✦</span>
                  <span className="text-[11px] font-mono font-bold text-[var(--label)]">{sec.formula}</span>
                </div>

                <p className="text-[11.5px] text-[var(--label-2)] leading-relaxed m-0">{sec.desc}</p>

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

          {/* Bottom Button */}
          <div className="pt-3 border-t border-black/5 dark:border-white/5 flex-shrink-0 mt-auto">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white text-xs font-black flex items-center justify-center gap-2 shadow-lg shadow-sky-500/25 active:scale-98 transition-all cursor-pointer"
            >
              <Icon name="check" size={16} />
              <span>متوجه شدم • بازگشت به هیدراتاسیون</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
