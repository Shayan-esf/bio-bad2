import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '../../../components/ui/Icon.jsx'
import CardIcon from '../../../components/ui/CardIcon.jsx'

export default function ProgressPhotosInfoDialog({ isOpen, onClose }) {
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
      icon: 'camera',
      tag: 'نورپردازی یکسان',
      title: '۱. نورپردازی و زاویه تابش استاندارد',
      formula: 'نور طبیعی از روبرو یا زاویه ۴۵ درجه، بدون فیلتر و سایه‌های شدید',
      desc: 'سایه و شدت نور می‌تواند تعریف عضلانی را چند برابر نشان دهد یا برعکس خطوط را محو کند. برای پایش صادقانه، همیشه در مکان مشخص و با نور ثابت عکاسی کنید.',
      chips: ['نور طبیعی روز', 'مکان عکاسی ثابت', 'حذف فیلترهای بصری'],
    },
    {
      tone: 'blue',
      icon: 'person',
      tag: 'ژست‌های سه‌گانه',
      title: '۲. سه نمای اصلی (روبرو، نیم‌رخ، پشت)',
      formula: 'سه زاویه کامل در حالت ریلکس و بدون انقباض شدید',
      desc: 'تغییرات چربی موضعی و رشد عضلات معمولاً ابتدا در پشت یا پهلوها نمایان می‌شود. ثبت هر سه نما دید جامعی از بازآرایی بافت‌های بدن به شما می‌دهد.',
      chips: ['نمای تمام‌قد روبرو', 'نمای نیم‌رخ و گودی کمر', 'نمای عضلات پشتی'],
    },
    {
      tone: 'peach',
      icon: 'clock',
      tag: 'فرکانس ثبت',
      title: '۳. فاصله زمانی بهینه (۲ تا ۴ هفته)',
      formula: 'پرهیز از عکاسی روزانه؛ عکاسی هر ۱۴ تا ۳۰ روز یک‌بار',
      desc: 'چشم انسان به تغییرات تدریجی روزمره عادت می‌کند و عکاسی مداوم انگیزه را فرسوده می‌کند. مقایسه عکس‌های با فاصله ۲ تا ۴ هفته تغییرات چشمگیر را آشکار می‌سازد.',
      chips: ['جلوگیری از خستگی ذهنی', 'آشکارسازی تغییرات واقعی', 'اسلایدر مقایسه قبل و بعد'],
    },
    {
      tone: 'purple',
      icon: 'shield',
      tag: 'حریم خصوصی',
      title: '۴. ذخیره‌سازی ایمن و محلی',
      formula: 'تصاویر بر روی حافظه دستگاه شما ذخیره شده و کدگذاری می‌شوند',
      desc: 'تصاویر فیزیک بدنی در بیوپاد با بالاترین استانداردهای امنیتی محافظت می‌شوند و در صورت تمایل تنها نسخه کارنامه یا مقایسه پیشرفت به اشتراک گذاشته می‌شود.',
      chips: ['ذخیره‌سازی محلی', 'امنیت بالا', 'حفظ حریم شخصی'],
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
              <CardIcon name="camera" tone="mint" size="sm" />
              <div>
                <h3 className="text-sm font-black text-[var(--label)] m-0 leading-tight">
                  راهنمای ثبت تصاویر پیشرفت فیزیکی
                </h3>
                <span className="text-[11px] font-medium text-[var(--label-2)] block mt-0.5">
                  اصول استاندارد عکاسی بدنی و پایش تغییرات واقعی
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
