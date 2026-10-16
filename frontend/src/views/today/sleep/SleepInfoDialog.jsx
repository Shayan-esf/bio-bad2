import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '../../../components/ui/Icon.jsx'
import CardIcon from '../../../components/ui/CardIcon.jsx'

export default function SleepInfoDialog({ isOpen, onClose }) {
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
      icon: 'moon',
      tag: 'ریتم شبانه‌روزی',
      title: '۱. معماری چرخه سیرکادین و ترشح هورمون رشد (GH)',
      formula: 'خواب عمیق امواج دلتا (Slow-Wave) = اوج ترشح هورمون سوماتوتروپین',
      desc: 'بیش از ۷۰ درصد هورمون رشد شبانه در مراحل ۳ و ۴ خواب عمیق غیر رِم (NREM) ترشح می‌شود. تثبیت زمان خوابیدن و بیدار شدن باعث همگام‌سازی ساعت مرکزی مغز (SCN) و افزایش چشمگیر سنتز پروتئین عضلانی می‌گردد.',
      chips: ['خواب امواج آهسته دلتا', 'ترشح ماکزیمم GH', 'ساعت بیولوژیک SCN'],
    },
    {
      tone: 'indigo',
      icon: 'bolt',
      tag: 'خستگی عصبی',
      title: '۲. سنجش خستگی و ریکاوری دستگاه عصبی مرکزی (CNS)',
      formula: 'کاهش توان خروجی عضله = خستگی مرکزی نورون‌های حرکتی',
      desc: 'سیستم عصبی مرکزی برخلاف عضلات به زمان بیشتری برای ریکاوری نیاز دارد. کمبود خواب کارایی سیناپس‌ها و سرعت ارسال پالس‌های حرکتی به تارهای تند-انقباض (Type II) را مختل می‌کند.',
      chips: ['ریکاوری سیناپسی', 'حفظ توان فیبرهای تیپ ۲', 'پیشگیری از Overreaching'],
    },
    {
      tone: 'amber',
      icon: 'calculator',
      tag: 'سنجش کسری',
      title: '۳. فرمول محاسبه بدهی خواب (Sleep Debt Accumulation)',
      formula: 'بدهی خواب = مجموع ساعات کمبود خواب در پنجره ۱۴ روز اخیر',
      desc: 'کسری خواب اثر انباشتگی دارد؛ حتی ۳۰ تا ۴۵ دقیقه کم‌خوابی در طول یک هفته حساسیت به انسولین را تا ۳۰ درصد پایین آورده و سطح کورتیزول را بالا نگه می‌دارد.',
      chips: ['پنجره تحلیلی ۱۴ روزه', 'افت حساسیت به انسولین', 'کنترل کورتیزول صبحگاهی'],
    },
    {
      tone: 'blue',
      icon: 'sparkles',
      tag: 'چرت‌های استراتژیک',
      title: '۴. چرت‌های هوشمند روزانه (Power Naps)',
      formula: '۲۰ الی ۲۵ دقیقه چرت سبک بدون ورود به خواب عمیق و سستی مغزی',
      desc: 'چرت‌های کوتاه اواسط روز آدنوزین انباشته را پاکسازی کرده و تمرکز عصبی را بازمی‌گردانند، بدون اینکه ریتم خواب اصلی شب را به هم بزنند.',
      chips: ['مدت طلایی ۲۰-۲۵ دقیقه', 'پاکسازی آدنوزین', 'بدون سستی خواب (Sleep Inertia)'],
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
              <CardIcon name="moon" tone="purple" size="lg" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[10.5px] font-black border border-indigo-500/20">
                    سیستم سلامت بیوپاد
                  </span>
                  <span className="text-[11px] text-[var(--label-3)] font-mono font-bold">علوم اعصاب خواب</span>
                </div>
                <h3 className="text-base font-black text-[var(--label)] m-0 mt-1 leading-tight">
                  مبانی زیستی خواب و ریکاوری عصبی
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

          <div className="my-4 p-3.5 rounded-2xl bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-sky-500/10 border border-indigo-500/20 flex-shrink-0">
            <div className="flex items-center justify-between text-xs font-black text-[var(--label)] mb-1">
              <span>قانون بیولوژیک ریکاوری بیوپاد:</span>
              <span className="font-mono text-indigo-600 dark:text-indigo-400">Recovery = Deep Sleep + Neural Reset</span>
            </div>
            <p className="text-[11px] text-[var(--label-2)] leading-relaxed m-0">
              خواب کافی ستون فقرات هایپرتروفی عضلانی، تثبیت حافظه حرکتی تکنیک‌ها و تعادل سطح هورمون تستوسترون است.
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
                  <span className="text-amber-500 font-bold text-xs">✦</span>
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
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white text-xs font-black flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25 active:scale-98 transition-all cursor-pointer"
            >
              <Icon name="check" size={16} />
              <span>متوجه شدم • بازگشت به خواب</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
