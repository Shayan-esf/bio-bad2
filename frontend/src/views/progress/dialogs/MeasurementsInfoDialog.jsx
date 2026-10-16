import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '../../../components/ui/Icon.jsx'
import CardIcon from '../../../components/ui/CardIcon.jsx'

export default function MeasurementsInfoDialog({ isOpen, onClose }) {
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
      tone: 'purple',
      icon: 'ruler',
      tag: 'تناسب طلایی',
      title: '۱. نسبت طلایی سرشانه به دور کمر (Adonis Index)',
      formula: 'نسبت ایده‌آل سرشانه به کمر = ۱.۶۱۸',
      desc: 'شاخص آدونیس در آناتومی ورزشی معیاری برای تناسب V-Taper کلاسیک است. حفظ دور کمر باریک همزمان با رشد عضلات دلتوئید و پشتی بزرگ به این تقارن کلاسیک می‌انجامد.',
      chips: ['شاخص آدونیس ۱.۶۱۸', 'توسعه فرم V-Taper', 'پایش سلامت احشایی'],
    },
    {
      tone: 'blue',
      icon: 'shield',
      tag: 'تقارن دوجانبه',
      title: '۲. سنجش تقارن دوجانبه (Bilateral Symmetry)',
      formula: 'اختلاف استاندارد اندام چپ و راست < ۰.۵ تا ۱ سانتی‌متر',
      desc: 'عدم تقارن بیش از ۵٪ بین اندام راست و چپ (مانند بازو یا ران) ممکن است نشانه الگوی حرکتی نامتقارن، ضعف عصبی یا ریسک آسیب باشد. تمرین تک‌طرفه (Unilateral) این تعادل را اصلاح می‌کند.',
      chips: ['توازن دو طرفه', 'پیشگیری از آسیب اسکلتی', 'تمرینات تک‌دست و تک‌پا'],
    },
    {
      tone: 'mint',
      icon: 'gauge',
      tag: 'ترکیب بدنی',
      title: '۳. تفکیک حجم عضلانی از چربی شکمی',
      formula: 'کاهش سایز کمر همراه با ثبات یا افزایش بازو و ران',
      desc: 'ترازو تفاوت بین آب، چربی و عضله را نشان نمی‌دهد. اما کوچک شدن دور کمر همزمان با حفظ یا افزایش سایز قفسه سینه و اندام‌ها قطعی‌ترین مدرک ریکامپوزیشن (چربی‌سوزی همزمان با عضله‌سازی) است.',
      chips: ['اثبات ریکامپوزیشن', 'سایزگیری استاندارد با متر', 'پایش چربی احشایی'],
    },
    {
      tone: 'peach',
      icon: 'clock',
      tag: 'شرایط اندازه‌گیری',
      title: '۴. پروتکل استاندارد اندازه‌گیری با متر نواری',
      formula: 'متر بدون کشش، مماس بر پوست در وضعیت ریلکس (بدون دمپ)',
      desc: 'همیشه اندازه‌گیری را صبح ناشتا و در حالت آرامش عضلانی (بدون پمپ پس از تمرین) انجام دهید. متر باید افقی، بدون پیچ‌خوردگی و بدون فشردن بافت چربی روی پوست قرار گیرد.',
      chips: ['عدم اندازه‌گیری با پمپ تمرین', 'متر افقی و بدون فشار', 'ثبت در بازه‌های ۲ تا ۴ هفته'],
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
              <CardIcon name="ruler" tone="purple" size="sm" />
              <div>
                <h3 className="text-sm font-black text-[var(--label)] m-0 leading-tight">
                  راهنمای علمی سایزگیری و ابعاد بدنی
                </h3>
                <span className="text-[11px] font-medium text-[var(--label-2)] block mt-0.5">
                  اصول آنتروپومتری، تناسب و تقارن عضلات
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
