import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '../../../components/ui/Icon.jsx'
import CardIcon from '../../../components/ui/CardIcon.jsx'

export default function NutritionInfoDialog({ isOpen, onClose }) {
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
      tone: 'amber',
      icon: 'flame',
      tag: 'سنتز پروتئین MPS',
      title: '۱. آستانه لوسین و توزیع پروتئین (Leucine Trigger)',
      formula: '۱.۶ الی ۲.۲ گرم پروتئین به ازای هر کیلوگرم وزن بدن در روز',
      desc: 'برای تحریک ماکزیمم مسیر mTOR و سنتز پروتئین عضلانی، هر وعده غذایی باید حاوی دست‌کم ۲.۵ الی ۳ گرم اسیدآمینه لوسین (حدود ۲۵ الی ۳۵ گرم پروتئین کامل با کیفیت) باشد.',
      chips: ['آستانه لوسین', 'مسیر آنابولیک mTOR', 'توزیع در ۳-۴ وعده'],
    },
    {
      tone: 'blue',
      icon: 'bolt',
      tag: 'فسفاژن و قدرت',
      title: '۲. بیوشیمی اشباع کراتین مونوهیدرات (Creatine Saturation)',
      formula: '۳ الی ۵ گرم روزانه به طور مداوم (بدون نیاز به دوره قطع)',
      desc: 'کراتین غلظت فسفوکراتین عضلانی را تا ۲۰ درصد افزایش داده و بازسازی سریع ATP در تلاش‌های بی‌هوازی زیر ۱۰ ثانیه (ست‌های سنگین وزنه‌برداری و اسپرینت) را ممکن می‌سازد.',
      chips: ['بازسازی فوری ATP', 'اشباع سلولی عضلات', 'افزایش حجم سلولی'],
    },
    {
      tone: 'emerald',
      icon: 'shieldCheck',
      tag: 'میکرونوترینت‌ها',
      title: '۳. فونداسیون هورمونی و ایمنی ویتامین‌ها (Micronutrient Base)',
      formula: 'ویتامین D3 (کوفاکتور تستوسترون) + امگا ۳ (کاهش DOMS عضلانی)',
      desc: 'ویتامین D3 نقشی مشابه هورمون‌های استروئیدی دارد و گیرنده‌های آن در بافت عضلانی وجود دارد. زینک و منیزیم نیز در عملکرد بیش از ۳۰۰ آنزیم متابولیک و کیفیت خواب دخیل هستند.',
      chips: ['گیرنده‌های VDR عضلانی', 'اسیدهای چرب EPA/DHA', 'کوفاکتورهای آنزیمی'],
    },
    {
      tone: 'purple',
      icon: 'sparkles',
      tag: 'زمان‌بندی آنابولیک',
      title: '۴. پنجره آنابولیک و تعادل خالص نیتروژن (Net Nitrogen Balance)',
      formula: 'سنتز پروتئین (MPS) منهای تجزیه پروتئین (MPB) = رشد عضلانی خالص',
      desc: 'پنجره دریافت مواد مغذی به مدت ۲۴ تا ۴۸ ساعت پس از تمرین باز می‌ماند. تداوم دریافت پروتئین و تعادل مثبت نیتروژن، مانع از کاتابولیسم بافت‌ها در فاز استراحت می‌شود.',
      chips: ['تعادل مثبت نیتروژن', 'پیشگیری از کاتابولیسم', 'ریکاوری ۲۴-۴۸ ساعته'],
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
              <CardIcon name="flame" tone="amber" size="lg" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 text-[10.5px] font-black border border-amber-500/20">
                    سیستم سلامت بیوپاد
                  </span>
                  <span className="text-[11px] text-[var(--label-3)] font-mono font-bold">بیوشیمی تغذیه ورزشی</span>
                </div>
                <h3 className="text-base font-black text-[var(--label)] m-0 mt-1 leading-tight">
                  مبانی علمی پروتئین، کراتین و ریزمغذی‌ها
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

          <div className="my-4 p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-yellow-500/10 border border-amber-500/20 flex-shrink-0">
            <div className="flex items-center justify-between text-xs font-black text-[var(--label)] mb-1">
              <span>قانون هایپرتروفی بیوپاد:</span>
              <span className="font-mono text-amber-700 dark:text-amber-400">Muscle Growth = (MPS &gt; MPB) + Positive Nitrogen</span>
            </div>
            <p className="text-[11px] text-[var(--label-2)] leading-relaxed m-0">
              رشد عضلانی و بازسازی تارها تنها با تمرین محقق نمی‌شود؛ بلکه نیازمند جریان پیوسته اسیدهای آمینه ضروری و تامین سوخت فسفاژن کراتین است.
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
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white text-xs font-black flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25 active:scale-98 transition-all cursor-pointer"
            >
              <Icon name="check" size={16} />
              <span>متوجه شدم • بازگشت به تغذیه</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
