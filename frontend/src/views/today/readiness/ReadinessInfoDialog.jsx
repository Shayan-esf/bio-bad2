import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '../../../components/ui/Icon.jsx'
import CardIcon from '../../../components/ui/CardIcon.jsx'

export default function ReadinessInfoDialog({ isOpen, onClose }) {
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
      tone: 'blue',
      icon: 'moon',
      tag: 'سهم ۴۰ درصدی',
      title: '۱. خواب شبانه و بازسازی نورونی (Sleep Restoration)',
      formula: 'امتیاز خواب = مدت زمان + ریتم منظم + جبران بدهی خواب',
      desc: 'بزرگترین سهم شارژ باتری بدن متعلق به خواب شبانه است. در طول خواب عمیق، فاکتورهای رشد ترشح شده و آدنوزین انباشته در قشر مغز پاکسازی می‌شود.',
      chips: ['سهم ۴۰٪ کل فرمول', 'ترشح فاکتورهای رشد', 'پاکسازی سموم مغزی'],
    },
    {
      tone: 'emerald',
      icon: 'sparkles',
      tag: 'سهم ۳۰ درصدی',
      title: '۲. سطح استرس ذهنی و انرژی روانی (Stress & Mood Autonomic)',
      formula: 'فعالیت پاراسمپاتیک (استراحت و هضم) در برابر سمپاتیک (جنگ و گریز)',
      desc: 'استرس مزمن و فرسودگی روانی غدد فوق کلیوی را وادار به ترشح مداوم کورتیزول می‌کند که بازسازی عضلانی را مهار کرده و ریکاوری عصبی را به تعویق می‌اندازد.',
      chips: ['سهم ۳۰٪ کل فرمول', 'شاخص خودمختار HRV', 'کنترل سطح کورتیزول'],
    },
    {
      tone: 'amber',
      icon: 'dumbbell',
      tag: 'سهم ۳۰ درصدی',
      title: '۳. بار تمرینی حاد به مزمن (Acute-to-Chronic Workload Ratio)',
      formula: 'خستگی تجمعی عضلات و بار تمرینی ۲۴ تا ۷۲ ساعت گذشته',
      desc: 'فشار جلسات سنگین قبلی بر تارهای عضلانی و ذخایر گلیکوژن اثر می‌گذارد. اگر بار تمرین حاد از ظرفیت مزمن فراتر رود، خطر آسیب‌دیدگی و تمرین‌زدگی افزایش می‌یابد.',
      chips: ['سهم ۳۰٪ کل فرمول', 'نسبت ACWR', 'تخلیه ذخایر گلیکوژن'],
    },
    {
      tone: 'purple',
      icon: 'bolt',
      tag: 'نسخه زیستی',
      title: '۴. تعیین شدت تمرین بر پایه آمادگی (Autoregulation)',
      formula: 'امتیاز بالینی ۸۰+ = روز پرفشار | زیر ۶۰ = استراحت فعال یا هوازی ملایم',
      desc: 'به جای پایبندی کورکورانه به برنامه از پیش نوشته شده، شدت و حجم تمرین بر اساس شارژ واقعی باتری در ابتدای روز خودتنظیم (Autoregulate) می‌شود.',
      chips: ['خودتنظیمی ورزشی', 'پیشگیری از آسیب تاندون‌ها', 'بیشینه‌سازی توان'],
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
          <div
            className="w-12 h-1.5 rounded-full bg-black/15 dark:bg-white/20 mx-auto mb-4 flex-shrink-0 cursor-pointer"
            onClick={onClose}
          />

          <div className="flex items-start justify-between pb-4 border-b border-black/5 dark:border-white/5 flex-shrink-0">
            <div className="flex items-center gap-3">
              <CardIcon name="bolt" tone="emerald" size="lg" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10.5px] font-black border border-emerald-500/20">
                    سیستم سلامت بیوپاد
                  </span>
                  <span className="text-[11px] text-[var(--label-3)] font-mono font-bold">بیومکانیک ریکاوری</span>
                </div>
                <h3 className="text-base font-black text-[var(--label)] m-0 mt-1 leading-tight">
                  مبانی فیزیولوژیک باتری آمادگی و CNS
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

          <div className="my-4 p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-sky-500/10 to-teal-500/10 border border-emerald-500/20 flex-shrink-0">
            <div className="flex items-center justify-between text-xs font-black text-[var(--label)] mb-1">
              <span>فرمول یکپارچه باتری بیولوژیک بیوپاد:</span>
              <span className="font-mono text-emerald-600 dark:text-emerald-400">Readiness = 0.4(Sleep) + 0.3(Mood) + 0.3(Strain)</span>
            </div>
            <p className="text-[11px] text-[var(--label-2)] leading-relaxed m-0">
              این مدل پیشرفته ۳ ستون اصلی بازسازی فیزیولوژیک را ادغام می‌کند تا ظرفیت عصبی، هورمونی و عضلانی بدن را پیش از شروع تمرین تخمین بزند.
            </p>
          </div>

          <div className="space-y-3.5 pb-4">
            {pillars.map((sec, idx) => (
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
                  <span className="text-emerald-500 font-bold text-xs">✦</span>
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

          <div className="pt-3 border-t border-black/5 dark:border-white/5 flex-shrink-0 mt-auto">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white text-xs font-black flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 active:scale-98 transition-all cursor-pointer"
            >
              <Icon name="check" size={16} />
              <span>متوجه شدم • بازگشت به آمادگی</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
