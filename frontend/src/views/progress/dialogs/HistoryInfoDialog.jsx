import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '../../../components/ui/Icon.jsx'
import CardIcon from '../../../components/ui/CardIcon.jsx'

export default function HistoryInfoDialog({ isOpen, onClose }) {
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
      icon: 'trophy',
      tag: 'فرمول اپلی',
      title: '۱. تخمین یک تکرار بیشینه (1RM)',
      formula: '1RM = وزنه × (۱ + تکرار ÷ ۳۰)',
      desc: 'برای سنجش قدرت واقعی بدون خطرات امتحان سنگین یک تکرار، سیستم بیوپاد از مدل علمی اپلی استفاده می‌کند تا برآورد توان عصبی-عضلانی شما در هر جلسه را به‌روز نگه دارد.',
      chips: ['تخمین علمی قدرت', 'کاهش ریسک آسیب', 'رصد روند تکرار به توان'],
    },
    {
      tone: 'blue',
      icon: 'chartBar',
      tag: 'حجم تمرینی',
      title: '۲. بار کل کاری و حجم تمرین (Volume Load)',
      formula: 'حجم جلسه = مجموع (وزنه × تکرارهای موفق تمام ست‌ها)',
      desc: 'هیپرتروفی عضلانی به شدت همبسته با حجم کار مکانیکی موثر در محدوده RIR 1-3 است. افزایش پیوسته حجم هفتگی نشانه اصلی سازگاری بافت عضلانی است.',
      chips: ['تونلی برای عضله‌سازی', 'تنظیم ست‌های موثر', 'جلوگیری از بیش‌تمرینی'],
    },
    {
      tone: 'purple',
      icon: 'flame',
      tag: 'اصل اضافه‌بار',
      title: '۳. اصل اضافه‌بار فزاینده (Progressive Overload)',
      formula: 'اضافه‌بار = افزایش وزنه یا تکرار یا کنترل تمپو',
      desc: 'برای تداوم رشد، سیستم عصبی باید محرک چالش‌برانگیز جدیدی دریافت کند. ثبت دقیق هر جلسه در بیوپاد امکان شکستن میکرو-رکوردها را مهیا می‌سازد.',
      chips: ['رشد پایدار عضله', 'میکرو-لودینگ', 'تثبیت سقف تکرار'],
    },
    {
      tone: 'amber',
      icon: 'clock',
      tag: 'خستگی و دیلود',
      title: '۴. شاخص نیاز به هفته ریکاوری (Deload)',
      formula: 'افت متوالی عملکرد در بیش از ۲ جلسه هم‌گروه',
      desc: 'اگر با وجود استراحت کافی، رکوردهای وزنه یا حجم کلی روند نزولی پیدا کند، سیستم نشانگر خستگی تجمعی CNS فعال شده و پروتکل دیلود را پیشنهاد می‌دهد.',
      chips: ['ریکاوری تاندون و عصب', 'بازسازی ذخایر گلیکوژن', 'پیشگیری از آسیب'],
    },
  ]

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[60] flex items-end justify-center bg-black/65 backdrop-blur-md select-none"
        style={{ direction: 'rtl' }}
        onClick={onClose}
      >
        <motion.div
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 28, stiffness: 280 }}
          onClick={e => e.stopPropagation()}
          className="w-full max-w-lg bg-[var(--surface)] rounded-t-[32px] border-t border-black/10 dark:border-white/10 shadow-2xl max-h-[88vh] flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="p-4 pb-3 flex items-center justify-between border-b border-black/5 dark:border-white/5 bg-[var(--surface-2)]">
            <div className="flex items-center gap-2.5">
              <CardIcon name="trophy" tone="mint" size="sm" />
              <div>
                <h3 className="text-sm font-black text-[var(--label)] m-0 leading-tight">
                  راهنمای علمی رکوردها و حجم تمرینی
                </h3>
                <span className="text-[11px] font-medium text-[var(--label-2)] block mt-0.5">
                  اصول فیزیولوژیک اضافه‌بار و محاسبه 1RM
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="iconbtn cursor-pointer"
            >
              <Icon name="xmark" size={16} />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 space-y-3.5 overflow-y-auto no-scrollbar">
            {pillars.map((p, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 space-y-2 text-right"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-black text-[var(--label)] flex items-center gap-2">
                    <Icon name={p.icon} size={15} />
                    <span>{p.title}</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-black/5 dark:bg-white/10 text-[var(--label-2)]">
                    {p.tag}
                  </span>
                </div>
                <div className="p-2 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] text-[11px] font-mono text-[var(--label)] font-bold">
                  {p.formula}
                </div>
                <p className="text-[11.5px] text-[var(--label-2)] leading-relaxed m-0">
                  {p.desc}
                </p>
                <div className="flex flex-wrap gap-1 pt-1">
                  {p.chips.map((chip, cIdx) => (
                    <span
                      key={cIdx}
                      className="px-2 py-0.5 rounded-md bg-white/70 dark:bg-black/40 text-[10px] font-medium text-[var(--label-2)] border border-black/5 dark:border-white/5"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="p-3 border-t border-black/5 dark:border-white/5 bg-[var(--surface-2)] flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-black/10 dark:bg-white/15 text-[var(--label)] text-xs font-bold hover:bg-black/15 cursor-pointer transition-all active:scale-95"
            >
              متوجه شدم
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
